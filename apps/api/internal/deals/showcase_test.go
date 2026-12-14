package deals

import (
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"sync/atomic"
	"testing"

	"github.com/go-chi/chi/v5"
)

func TestShowcaseReturnsPricedPublicProductsAndCachesThem(t *testing.T) {
	var requests atomic.Int32
	upstream := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		requests.Add(1)
		query := r.URL.Query().Get("q")
		if r.URL.Path != "/v4/base-product/search/" {
			t.Errorf("unexpected upstream path: %s", r.URL.Path)
			w.WriteHeader(http.StatusNotFound)
			return
		}
		if query == showcaseQueries[1].text {
			w.WriteHeader(http.StatusBadGateway)
			return
		}
		if query != showcaseQueries[0].text {
			_, _ = w.Write([]byte(`{"results":[]}`))
			return
		}
		_, _ = w.Write([]byte(`{"results":[
			{"random_key":"ad","name1":"تبلیغ","is_adv":true,"price":30000,"price_text_mode":"active","image_url":"https://image.torob.com/a.webp","web_client_absolute_url":"/p/ad/"},
			{"random_key":"old","name1":"قیمت قدیمی","price":30000,"price_text_mode":"inactive","image_url":"https://image.torob.com/a.webp","web_client_absolute_url":"/p/old/"},
			{"random_key":"offsite","name1":"کت","price":30000,"price_text_mode":"active","image_url":"https://example.com/a.webp","web_client_absolute_url":"/p/offsite/"},
			{"random_key":"coat","name1":"کت پشمی","name2":"Wool coat","price":3680000,"price_text_mode":"active","image_url":"https://image.torob.com/a.webp","web_client_absolute_url":"/p/coat/"}
		]}`))
	}))
	defer upstream.Close()

	reader := NewTorob(upstream.Client())
	reader.API = upstream.URL
	router := chi.NewRouter()
	RegisterShowcase(router, reader)

	for i := 0; i < 2; i++ {
		response := httptest.NewRecorder()
		router.ServeHTTP(response, httptest.NewRequest(http.MethodGet, "/showcase", nil))
		if response.Code != http.StatusOK {
			t.Fatalf("status %d: %s", response.Code, response.Body.String())
		}
		var payload struct {
			Source   string            `json:"source"`
			Products []showcaseProduct `json:"products"`
		}
		if err := json.Unmarshal(response.Body.Bytes(), &payload); err != nil {
			t.Fatal(err)
		}
		if payload.Source != "torob" || len(payload.Products) != 1 {
			t.Fatalf("unexpected payload: %+v", payload)
		}
		product := payload.Products[0]
		if product.ID != "coat" || product.AlternateName != "Wool coat" || product.PriceToman != 3_680_000 || !product.Winter || product.Category != "outerwear" {
			t.Fatalf("unexpected product: %+v", product)
		}
	}
	if got := requests.Load(); int(got) != len(showcaseQueries) {
		t.Fatalf("upstream requests = %d, want %d", got, len(showcaseQueries))
	}
}

func TestShowcaseCacheRotatesProductWindow(t *testing.T) {
	cache := showcaseCache{}
	for i := range 12 {
		cache.products = append(cache.products, showcaseProduct{
			ID:       fmt.Sprintf("item-%02d", i),
			Category: fmt.Sprintf("category-%d", i/2),
		})
	}
	first := cache.next(cache.products)
	second := cache.next(cache.products)
	if len(first) != 8 || len(second) != 8 {
		t.Fatalf("window sizes = %d and %d, want 8", len(first), len(second))
	}
	if first[0].ID == second[0].ID {
		t.Fatalf("showcase window did not rotate: first=%q second=%q", first[0].ID, second[0].ID)
	}
	if first[0].ID != "item-00" || second[0].ID != "item-02" {
		t.Fatalf("unexpected rotation: first=%q second=%q", first[0].ID, second[0].ID)
	}
	for i, product := range first[:6] {
		if product.Category != fmt.Sprintf("category-%d", i) {
			t.Fatalf("repeated category before every category was shown: %+v", first)
		}
	}
}

func TestShowcaseKeepsWinterItemsInTheMixedWindow(t *testing.T) {
	cache := showcaseCache{}
	for i := range 10 {
		cache.products = append(cache.products, showcaseProduct{
			ID:       fmt.Sprintf("item-%02d", i),
			Category: fmt.Sprintf("category-%d", i),
			Winter:   i == 9,
		})
	}
	items := cache.next(cache.products)
	if len(items) != showcaseLimit || items[len(items)-1].ID != "item-09" {
		t.Fatalf("unexpected window without a winter listing: %+v", items)
	}
}

func TestShowcaseServesSavedListingsWhenUpstreamIsChallenged(t *testing.T) {
	var requests atomic.Int32
	upstream := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		requests.Add(1)
		w.WriteHeader(490)
	}))
	defer upstream.Close()

	reader := NewTorob(upstream.Client())
	reader.API = upstream.URL
	router := chi.NewRouter()
	RegisterShowcase(router, reader)

	var firstID string
	for i := range 2 {
		response := httptest.NewRecorder()
		router.ServeHTTP(response, httptest.NewRequest(http.MethodGet, "/showcase", nil))
		if response.Code != http.StatusOK {
			t.Fatalf("status %d: %s", response.Code, response.Body.String())
		}
		var payload struct {
			Source   string            `json:"source"`
			Products []showcaseProduct `json:"products"`
		}
		if err := json.Unmarshal(response.Body.Bytes(), &payload); err != nil {
			t.Fatal(err)
		}
		if payload.Source != "torob" || len(payload.Products) != showcaseLimit {
			t.Fatalf("unexpected payload: %d products from %s", len(payload.Products), payload.Source)
		}
		categories := make(map[string]bool)
		for _, product := range payload.Products {
			if product.PriceToman <= 0 || product.PageURL == "" || product.ImageURL == "" {
				t.Fatalf("incomplete product: %+v", product)
			}
			categories[product.Category] = true
		}
		if len(categories) != showcaseLimit {
			t.Fatalf("saved window has repeated categories: %+v", categories)
		}
		if i == 0 {
			firstID = payload.Products[0].ID
		} else if firstID == payload.Products[0].ID {
			t.Fatal("saved window did not rotate")
		}
	}
	if got := requests.Load(); got != 1 {
		t.Fatalf("upstream requests = %d, want 1", got)
	}
}
