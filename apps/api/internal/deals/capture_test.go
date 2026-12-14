//go:build snapshot

package deals

import (
	"context"
	"encoding/json"
	"os"
	"testing"
	"time"
)

func TestCaptureSnapshot(t *testing.T) {
	ctx, cancel := context.WithTimeout(context.Background(), 6*time.Minute)
	defer cancel()
	source := NewTorob(nil)
	source.Client.Timeout = 20 * time.Second

	products := make([]showcaseProduct, 0, len(showcaseQueries)*showcasePerQuery)
	seen := make(map[string]bool)
	for i, query := range showcaseQueries {
		if i > 0 {
			if err := snapshotPause(ctx); err != nil {
				t.Fatal(err)
			}
		}
		items, err := source.searchResults(ctx, query.text)
		if err != nil {
			t.Fatalf("showcase %q: %v", query.text, err)
		}
		kept := 0
		for _, item := range items {
			product, ok := source.showcaseProductFrom(item, query, seen)
			if !ok {
				continue
			}
			products = append(products, product)
			kept++
			if kept == showcasePerQuery {
				break
			}
		}
		t.Logf("showcase %q kept %d", query.text, kept)
	}
	if len(products) < 4 {
		t.Fatalf("showcase products = %d", len(products))
	}

	found := make([]Deal, 0, maxDeals)
	seenID := make(map[string]bool)
	for _, query := range source.Queries {
		if len(found) >= maxDeals {
			break
		}
		if err := snapshotPause(ctx); err != nil {
			t.Fatal(err)
		}
		hits, err := snapshotHits(ctx, source, query, dealProductsPerQuery)
		if err != nil {
			if challenged(err) {
				t.Logf("search paused on %q with %d deals", query, len(found))
				break
			}
			t.Logf("search %q: %v", query, err)
			continue
		}
		t.Logf("search %q hits %d", query, len(hits))
		for _, hit := range hits {
			if seenID[hit.id] || len(found) >= maxDeals {
				continue
			}
			seenID[hit.id] = true
			if err := snapshotPause(ctx); err != nil {
				t.Fatal(err)
			}
			listing, err := source.details(ctx, hit)
			if err != nil {
				if challenged(err) {
					t.Logf("details paused with %d deals", len(found))
					found = found[:len(found)]
					goto write
				}
				t.Logf("details %s: %v", hit.id, err)
				continue
			}
			if deal, ok := Judge(listing); ok {
				found = append(found, deal)
				t.Logf("deal %s via %s (%d bps)", deal.Name, deal.Shop, deal.DiscountBps)
			}
		}
	}

write:
	ranked := Rank(found)
	if len(ranked) == 0 {
		t.Fatal("no deals passed the comparison")
	}
	checked := time.Now().UTC().Truncate(time.Second)
	writeSnapshot(t, "fallback_showcase.json", savedShowcase{CheckedAt: checked, Products: products})
	deals := make([]dealJSON, 0, len(ranked))
	for _, deal := range ranked {
		deals = append(deals, dealJSON{
			ID:           deal.ID,
			Name:         deal.Name,
			ImageURL:     deal.ImageURL,
			PageURL:      deal.PageURL,
			Shop:         deal.Shop,
			OfferMinor:   deal.OfferMinor,
			MarketMinor:  deal.MarketMinor,
			SavingsMinor: deal.SavingsMinor,
			DiscountBps:  deal.DiscountBps,
			ShopCount:    deal.ShopCount,
		})
	}
	writeSnapshot(t, "fallback_deals.json", savedDeals{CheckedAt: checked, Deals: deals})
	t.Logf("wrote %d products and %d deals", len(products), len(deals))
}

func snapshotHits(ctx context.Context, source *Torob, query string, limit int) ([]searchHit, error) {
	results, err := source.searchResults(ctx, query)
	if err != nil {
		return nil, err
	}
	hits := make([]searchHit, 0, limit)
	for _, item := range results {
		if item.IsAdv || item.RandomKey == "" || item.Name1 == "" || suspiciousName(item.Name1) {
			continue
		}
		page, ok := source.page(item.WebPath)
		if !ok {
			continue
		}
		hits = append(hits, searchHit{id: item.RandomKey, name: item.Name1, image: item.ImageURL, page: page})
		if len(hits) == limit {
			break
		}
	}
	return hits, nil
}

func snapshotPause(ctx context.Context) error {
	timer := time.NewTimer(1200 * time.Millisecond)
	defer timer.Stop()
	select {
	case <-ctx.Done():
		return ctx.Err()
	case <-timer.C:
		return nil
	}
}

func writeSnapshot(t *testing.T, name string, body any) {
	t.Helper()
	raw, err := json.MarshalIndent(body, "", "  ")
	if err != nil {
		t.Fatal(err)
	}
	raw = append(raw, '\n')
	if err := os.WriteFile(name, raw, 0o644); err != nil {
		t.Fatal(err)
	}
}
