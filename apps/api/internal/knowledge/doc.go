// Package knowledge owns tenant knowledge bases and the documents or websites
// a business chooses to add.
//
// Ingestion, chunking, and embedding run later as jobs. Phase 00 does not
// fetch websites, so SSRF controls are not implemented here yet. HTTP handlers
// return a typed not-implemented error.
package knowledge
