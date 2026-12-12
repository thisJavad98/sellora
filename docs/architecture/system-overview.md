# System overview

Phase 00 builds the Sellora skeleton as a modular monolith. One Go module, `github.com/sellora/api`, builds both the API and the worker. Domain boundaries are folders, not network services. This phase has no microservices, Kubernetes, or Kafka.

## Module map

All of the code is in `apps/api`.

| Package | Boundary |
| --- | --- |
| `internal/auth` | Sessions, login, and the HTTP authentication boundary |
| `internal/users` | User profile and preferences |
| `internal/organizations` | Tenant, membership, invitations, roles |
| `internal/conversations` | Conversations, messages, citations, feedback, and model runs |
| `internal/catalog` | Products, variants, images, prices, embeddings |
| `internal/discovery` | Product search requests and results |
| `internal/deals` | Public shop prices, compared with the market median |
| `internal/instagram` | A connected professional account, and content the user or the business supplies |
| `internal/agents` | B2B sales-agent definitions |
| `internal/knowledge` | Knowledge bases, and documents or websites a business adds |
| `internal/recommendations` | Ranked suggestions, with no fabricated scores |
| `internal/leads` | Sales leads |
| `internal/billing` | Plans, subscriptions, usage, invoices |
| `internal/analytics` | Model-usage records |
| `internal/admin` | Operator audit |
| `internal/jobs` | Asynq queue names and an empty handler map |
| `internal/platform` | Config, slog, Chi, pgx, Redis, JSON errors |

`internal/agents` was not in the first folder list, but the `/api/v1/agents` routes needed their own domain boundary. `internal/deals` is the package that reads public prices. The other product packages still return not implemented, except auth and conversations when a database pool exists.

## Request flow

1. The `cmd/api` process listens on `HTTP_ADDR`. The default is `:8080`.
2. Chi applies these middlewares in order: request ID, real IP, access log with slog, recoverer, and CORS.
3. The request ID is stored on the context and on the `X-Request-Id` response header.
4. `GET /healthz` reports only that the process is alive. It does not connect to PostgreSQL or Redis.
5. `GET /readyz` returns `503` when `DATABASE_URL` is empty and says the database is not configured. When the value is set, it pings. Redis is pinged only when `REDIS_URL` is set. A dependency error in the response does not repeat the DSN.
6. `GET /api/v1/meta` returns the name `sellora-api`, version `0.1.0`, and phase `00`.
7. Account and conversation routes run when a database pool is configured. `GET /api/v1/deals` runs without a database. Other product routes still return the typed error `not_implemented`, and HTTP translates it to `501`. A conversation run calls the model only after the daily quota check. It does not invent a price or a source link. Search does not return a fake result. A discount is returned only from prices the public listing published.

The HTTP server uses these timeouts: read 10 seconds, header 5 seconds, write 30 seconds, idle 120 seconds. The conversation event route is not a stream in this phase. When Server-Sent Events are built, that route needs its own timeout.

## Worker

`cmd/worker` exits when `REDIS_URL` is missing. With Redis, it connects to Asynq, registers six queue names, and stays idle because `jobs.Handlers` is empty. No fake job is processed.

Queue names: `website_ingestion`, `document_processing`, `embedding_generation`, `product_import`, `instagram_media_sync`, `reel_analysis`.

## Data

PostgreSQL 16 with pgvector is the system of record. Migrations use Goose in `apps/api/migrations` and are embedded in the `cmd/migrate` binary. `up` applies every pending version and `down` rolls back one version. sqlc is configured only and is not generated in this phase, because the down section of each Goose file lives in the same file as the up section.

## What is still not built

- Enforcing organization roles and permissions, even though the system roles are seeded
- Row Level Security
- An embedding API, or product search
- Calls to Meta, and Instagram OAuth
- Accepting a URL, including a knowledge-base website and a Reel
- Payments, quotas, and audit writes
- Queue handlers
- Microservices, Kubernetes, and Kafka

## What has to land after phase 00

The repository does not number these. The order is the one the current boundaries already imply. A later phase does not start by returning tenant rows, calling a model, or fetching a URL.

1. **Identity and tenancy.** Register, login, logout, refresh, and current user. The `sellora_session` cookie. Password hashes. Organizations, members, and invitations. Enforce the seeded roles in application queries. Every tenant read filters on `organization_id` or the owning `user_id`. RLS stays off until the remaining tables exist and policies are tested. See ADR 0003.
2. **Catalog.** Product create and update, variants, images, offers, and import. Generate sqlc once the Goose files and the `vector` override allow it. Buyer saves.
3. **Conversations and the model.** Persist conversations and messages. Choose a provider without hard-coding it into the schema. Stream a run with Server-Sent Events and a separate timeout. Citations. Write `ai_usage_logs`, and reject a run that is over the organization quota on the same path as the model call, before the first real call. Retrieved text stays out of the system instruction. Tools need an explicit allow.
4. **Knowledge and embeddings.** Knowledge bases, documents, websites, and chunks. Website ingestion only with an allowlist, rejection of link-local and metadata addresses, rejection of redirects into an internal network, and a timeout. Pick the embedding model, then change `vector(1536)` if the dimension changes, then add the nearest-neighbor index. Handlers for `document_processing` and `embedding_generation`.
5. **Discovery.** Search, results, and feedback. Comparison. Recommendations with no fabricated scores.
6. **Sales agent and leads.** Agent definitions and versions, test, and publish. Leads.
7. **Instagram, inside the matrix.** Only content a business volunteers, a connected professional account through the official API after App Review, and a URL the user or the business submits. Re-read the public Meta docs before writing a client. No scraping, no global Reel search, and no Hashtag Search used as a product catalog. Encrypt stored tokens. See `instagram-capability-matrix.md`.
8. **Billing, admin, and audit.** Plans, subscriptions, invoices, and usage counters. Prices only after the founder approves them. Audit writes. Admin data. Rate limits.
9. **Wire the product UI.** Connect the shells to the API. A live conversation stream. Real discover, saved items, and settings. The contact form. The business page does not ship a working widget embed in phase 00.
