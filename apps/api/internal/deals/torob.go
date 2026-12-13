package deals

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"math"
	"net"
	"net/http"
	"net/http/cookiejar"
	"net/url"
	"strings"
	"sync"
	"time"
)

const (
	torobBodyLimit         = 2 << 20
	dealProductsPerQuery   = 4
	dealDetailWorkers      = 6
	torobChallengeCooldown = 30 * time.Minute
)

// Torob reads the public Torob storefront JSON and returns shop prices.
// It does not follow a shop redirect and it does not score the discount.
type Torob struct {
	API     string
	Web     string
	Client  *http.Client
	Queries []string

	// The first call decides whether this process may fan out. A challenged
	// address must not start the rest of the burst; extra calls extend the block.
	gate       sync.Mutex
	wait       sync.Cond
	probing    bool
	open       bool
	pauseUntil time.Time
}

// NewTorob uses the public Torob API. A nil client gets an eight-second timeout.
func NewTorob(client *http.Client) *Torob {
	if client == nil {
		// Dial and header deadlines stop a stalled product source from holding
		// the request open until the browser gives up.
		client = &http.Client{
			Timeout: 15 * time.Second,
			Transport: &http.Transport{
				Proxy: http.ProxyFromEnvironment,
				DialContext: (&net.Dialer{
					Timeout:   5 * time.Second,
					KeepAlive: 30 * time.Second,
				}).DialContext,
				ForceAttemptHTTP2:     false,
				TLSHandshakeTimeout:   5 * time.Second,
				ResponseHeaderTimeout: 12 * time.Second,
				ExpectContinueTimeout: 1 * time.Second,
				IdleConnTimeout:       30 * time.Second,
			},
		}
		// Torob sets a search session cookie. Later calls from this process
		// send it back; without it the source answers 490.
		if jar, err := cookiejar.New(nil); err == nil {
			client.Jar = jar
		}
	}
	torob := &Torob{
		API:    "https://api.torob.com",
		Web:    "https://torob.com",
		Client: client,
		Queries: []string{
			"ساعت هوشمند",
			"کوله پشتی",
			"پاوربانک",
			"هدفون بی سیم",
			"ماوس بی سیم",
			"کیبورد بی سیم",
			"اسپیکر بلوتوثی",
			"مودم 4G",
			"هارد اکسترنال",
			"جارو شارژی",
		},
	}
	torob.wait.L = &torob.gate
	return torob
}

type searchHit struct {
	id    string
	name  string
	image string
	page  string
}

// Scan collects listings. One failed query does not fail the scan.
// An error is returned only when no listing could be read.
func (t *Torob) Scan(ctx context.Context) ([]Listing, error) {
	hits, searchErr := t.search(ctx)
	if len(hits) == 0 {
		if searchErr != nil {
			return nil, searchErr
		}
		return nil, nil
	}
	listings, detailErr := t.load(ctx, hits)
	if len(listings) == 0 && detailErr != nil {
		return nil, detailErr
	}
	return listings, nil
}

func (t *Torob) search(ctx context.Context) ([]searchHit, error) {
	groups := make([][]searchHit, len(t.Queries))
	errs := make([]error, len(t.Queries))
	var wg sync.WaitGroup
	sem := make(chan struct{}, dealDetailWorkers)
	for i, query := range t.Queries {
		wg.Add(1)
		go func(i int, query string) {
			defer wg.Done()
			select {
			case <-ctx.Done():
				errs[i] = ctx.Err()
				return
			case sem <- struct{}{}:
			}
			defer func() { <-sem }()
			groups[i], errs[i] = t.searchOne(ctx, query)
		}(i, query)
	}
	wg.Wait()
	hits := make([]searchHit, 0, len(groups)*dealProductsPerQuery)
	seen := make(map[string]bool)
	// Check the first result from each category before moving to the next rank.
	for rank := 0; rank < dealProductsPerQuery; rank++ {
		for _, group := range groups {
			if rank < len(group) && !seen[group[rank].id] {
				hit := group[rank]
				seen[hit.id] = true
				hits = append(hits, hit)
			}
		}
	}
	if len(hits) > 0 {
		return hits, nil
	}
	for _, err := range errs {
		if err != nil {
			return nil, err
		}
	}
	return nil, nil
}

func (t *Torob) searchOne(ctx context.Context, query string) ([]searchHit, error) {
	results, err := t.searchResults(ctx, query)
	if err != nil {
		return nil, err
	}
	hits := make([]searchHit, 0, dealProductsPerQuery)
	for _, item := range results {
		if item.IsAdv || item.RandomKey == "" || strings.TrimSpace(item.Name1) == "" || suspiciousName(item.Name1) {
			continue
		}
		page, ok := t.page(item.WebPath)
		if !ok {
			continue
		}
		hits = append(hits, searchHit{
			id:    item.RandomKey,
			name:  item.Name1,
			image: item.ImageURL,
			page:  page,
		})
		if len(hits) == dealProductsPerQuery {
			break
		}
	}
	return hits, nil
}

func (t *Torob) searchResults(ctx context.Context, query string) ([]searchItem, error) {
	endpoint := t.API + "/v4/base-product/search/?page=0&size=12&q=" + url.QueryEscape(query)
	var body searchBody
	if err := t.get(ctx, endpoint, &body); err != nil {
		return nil, err
	}
	return body.Results, nil
}

