package deals

import "testing"

func TestSavedListingsStayInsideThePublicRules(t *testing.T) {
	at, products, ok := fallbackShowcase()
	if !ok || at.IsZero() || len(products) < 8 {
		t.Fatalf("showcase snapshot = %d ok %v at %s", len(products), ok, at)
	}
	winter := 0
	for _, product := range products {
		if product.Winter {
			winter++
		}
	}
	if winter == 0 {
		t.Fatal("saved showcase has no winter listing")
	}

	body, ok := fallbackDeals()
	if !ok || len(body.Deals) < 4 || body.Currency != "IRR" {
		t.Fatalf("deals snapshot = %+v", body)
	}
}
