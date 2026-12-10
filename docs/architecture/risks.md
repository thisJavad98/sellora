# Technical risks

These are the risks phase 00 already names and has not closed with a product control.

## Meta API delay

Connecting a customer's professional account depends on App Review and, often, Business Verification. Until Meta approves that, Instagram discovery can stay only on content that is volunteered, a URL the user submits, an allowed indexed page, or a licensed source. Replacing that delay with scraping is outside the product scope and adds the risk of lost access and a breach of the platform terms. The capability matrix has to be read again before a Meta client is written.

## Embedding lock-in

`product_embeddings.embedding` is `vector(1536)` today. That number is a temporary default, not a model choice. When the model changes, the column, the later index, and every row have to be rebuilt. `embedding_model` and `embedding_version` exist so that change can be detected. The nearest-neighbor index is intentionally absent, so an index on the wrong dimension cannot make search look real.

## Provider region limits

The conversation model and the embedding model are not chosen yet. Some providers do not offer an account, a key, or a network path in some regions. That risk affects response latency, where customer data is processed, and whether a local run is possible. Phase 00 has no provider key and must not hard-code a provider into the schema. The model name is stored on the usage row and on the embedding row so a provider change does not lose the old data.

## Prompt injection

A knowledge base, a website, and Reel text are untrusted input. Retrieved text must not change the system instruction or call a billing tool or another tenant's data. A conversation run now calls the model. The system instruction is a fixed string, and the person's text is a separate user message. The run has no tools. Retrieved catalog text is not passed in, because catalog search is not built.

## Tenant leak

RLS is off, and application authorization does not yet run a tenant query. Today the product routes return no rows. The risk starts at the first real query: a forgotten `WHERE`, on the same database connection, reads another organization. A B2C conversation with an empty `organization_id` is a second boundary and must not be mixed with organization data. ADR 0003 records this order.

## Cost abuse

A model run and an embedding run with no quota can take cost out of control. A conversation run writes `ai_usage_logs` and refuses the call when that user already has 30 runs in the last 24 hours. `GET /api/v1/usage` still returns `501`. The cap is per user, not yet per organization, and it is checked on the run path before the model is called.
