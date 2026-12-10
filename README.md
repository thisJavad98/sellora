# Sellora

An AI product for selling and product discovery. Two experiences share one system:

- **Sellora AI Assistant** for buyers (B2C): a shopping conversation, product discovery, comparison, and a source for every result.
- **Sellora Business** for businesses (B2B): a sales agent, catalog, knowledge base, conversations, and leads.

## Mandatory stack

- Frontend: Next.js, App Router, TypeScript
- Backend: Go, REST, Server-Sent Events
- Database: PostgreSQL and pgvector
- Queue: Redis and Asynq
- Architecture: modular monolith, multi-tenant, API-first

The brand color is a proposal until the founder approves it.

## Layout

```
apps/web          user interface
apps/api          Go API and worker
docs/             architecture, API, product, security, ADRs
infrastructure/   local Compose notes
```

`packages/` is reserved for shared contracts and components. It is not created in phase 00.

Identifiers, SQL, code, code comments, and these documents are English. The product UI is bilingual (`en` and `fa`).

## Design skill

The public site is built with the installed skill `design-taste-frontend`:

`.agents/skills/design-taste-frontend`

## Status

Phase 00 is the skeleton, and that skeleton is in place. It is not a working product.

What exists:

- Local Compose: PostgreSQL 16 with pgvector, Redis, migrate, API, and worker
- Goose migrations for identity, organizations, conversations, catalog, and audit
- OpenAPI 3.1 contract; every product route is registered and returns `501`
- `GET /healthz`, `GET /readyz`, and `GET /api/v1/meta`
- Domain packages with unimplemented services and an idle Asynq worker
- Marketing pages and product shells in English and Persian, not wired to the API

What phase 00 deliberately does not do: sessions, authorization, Row Level Security, model calls, embeddings, search, Meta or Instagram calls, URL ingestion, payments, quotas, audit writes, and queue handlers. The repository does not number the phases after 00. The order those pieces have to land in is described in `docs/architecture/system-overview.md` and `docs/architecture/risks.md`.

## Run locally

Web: see `apps/web/README.md`. API and data: see `infrastructure/README.md`.
