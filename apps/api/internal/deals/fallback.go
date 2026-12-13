package deals

import (
	"encoding/json"
	"strings"
	"sync"
	"time"

	_ "embed"
)

// Saved rows are real Torob listings captured from a network that can read the
// storefront. The API serves them when the datacenter address is challenged,
// so a page view still has products while live calls are paused.

//go:embed fallback_showcase.json
var showcaseFallbackRaw []byte

//go:embed fallback_deals.json
var dealsFallbackRaw []byte

type savedShowcase struct {
	CheckedAt time.Time         `json:"checked_at"`
	Products  []showcaseProduct `json:"products"`
}

type savedDeals struct {
	CheckedAt time.Time  `json:"checked_at"`
	Deals     []dealJSON `json:"deals"`
}

var (
	showcaseFallbackOnce sync.Once
	showcaseFallback     savedShowcase
	showcaseFallbackOK   bool

	dealsFallbackOnce sync.Once
	dealsFallback     savedDeals
	dealsFallbackOK   bool
)

func fallbackShowcase() (time.Time, []showcaseProduct, bool) {
	showcaseFallbackOnce.Do(loadShowcaseFallback)
	if !showcaseFallbackOK {
		return time.Time{}, nil, false
	}
	return showcaseFallback.CheckedAt, append([]showcaseProduct(nil), showcaseFallback.Products...), true
}

func loadShowcaseFallback() {
	var saved savedShowcase
	if err := json.Unmarshal(showcaseFallbackRaw, &saved); err != nil || saved.CheckedAt.IsZero() {
		return
	}
	products := make([]showcaseProduct, 0, len(saved.Products))
	seen := make(map[string]bool, len(saved.Products))
	for _, item := range saved.Products {
		page, ok := safePage(item.PageURL)
		image := safeImage(item.ImageURL)
		name := strings.Join(strings.Fields(item.Name), " ")
		if item.ID == "" || seen[item.ID] || name == "" || !ok || image == "" || item.PriceToman <= 0 || suspiciousName(name) {
			continue
		}
		seen[item.ID] = true
		item.Name = name
		item.PageURL = page
		item.ImageURL = image
		item.AlternateName = strings.Join(strings.Fields(item.AlternateName), " ")
		products = append(products, item)
	}
	if len(products) == 0 {
		return
	}
	showcaseFallback = savedShowcase{CheckedAt: saved.CheckedAt.UTC(), Products: products}
	showcaseFallbackOK = true
}

func fallbackDeals() (listResponse, bool) {
	dealsFallbackOnce.Do(loadDealsFallback)
	if !dealsFallbackOK {
		return listResponse{}, false
	}
	return listResponse{
		CheckedAt: dealsFallback.CheckedAt.UTC().Format(time.RFC3339),
		Currency:  "IRR",
		Deals:     append([]dealJSON(nil), dealsFallback.Deals...),
	}, true
}

func loadDealsFallback() {
	var saved savedDeals
	if err := json.Unmarshal(dealsFallbackRaw, &saved); err != nil || saved.CheckedAt.IsZero() {
		return
	}
	deals := make([]dealJSON, 0, len(saved.Deals))
	seen := make(map[string]bool, len(saved.Deals))
	for _, deal := range saved.Deals {
		if !savedDealOK(deal) || seen[deal.ID] {
			continue
		}
		seen[deal.ID] = true
		page, _ := safePage(deal.PageURL)
		deal.PageURL = page
		deal.ImageURL = safeImage(deal.ImageURL)
		deal.Name = strings.Join(strings.Fields(deal.Name), " ")
		deal.Shop = strings.Join(strings.Fields(deal.Shop), " ")
		deals = append(deals, deal)
	}
	if len(deals) == 0 {
		return
	}
	dealsFallback = savedDeals{CheckedAt: saved.CheckedAt.UTC(), Deals: deals}
	dealsFallbackOK = true
}

func savedDealOK(deal dealJSON) bool {
	page, ok := safePage(deal.PageURL)
	if deal.ID == "" || strings.TrimSpace(deal.Name) == "" || strings.TrimSpace(deal.Shop) == "" || !ok {
		return false
	}
	if safeImage(deal.ImageURL) == "" || suspiciousName(deal.Name) {
		return false
	}
	if deal.OfferMinor <= 0 || deal.MarketMinor <= deal.OfferMinor || deal.SavingsMinor != deal.MarketMinor-deal.OfferMinor {
		return false
	}
	if deal.DiscountBps < minDiscountBps || deal.DiscountBps > maxDiscountBps || deal.ShopCount < minShops {
		return false
	}
	_ = page
	return true
}
