package deals

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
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
}

type showcaseQuery struct {
	text   string
	winter bool
}

var showcaseQueries = [...]showcaseQuery{
	{"کت پشمی", true},
	{"کیف دوشی", false},
	{"نیم بوت چرمی", true},
	{"کفش روزمره", false},
}

func (t *Torob) showcase(ctx context.Context) ([]showcaseProduct, error) {
	type result struct {
		items []searchItem
		err   error
	}

	var wg sync.WaitGroup
	var results [len(showcaseQueries)]result
	for i, query := range showcaseQueries {
		wg.Add(1)
		go func(i int, query showcaseQuery) {
			defer wg.Done()
			results[i].items, results[i].err = t.searchResults(ctx, query.text)
		}(i, query)
	}
	wg.Wait()

	products := make([]showcaseProduct, 0, 4*len(results))
	seen := make(map[string]bool)
	for i, result := range results {
		start := len(products)
		for _, item := range result.items {
			product, ok := t.showcaseProductFrom(item, showcaseQueries[i].winter, seen)
			if !ok {
				continue
			}
			products = append(products, product)
			if len(products)-start == 4 {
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

func (t *Torob) showcaseProductFrom(item searchItem, winter bool, seen map[string]bool) (showcaseProduct, bool) {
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
		ImageURL: image, PageURL: page, PriceToman: price, Winter: winter,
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
		at, items := c.at, c.next()
		c.mu.Unlock()
		return at, items, nil
	}
	if now.Before(c.retryAt) {
		if !c.at.IsZero() && now.Sub(c.at) < 30*time.Minute {
			at, items := c.at, c.next()
			c.mu.Unlock()
			return at, items, nil
		}
		c.mu.Unlock()
		if at, items, ok := fallbackShowcase(); ok {
			return at, items, nil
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
			return c.at, c.next(), nil
		}
		if at, items, ok := fallbackShowcase(); ok {
			warnShowcaseSaved.Do(func() {
				slog.Warn("showcase source failed", "error", err, "served", "saved")
			})
			return at, items, nil
		}
		return time.Time{}, nil, err
	}
	c.at, c.products = time.Now(), products
	return c.at, c.next(), nil
}

func (c *showcaseCache) next() []showcaseProduct {
	if len(c.products) <= 8 {
		return append([]showcaseProduct(nil), c.products...)
	}
	// Each page request gets a different deterministic window over the fresh upstream pool.
	start := int(c.request * 5 % uint64(len(c.products)))
	c.request++
	count := min(8, len(c.products))
	items := make([]showcaseProduct, 0, count)
	seen := make(map[string]bool, count)
	for i := 0; len(items) < count && i < len(c.products)*2; i++ {
		item := c.products[(start+i)%len(c.products)]
		if seen[item.ID] {
			continue
		}
		seen[item.ID] = true
		items = append(items, item)
	}
	return items
}
