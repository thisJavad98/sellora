# Phase 00 security baseline

This phase lays the infrastructure out so the next path does not have to route around a fake success. The product controls are not built yet.

## Cookie

The future session cookie is named `sellora_session`. Planned attributes: `HttpOnly`, `SameSite=Lax`, and `Secure` when `APP_ENV` is not local development. The raw cookie value is not stored in the database. The `sessions.token_hash` column is for its hash.

When a database pool is configured, register and login set `sellora_session`. The raw value is not stored. `sessions.token_hash` stores its SHA-256. The cookie is `HttpOnly` and `SameSite=Lax`, and `Secure` when `APP_ENV` is not `development` or `test`. Without a database pool those routes still return `501`. The API does not accept an `Authorization` header.

## CORS

`CORS_ALLOWED_ORIGINS` is a comma-separated list. An explicit origin is echoed in the response, and `Access-Control-Allow-Credentials: true` is set only for that origin. If the value is `*`, the response sends `Access-Control-Allow-Origin: *` and does not send the credentials header. Combining `*` with credentials is forbidden. An empty list means a cross-origin browser is not allowed.

## SSRF

Phase 00 has no outbound HTTP client. The knowledge-base website route and the Reel import route accept no URL. The SSRF control is therefore not a subject of this phase, and it must not be assumed to exist.

When `website_ingestion` or Reel intake is built, it has to have all of these: an allowlist of hosts, rejection of link-local and metadata addresses, rejection of a redirect into an internal network, and a timeout. Until that day the related job has no handler.

## Secrets

Passwords and keys are not committed. `.env.example` holds only local defaults, including the password `sellora` for PostgreSQL on a development machine. `.env` is already in `.gitignore`. The process start log reports whether `DATABASE_URL` and `REDIS_URL` are set and does not write the connection string itself. The `503` readiness body does not repeat the DSN either.

`sslmode=disable` in Compose is only for the Docker internal network. A real deployment needs TLS.

## What is not done

- Authentication and authorization, including enforcement of the seeded roles
- Row Level Security
- Rate limits and a model-cost quota
- Encryption of an Instagram token column, because no token is stored
- Secret management outside environment variables
- Protection against prompt injection
- A penetration test
- Safe URL intake and the SSRF control
