package deals

import (
	"fmt"
	"testing"
)

func offers(tomans ...int64) []Offer {
	out := make([]Offer, len(tomans))
	for i, toman := range tomans {
		out[i] = Offer{Shop: shopName(i), Toman: toman}
	}
	return out
}

func shopName(i int) string {
	return []string{"آلفا", "بتا", "گاما", "دلتا", "اپسیلون", "زتا"}[i]
}

func listing(offers []Offer) Listing {
	return Listing{
		ID:       "p1",
		Name:     "ساعت نمونه بازار",
		ImageURL: "https://image.torob.com/base/images/a.jpg",
		PageURL:  "https://torob.com/p/p1/watch/",
		Offers:   offers,
	}
}

func TestJudgeKeepsAConfirmedGapUnderTheMedian(t *testing.T) {
	deal, ok := Judge(listing(offers(1_800_000, 1_900_000, 2_400_000, 2_500_000, 2_600_000)))
	if !ok {
		t.Fatal("expected a deal")
	}
	if deal.Shop != "آلفا" || deal.ShopCount != 5 || deal.DiscountBps != 2500 {
		t.Fatalf("deal = %+v", deal)
	}
	if deal.OfferMinor != 18_000_000 || deal.MarketMinor != 24_000_000 || deal.SavingsMinor != 6_000_000 {
		t.Fatalf("money = offer %d market %d savings %d", deal.OfferMinor, deal.MarketMinor, deal.SavingsMinor)
	}
}

func TestJudgeRejectsWideGapsFewShopsAndUnconfirmedPrices(t *testing.T) {
	cases := []struct {
		name   string
		offers []Offer
	}{
		{name: "wide gap", offers: offers(1_000_000, 1_050_000, 4_000_000, 4_200_000, 4_400_000)},
		{name: "too few shops", offers: offers(1_800_000, 1_900_000, 2_400_000, 2_500_000)},
		{name: "second shop far above", offers: offers(1_000_000, 1_500_000, 1_600_000, 1_700_000, 1_800_000)},
		{name: "savings too small", offers: offers(200_000, 210_000, 250_000, 260_000, 270_000)},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			if _, ok := Judge(listing(tc.offers)); ok {
				t.Fatal("expected rejection")
			}
		})
	}
}

func TestJudgeRejectsAPageOutsideTheComparisonSite(t *testing.T) {
	item := listing(offers(1_800_000, 1_900_000, 2_400_000, 2_500_000, 2_600_000))
	item.PageURL = "https://example.com/p/p1/watch/"
	if _, ok := Judge(item); ok {
		t.Fatal("expected rejection")
	}
}

func TestJudgeDropsAnUnsafeImageAndKeepsTheDeal(t *testing.T) {
	item := listing(offers(1_800_000, 1_900_000, 2_400_000, 2_500_000, 2_600_000))
	item.ImageURL = "http://image.torob.com/a.jpg"
	deal, ok := Judge(item)
	if !ok {
		t.Fatal("expected a deal")
	}
	if deal.ImageURL != "" {
		t.Fatalf("image = %q", deal.ImageURL)
	}
}

func TestJudgeKeepsTheCheaperPriceForOneShop(t *testing.T) {
	item := listing(nil)
	item.Offers = []Offer{
		{Shop: "آلفا", Toman: 3_000_000},
		{Shop: "آلفا", Toman: 1_800_000},
		{Shop: "بتا", Toman: 1_900_000},
		{Shop: "گاما", Toman: 2_400_000},
		{Shop: "دلتا", Toman: 2_500_000},
		{Shop: "اپسیلون", Toman: 2_600_000},
	}
	deal, ok := Judge(item)
	if !ok {
		t.Fatal("expected a deal")
	}
	if deal.Shop != "آلفا" || deal.OfferMinor != 18_000_000 || deal.ShopCount != 5 {
		t.Fatalf("deal = %+v", deal)
	}
}

func TestRankCapsAndDedupesByName(t *testing.T) {
	base := func(name string, bps int) Deal {
		return Deal{Name: name, DiscountBps: bps, SavingsMinor: int64(bps), PageURL: "https://torob.com/p/x/y/"}
	}
	candidates := []Deal{
		base("کوله", 1100),
		base("کوله", 1800),
		base("ساعت", 1500),
		base("ماوس", 1400),
		base("پاوربانک", 1300),
		base("هدفون", 1200),
	}
	for i := 0; i < maxDeals; i++ {
		candidates = append(candidates, base(fmt.Sprintf("Product %d", i), 1100-i))
	}
	ranked := Rank(candidates)
	if len(ranked) != maxDeals {
		t.Fatalf("len = %d", len(ranked))
	}
	if ranked[0].Name != "کوله" || ranked[0].DiscountBps != 1800 {
		t.Fatalf("first = %+v", ranked[0])
	}
	if ranked[1].Name != "ساعت" || ranked[3].Name != "پاوربانک" {
		t.Fatalf("order = %+v", ranked)
	}
}