func (t *Torob) load(ctx context.Context, hits []searchHit) ([]Listing, error) {
	listings := make([]Listing, len(hits))
	ok := make([]bool, len(hits))
	errs := make([]error, len(hits))
	var wg sync.WaitGroup
	jobs := make(chan int, len(hits))
	for i := range hits {
		jobs <- i
	}
	close(jobs)
	for range min(len(hits), dealDetailWorkers) {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for i := range jobs {
				if err := ctx.Err(); err != nil {
					errs[i] = err
					return
				}
				listings[i], errs[i] = t.details(ctx, hits[i])
				ok[i] = errs[i] == nil
			}
		}()
	}
	wg.Wait()
	out := make([]Listing, 0, len(hits))
	for i := range hits {
		if ok[i] {
			out = append(out, listings[i])
		}
	}
	if len(out) > 0 {
		return out, nil
	}
	for _, err := range errs {
		if err != nil {
			return nil, err
		}
	}
	return nil, nil
}

func (t *Torob) details(ctx context.Context, hit searchHit) (Listing, error) {
	endpoint := t.API + "/v4/base-product/details/?prk=" + url.QueryEscape(hit.id)
	var body detailsBody
	if err := t.get(ctx, endpoint, &body); err != nil {
		return Listing{}, err
	}
	offers := make([]Offer, 0, len(body.ProductsInfo.Result))
	for _, seller := range body.ProductsInfo.Result {
		if !seller.Availability || seller.Unreliable {
			continue
		}
		toman, ok := tomanFrom(seller.Price)
		if !ok {
			continue
		}
		offers = append(offers, Offer{Shop: seller.ShopName, Toman: toman})
	}
	return Listing{
		ID:       hit.id,
		Name:     hit.name,
		ImageURL: hit.image,
		PageURL:  hit.page,
		Offers:   offers,
	}, nil
}

func (t *Torob) get(ctx context.Context, endpoint string, dest any) error {
	probe, err := t.enter()
	if err != nil {
		return err
	}
	err = t.fetch(ctx, endpoint, dest)
	t.finish(probe, err)
	return err
}

// enter lets one request through while the process has not yet seen a normal answer.
func (t *Torob) enter() (bool, error) {
	t.gate.Lock()
	defer t.gate.Unlock()
	for {
		if !t.pauseUntil.IsZero() && time.Now().Before(t.pauseUntil) {
			return false, fmt.Errorf("torob status 490")
		}
		if !t.pauseUntil.IsZero() {
			t.pauseUntil = time.Time{}
			t.open = false
		}
		if t.open {
			return false, nil
		}
		if !t.probing {
			t.probing = true
			return true, nil
		}
		t.wait.Wait()
	}
}

func (t *Torob) finish(probe bool, err error) {
	t.gate.Lock()
	defer t.gate.Unlock()
	if challenged(err) {
		t.open = false
		t.pauseUntil = time.Now().Add(torobChallengeCooldown)
	} else if probe {
		t.open = true
	}
	if probe {
		t.probing = false
		t.wait.Broadcast()
	}
}

func challenged(err error) bool {
	return err != nil && strings.Contains(err.Error(), "torob status 490")
}

func (t *Torob) fetch(ctx context.Context, endpoint string, dest any) error {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, endpoint, nil)
	if err != nil {
		return err
	}
	req.Header.Set("Accept", "application/json")
	req.Header.Set("Accept-Language", "fa-IR,fa;q=0.9")
	req.Header.Set("Referer", t.Web+"/")
	req.Header.Set("User-Agent", "Sellora/0.1 (public price check)")
	res, err := t.Client.Do(req)
	if err != nil {
		return err
	}
	defer res.Body.Close()
	if res.StatusCode != http.StatusOK {
		return fmt.Errorf("torob status %d", res.StatusCode)
	}
	return json.NewDecoder(io.LimitReader(res.Body, torobBodyLimit)).Decode(dest)
}

func (t *Torob) page(webPath string) (string, bool) {
	if !strings.HasPrefix(webPath, "/p/") {
		return "", false
	}
	parsed, err := url.Parse(t.Web + webPath)
	if err != nil || parsed.Scheme != "https" || parsed.Host != "torob.com" {
		return "", false
	}
	return parsed.String(), true
}

func suspiciousName(name string) bool {
	folded := strings.ToLower(name)
	for _, word := range []string{"کپی", "replica", "copy"} {
		if strings.Contains(folded, word) {
			return true
		}
	}
	return false
}

func tomanFrom(price float64) (int64, bool) {
	if price <= 0 || price > 1e12 || math.IsNaN(price) || math.IsInf(price, 0) {
		return 0, false
	}
	return int64(math.Round(price)), true
}

type searchBody struct {
	Results []searchItem `json:"results"`
}

type searchItem struct {
	RandomKey string  `json:"random_key"`
	Name1     string  `json:"name1"`
	Name2     string  `json:"name2"`
	ImageURL  string  `json:"image_url"`
	WebPath   string  `json:"web_client_absolute_url"`
	IsAdv     bool    `json:"is_adv"`
	Price     float64 `json:"price"`
	PriceMode string  `json:"price_text_mode"`
}

type detailsBody struct {
	ProductsInfo struct {
		Result []struct {
			Availability bool    `json:"availability"`
			ShopName     string  `json:"shop_name"`
			Price        float64 `json:"price"`
			Unreliable   bool    `json:"is_price_unreliable"`
		} `json:"result"`
	} `json:"products_info"`
}
