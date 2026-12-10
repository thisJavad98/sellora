// Package catalog owns tenant products, variants, offers, images, and embeddings.
//
// Money is integer minor units plus an ISO currency code. Embeddings are stored
// with the model name and version because the vector dimension is not final.
// Phase 00 does not import catalogs, compare products, or return saved items.
package catalog
