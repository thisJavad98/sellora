package deals

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"sync/atomic"
	"testing"
	"time"

	"github.com/go-chi/chi/v5"
)

func TestHTTPReturnsOnlyWorthBuyingOffers(t *testing.T) {
	source := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		switch r.URL.Path {
		case "/v4/base-product/search/":
			_, _ = w.Write([]byte(`{"results":[
				{"random_key":"keep","name1":"ساعت هوشمند آلفا","image_url":"https://image.torob.com/a.jpg","web_client_absolute_url":"/p/keep/watch/","is_adv":false},
				{"random_key":"copy","name1":"ساعت کپی","image_url":"https://image.torob.com/b.jpg","web_client_absolute_url":"/p/copy/watch/","is_adv":false},
				{"random_key":"ad","name1":"تبلیغ","image_url":"https://image.torob.com/c.jpg","web_client_absolute_url":"/p/ad/watch/","is_adv":true}
			]}`))
		case "/v4/base-product/details/":
			if r.URL.Query().Get("prk") != "keep" {
				t.Errorf("unexpected details for %s", r.URL.Query().Get("prk"))
			}
			_, _ = w.Write([]byte(`{"products_info":{"result":[
				{"availability":true,"shop_name":"آلفا","price":1800000,"is_price_unreliable":false},
				{"availability":true,"shop_name":"بتا","price":1900000,"is_price_unreliable":false},
				{"availability":false,"shop_name":"بسته","price":1000,"is_price_unreliable":false},
				{"availability":true,"shop_name":"گاما","price":2400000,"is_price_unreliable":true},
				{"availability":true,"shop_name":"دلتا","price":2500000,"is_price_unreliable":false},
				{"availability":true,"shop_name":"اپسیلون","price":2600000,"is_price_unreliable":false},
				{"availability":true,"shop_name":"زتا","price":2700000,"is_price_unreliable":false}
			]}}`))
		default:
			http.NotFound(w, r)
		}
	}))
	defer source.Close()

	reader := NewTorob(source.Client())
	reader.API = source.URL
	reader.Queries = []string{"ساعت"}
	svc := NewService(reader)
	router := chi.NewRouter()
	RegisterRoutes(router, svc)

	req := httptest.NewRequest(http.MethodGet, "/deals", nil)
	res := httptest.NewRecorder()
	router.ServeHTTP(res, req)
	if res.Code != http.StatusOK {
		t.Fatalf("status %d body %s", res.Code, res.Body.String())
	}
	var body listResponse
	if err := json.Unmarshal(res.Body.Bytes(), &body); err != nil {
		t.Fatal(err)
	}
	if body.Currency != "IRR" || len(body.Deals) != 1 {
		t.Fatalf("body = %+v", body)
	}
	deal := body.Deals[0]
	if deal.ID != "keep" || deal.Shop != "آلفا" || deal.OfferMinor != 18_000_000 || deal.DiscountBps != 2800 {
		t.Fatalf("deal = %+v", deal)
	}
	if _, err := time.Parse(time.RFC3339, body.CheckedAt); err != nil {
		t.Fatal(err)
	}
}

func TestSearchChecksMoreProductsAndDeduplicatesAcrossQueries(t *testing.T) {
	upstream := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		query := r.URL.Query().Get("q")
		items := []searchItem{{RandomKey: "shared", Name1: "Shared", WebPath: "/p/shared/"}}
		for i := 1; i <= dealProductsPerQuery; i++ {
			id := fmt.Sprintf("%s-%d", query, i)
			items = append(items, searchItem{RandomKey: id, Name1: id, WebPath: "/p/" + id + "/"})
		}
		_ = json.NewEncoder(w).Encode(searchBody{Results: items})
	}))
	defer upstream.Close()
	reader := NewTorob(upstream.Client())
	reader.API = upstream.URL
	reader.Queries = []string{"first", "second"}

	hits, err := reader.search(context.Background())
	if err != nil {
		t.Fatal(err)
	}
	want := []string{"shared", "first-1", "second-1", "first-2", "second-2", "first-3", "second-3"}
	if len(hits) != len(want) {
		t.Fatalf("got %d hits, want %d", len(hits), len(want))
	}
	for i, hit := range hits {
		if hit.id != want[i] {
			t.Errorf("hit %d = %s, want %s", i, hit.id, want[i])
		}
	}
}

func TestListReusesAFreshResult(t *testing.T) {
	calls := 0
	src := scanFunc(func(context.Context) ([]Listing, error) {
		calls++
		return []Listing{{
			ID:      "p",
			Name:    "کوله",
			PageURL: "https://torob.com/p/p/bag/",
			Offers:  offers(1_800_000, 1_900_000, 2_400_000, 2_500_000, 2_600_000),
		}}, nil
	})
	svc := NewService(src)
	now := time.Date(2026, 12, 12, 12, 0, 0, 0, time.UTC)
	svc.now = func() time.Time { return now }
	if _, err := svc.List(context.Background()); err != nil {
		t.Fatal(err)
	}
	now = now.Add(9 * time.Minute)
	if _, err := svc.List(context.Background()); err != nil {
		t.Fatal(err)
	}
	if calls != 1 {
		t.Fatalf("scans = %d", calls)
	}
}

func TestDealsServesSavedListingsWhenUpstreamIsChallenged(t *testing.T) {
	var requests atomic.Int32
	upstream := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		requests.Add(1)
		w.WriteHeader(490)
	}))
	defer upstream.Close()

	reader := NewTorob(upstream.Client())
	reader.API = upstream.URL
	reader.Queries = []string{"ساعت", "کوله"}
	router := chi.NewRouter()
	RegisterRoutes(router, NewService(reader))

	for range 2 {
		res := httptest.NewRecorder()
		router.ServeHTTP(res, httptest.NewRequest(http.MethodGet, "/deals", nil))
		if res.Code != http.StatusOK {
			t.Fatalf("status %d body %s", res.Code, res.Body.String())
		}
		var body listResponse
		if err := json.Unmarshal(res.Body.Bytes(), &body); err != nil {
			t.Fatal(err)
		}
		if body.Currency != "IRR" || len(body.Deals) < 1 {
			t.Fatalf("body deals = %d currency %s", len(body.Deals), body.Currency)
		}
		if _, err := time.Parse(time.RFC3339, body.CheckedAt); err != nil {
			t.Fatal(err)
		}
	}
	if got := requests.Load(); got != 1 {
		t.Fatalf("upstream requests = %d, want 1", got)
	}
}

type scanFunc func(context.Context) ([]Listing, error)

func (f scanFunc) Scan(ctx context.Context) ([]Listing, error) { return f(ctx) }
