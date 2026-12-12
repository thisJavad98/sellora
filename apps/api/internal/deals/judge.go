package deals

import (
	"net/url"
	"sort"
	"strings"
)

const (
	minShops         = 5
	minDiscountBps   = 1000
	maxDiscountBps   = 4000
	minSavingsToman  = 100_000
	confirmNumerator = 112
	maxDeals         = 12
	rialsPerToman    = 10
)

// Offer is one shop's current price in toman.
type Offer struct {
	Shop  string
	Toman int64
}

// Listing is one product with the prices shops published for it.
type Listing struct {
	ID       string
	Name     string
	ImageURL string
	PageURL  string
	Offers   []Offer
}

// Deal is an offer that cleared the market comparison.
// Minor fields are IRR (rials).
type Deal struct {
	ID           string
	Name         string
	ImageURL     string
	PageURL      string
	Shop         string
	OfferMinor   int64
	MarketMinor  int64
	SavingsMinor int64
	DiscountBps  int
	ShopCount    int
}

// Judge reports whether the cheapest reliable offer is worth buying.
func Judge(listing Listing) (Deal, bool) {
	name := strings.Join(strings.Fields(listing.Name), " ")
	page, ok := safePage(listing.PageURL)
	if name == "" || !ok {
		return Deal{}, false
	}
	prices := reliablePrices(listing.Offers)
	if len(prices) < minShops {
		return Deal{}, false
	}
	offer := prices[0].toman
	second := prices[1].toman
	if offer <= 0 || second*100 > offer*confirmNumerator {
		return Deal{}, false
	}
	market := median(tomanValues(prices))
	if market <= offer {
		return Deal{}, false
	}
	savings := market - offer
	bps := int((savings * 10000) / market)
	if bps < minDiscountBps || bps > maxDiscountBps || savings < minSavingsToman {
		return Deal{}, false
	}
	return Deal{
		ID:           listing.ID,
		Name:         name,
		ImageURL:     safeImage(listing.ImageURL),
		PageURL:      page,
		Shop:         prices[0].shop,
		OfferMinor:   offer * rialsPerToman,
		MarketMinor:  market * rialsPerToman,
		SavingsMinor: savings * rialsPerToman,
		DiscountBps:  bps,
		ShopCount:    len(prices),
	}, true
}

type priced struct {
	shop  string
	toman int64
}

func reliablePrices(offers []Offer) []priced {
	best := make(map[string]int64, len(offers))
	for _, offer := range offers {
		shop := strings.Join(strings.Fields(offer.Shop), " ")
		if shop == "" || offer.Toman <= 0 {
			continue
		}
		if prev, ok := best[shop]; ok && prev <= offer.Toman {
			continue
		}
		best[shop] = offer.Toman
	}
	out := make([]priced, 0, len(best))
	for shop, toman := range best {
		out = append(out, priced{shop: shop, toman: toman})
	}
	sort.Slice(out, func(i, j int) bool {
		if out[i].toman != out[j].toman {
			return out[i].toman < out[j].toman
		}
		return out[i].shop < out[j].shop
	})
	return out
}

func tomanValues(prices []priced) []int64 {
	out := make([]int64, len(prices))
	for i, price := range prices {
		out[i] = price.toman
	}
	return out
}

func median(sorted []int64) int64 {
	n := len(sorted)
	if n == 0 {
		return 0
	}
	if n%2 == 1 {
		return sorted[n/2]
	}
	return (sorted[n/2-1] + sorted[n/2]) / 2
}

// Rank keeps the strongest deal for each product name, highest discount first.
func Rank(in []Deal) []Deal {
	best := make(map[string]Deal, len(in))
	order := make([]string, 0, len(in))
	for _, deal := range in {
		key := strings.ToLower(strings.Join(strings.Fields(deal.Name), " "))
		if key == "" {
			continue
		}
		prev, ok := best[key]
		if !ok {
			order = append(order, key)
			best[key] = deal
			continue
		}
		if deal.DiscountBps > prev.DiscountBps || (deal.DiscountBps == prev.DiscountBps && deal.SavingsMinor > prev.SavingsMinor) {
			best[key] = deal
		}
	}
	out := make([]Deal, 0, len(order))
	for _, key := range order {
		out = append(out, best[key])
	}
	sort.SliceStable(out, func(i, j int) bool {
		if out[i].DiscountBps != out[j].DiscountBps {
			return out[i].DiscountBps > out[j].DiscountBps
		}
		return out[i].SavingsMinor > out[j].SavingsMinor
	})
	if len(out) > maxDeals {
		out = out[:maxDeals]
	}
	return out
}

func safePage(raw string) (string, bool) {
	parsed, err := url.Parse(raw)
	if err != nil || parsed.Scheme != "https" || parsed.Host != "torob.com" {
		return "", false
	}
	if !strings.HasPrefix(parsed.Path, "/p/") {
		return "", false
	}
	return parsed.String(), true
}

func safeImage(raw string) string {
	parsed, err := url.Parse(raw)
	if err != nil || parsed.Scheme != "https" {
		return ""
	}
	host := parsed.Hostname()
	if host == "torob.com" || strings.HasSuffix(host, ".torob.com") {
		return parsed.String()
	}
	return ""
}
