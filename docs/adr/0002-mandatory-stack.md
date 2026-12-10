# ADR 0002: Mandatory stack

- Status: accepted
- Date: 2026-12-10

## Context

Several people work on the API, the data, and the interface at the same time. If each part picks its own libraries, the phase 00 contract cannot be reviewed.

## Decision

The server stack is the following, and it is not swapped out:

| Layer | Choice |
| --- | --- |
| API | Go, REST, Chi |
| Data access | pgx, sqlc configuration |
| Migrations | Goose, SQL |
| Database | PostgreSQL 16 and pgvector |
| Queue | Redis and Asynq |
| Logging | slog, JSON |
| Contract | OpenAPI 3.1 |
| Local runtime | Docker Compose |
| CI | GitHub Actions |

Identifiers, SQL, code, code comments, and Markdown documentation are English. The product UI stays bilingual (`en` and `fa`).

This language rule replaces the earlier choice, made the same day, that Markdown would stay in Persian. The founder asked for English documentation.

sqlc is configured in `apps/api/queries/sqlc.yaml` and has not been generated. Reason: each Goose down section lives in the same file as its up section, and the `vector` type still needs a final override.

## Consequences

- A new dependency that bypasses this table is not accepted.
- OpenAPI is the source of the HTTP contract, and a `501` route is not presented as finished work.
- The database image is `pgvector/pgvector:pg16` so the `vector` extension is present locally.
