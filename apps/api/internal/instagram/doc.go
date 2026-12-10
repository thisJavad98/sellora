// Package instagram owns a business connection to a professional Instagram
// account and imports that the business or the end user explicitly submits.
//
// It does not search the global Reel catalog, scrape Instagram, or bypass
// login, CAPTCHA, or anti-bot controls. Official Meta calls are out of scope
// until App Review, permissions, and a fresh reading of the Graph API docs
// are in place. Phase 00 HTTP handlers return a typed not-implemented error.
package instagram
