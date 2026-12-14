package deals

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"slices"
	"strings"
	"sync"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/sellora/api/internal/platform/httpjson"
)

type showcaseProduct struct {
	ID            string `json:"id"`
	Name          string `json:"name"`
	AlternateName string `json:"alternate_name,omitempty"`
	ImageURL      string `json:"image_url"`
	PageURL       string `json:"page_url"`
	PriceToman    int64  `json:"price_toman"`
	Winter        bool   `json:"winter"`
	Category      string `json:"category,omitempty"`
}

type showcaseQuery struct {
	text     string
	category string
	winter   bool
}

const (
	showcaseLimit    = 8
	showcasePerQuery = 4
	showcaseWorkers  = 4
	showcaseTimeout  = 14 * time.Second
)

var showcaseQueries = [...]showcaseQuery{
	{"کت پشمی", "outerwear", true},
	{"کیف دوشی", "bags", false},
	{"هدفون بی سیم", "audio", false},
	{"قهوه ساز خانگی", "kitchen", false},
	{"نیم بوت چرمی", "boots", true},
	{"پاوربانک", "charging", false},
	{"چراغ مطالعه", "lighting", false},
	{"دمبل خانگی", "fitness", false},
	{"کتاب داستان", "books", false},
	{"کفش روزمره", "shoes", false},
}

func (t *Torob) showcase(ctx context.Context) ([]showcaseProduct, error) {
	ctx, cancel := context.WithTimeout(ctx, showcaseTimeout)
	defer cancel()

	type result struct {
		items []searchItem
		err   error
	}

	var wg sync.WaitGroup
	var results [len(showcaseQueries)]result
	slots := make(chan struct{}, showcaseWorkers)
	for i, query := range showcaseQueries {
		wg.Add(1)
		go func(i int, query showcaseQuery) {
			defer wg.Done()
			select {
			case <-ctx.Done():
				results[i].err = ctx.Err()
				return
			case slots <- struct{}{}:
			}
			defer func() { <-slots }()
			results[i].items, results[i].err = t.searchResults(ctx, query.text)
		}(i, query)
	}
	wg.Wait()

	products := make([]showcaseProduct, 0, showcasePerQuery*len(results))
	seen := make(map[string]bool)
	for i, result := range results {
		start := len(products)
		for _, item := range result.items {
			product, ok := t.showcaseProductFrom(item, showcaseQueries[i], seen)
			if !ok {
				continue
			}
			products = append(products, product)
			if len(products)-start == showcasePerQuery {
				break
			}
		}
	}
	if len(products) == 0 {
		for _, result := range results {
			if result.err != nil {
				return nil, result.err
			}
		}
	}
	return products, nil
}

func (t *Torob) showcaseProductFrom(item searchItem, query showcaseQuery, seen map[string]bool) (showcaseProduct, bool) {
	name := strings.Join(strings.Fields(item.Name1), " ")
	if item.RandomKey == "" || seen[item.RandomKey] || name == "" || item.IsAdv || suspiciousName(name) {
		return showcaseProduct{}, false
	}
	page, pageOK := t.page(item.WebPath)
	image := safeImage(item.ImageURL)
	price, priceOK := tomanFrom(item.Price)
	if !pageOK || image == "" || !priceOK || item.PriceMode != "active" {
		return showcaseProduct{}, false
	}
	seen[item.RandomKey] = true
	return showcaseProduct{
		ID: item.RandomKey, Name: name, AlternateName: strings.Join(strings.Fields(item.Name2), " "),
		ImageURL: image, PageURL: page, PriceToman: price, Winter: query.winter, Category: query.category,
	}, true
}

// RegisterShowcase serves public listings without applying the discount thresholds.
func RegisterShowcase(r chi.Router, source *Torob) {
	cache := showcaseCache{source: source}
	r.Get("/showcase", func(w http.ResponseWriter, r *http.Request) {
		at, products, err := cache.list(r.Context())
		if err != nil {
			slog.Warn("showcase source failed", "error", err)
			httpjson.WriteError(w, http.StatusServiceUnavailable, "source_unavailable", "catalog source did not answer")
			return
		}
		httpjson.WriteJSON(w, http.StatusOK, map[string]any{
			"source": "torob", "checked_at": at.UTC().Format(time.RFC3339), "products": products,
		})
	})
}

var warnShowcaseSaved sync.Once

type showcaseCache struct {
	source   *Torob
	mu       sync.Mutex
	at       time.Time
	retryAt  time.Time
	products []showcaseProduct
	request  uint64
}

func (c *showcaseCache) list(ctx context.Context) (time.Time, []showcaseProduct, error) {
	c.mu.Lock()
	if err := ctx.Err(); err != nil {
		c.mu.Unlock()
		return time.Time{}, nil, err
	}
	now := time.Now()
	if !c.at.IsZero() && now.Sub(c.at) < 10*time.Minute {
		at, items := c.at, c.next(c.products)
		c.mu.Unlock()
		return at, items, nil
	}
	if now.Before(c.retryAt) {
		defer c.mu.Unlock()
		if !c.at.IsZero() && now.Sub(c.at) < 30*time.Minute {
			return c.at, c.next(c.products), nil
		}
		if at, items, ok := fallbackShowcase(); ok {
			return at, c.next(items), nil
		}
		return time.Time{}, nil, errors.New("catalog source temporarily unavailable")
	}
	c.mu.Unlock()

	products, err := c.source.showcase(ctx)
	c.mu.Lock()
	defer c.mu.Unlock()
	if err != nil {
		if ctx.Err() == nil {
			wait := 2 * time.Second
			if challenged(err) {
				wait = torobChallengeCooldown
			}
			c.retryAt = time.Now().Add(wait)
		}
		if !c.at.IsZero() && time.Since(c.at) < 30*time.Minute {
			return c.at, c.next(c.products), nil
		}
		if at, items, ok := fallbackShowcase(); ok {
			warnShowcaseSaved.Do(func() {
				slog.Warn("showcase source failed", "error", err, "served", "saved")
			})
			return at, c.next(items), nil
		}
		return time.Time{}, nil, err
	}
	c.at, c.products = time.Now(), products
	return c.at, c.next(c.products), nil
}

// next is called with the cache lock held. Visit each category before
// returning a second listing from any category.
func (c *showcaseCache) next(products []showcaseProduct) []showcaseProduct {
	count := min(showcaseLimit, len(products))
	items := make([]showcaseProduct, 0, count)
	if count == 0 {
		return items
	}

	var groups [][]showcaseProduct
	byCategory := make(map[string]int)
	for _, product := range products {
		index, exists := byCategory[product.Category]
		if !exists {
			index = len(groups)
			byCategory[product.Category] = index
			groups = append(groups, nil)
		}
		groups[index] = append(groups[index], product)
	}

	start := int(c.request % uint64(len(groups)))
	round := c.request / uint64(len(groups))
	c.request++
	for rank := 0; len(items) < count; rank++ {
		for offset := 0; offset < len(groups) && len(items) < count; offset++ {
			group := groups[(start+offset)%len(groups)]
			if rank < len(group) {
				index := (round + uint64(rank)) % uint64(len(group))
				items = append(items, group[index])
			}
		}
	}

	isWinter := func(product showcaseProduct) bool { return product.Winter }
	if winter := slices.IndexFunc(products, isWinter); winter >= 0 && !slices.ContainsFunc(items, isWinter) {
		// Swapping one slot keeps the winter view available in a mixed response.
		items[len(items)-1] = products[winter]
	}
	return items
}
