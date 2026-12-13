package deals

import (
	"log/slog"
	"net/http"
	"sync"
	"time"

	"github.com/go-chi/chi/v5"

	"github.com/sellora/api/internal/platform/httpjson"
)

var warnDealsSaved sync.Once

type listResponse struct {
	CheckedAt string     `json:"checked_at"`
	Currency  string     `json:"currency"`
	Deals     []dealJSON `json:"deals"`
}

type dealJSON struct {
	ID           string `json:"id"`
	Name         string `json:"name"`
	ImageURL     string `json:"image_url"`
	PageURL      string `json:"page_url"`
	Shop         string `json:"shop"`
	OfferMinor   int64  `json:"offer_minor"`
	MarketMinor  int64  `json:"market_minor"`
	SavingsMinor int64  `json:"savings_minor"`
	DiscountBps  int    `json:"discount_bps"`
	ShopCount    int    `json:"shop_count"`
}

// RegisterRoutes mounts GET /deals. svc may be nil only in tests that never call it;
// the API process always passes a service.
func RegisterRoutes(r chi.Router, svc *Service) {
	r.Get("/deals", func(w http.ResponseWriter, r *http.Request) {
		if svc == nil {
			httpjson.WriteError(w, http.StatusServiceUnavailable, "source_unavailable", "discount check did not answer")
			return
		}
		result, err := svc.List(r.Context())
		if err != nil {
			if saved, ok := fallbackDeals(); ok {
				warnDealsSaved.Do(func() {
					slog.Warn("deals source failed", "error", err, "served", "saved")
				})
				httpjson.WriteJSON(w, http.StatusOK, saved)
				return
			}
			slog.Warn("deals source failed", "error", err)
			httpjson.WriteError(w, http.StatusServiceUnavailable, "source_unavailable", "discount check did not answer")
			return
		}
		deals := make([]dealJSON, 0, len(result.Deals))
		for _, deal := range result.Deals {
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
		checked := result.CheckedAt
		if checked.IsZero() {
			checked = time.Now().UTC()
		}
		httpjson.WriteJSON(w, http.StatusOK, listResponse{
			CheckedAt: checked.UTC().Format(time.RFC3339),
			Currency:  "IRR",
			Deals:     deals,
		})
	})
}
