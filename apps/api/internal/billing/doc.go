// Package billing owns plans, subscriptions, usage, and invoices.
//
// Prices are integer minor units plus an ISO currency code. Phase 00 does not
// charge a customer, read a payment provider, or enforce a quota. HTTP
// handlers return a typed not-implemented error.
package billing
