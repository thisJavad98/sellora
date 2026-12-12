// Package deals reads public shop listings and keeps an offer only when it
// is below the market.
//
// A listing is worth buying when at least five shops publish a reliable price,
// a second shop confirms the cheap price, and the cheapest price sits between
// 10% and 40% under the median. A wider gap is treated as a mismatched or
// unreliable listing, not as a discount.
//
// Source prices are integer toman. Stored amounts are ISO 4217 IRR minor units:
// 1 toman = 10 rials.
package deals
