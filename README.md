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

The primary color is orange. Persian pages use Vazirmatn. English pages use Geist.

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

Accounts and the shopping conversation are wired. Register and sign-in set the `sellora_session` cookie. A chat run calls the xAI model `grok-4.7` when `XAI_API_KEY` is set, after a daily cap of 30 runs, and it does not invent a price or a source link. Catalog search, Instagram, payments, Row Level Security, and queue handlers are still unwired. The order those pieces have to land in is described in `docs/architecture/system-overview.md` and `docs/architecture/risks.md`.

## Run locally

Web: see `apps/web/README.md`. API and data: see `infrastructure/README.md`.
