# HTTP contract

The full contract is in `apps/api/api/openapi.yaml` and its OpenAPI version is `3.1.0`. The product path base is `/api/v1`. `GET /healthz` and `GET /readyz` sit outside that base, because they are infrastructure probes.

When the process has a database pool, account routes and conversation routes do their work. Register and login set `sellora_session`. `POST /api/v1/conversations/{id}/runs` calls the model after a quota check. Without a database pool those same routes still return `501`. The routes listed later in this document as `501` stay unwired either way.

`GET /api/v1/deals` does not use the database. It reads public shop listings, compares each cheapest price with the market median, and returns up to twelve verified offers in descending discount order. Prices are integer IRR minor units (1 toman = 10 rials). A failed read returns `503` with code `source_unavailable` if there is no recent result. An empty `deals` array means the check ran and nothing passed the comparison.

`GET /api/v1/showcase` returns up to eight public products from Torob. Each listing includes its name, image, product link, listed price in toman, and whether it belongs to the winter selection. A successful response is reused for ten minutes. If Torob fails, the API can serve a result that is less than thirty minutes old. With no recent result, it returns `503` with code `source_unavailable`.

## Healthy responses

`GET /healthz` and `GET /readyz`, when ready, return this body:

```json
{"status":"ok"}
```

`GET /api/v1/meta` returns this body:

```json
{"name":"sellora-api","version":"0.1.0","phase":"00"}
```

## Error shape

Every error, including an unimplemented route, has this shape:

```json
{"error":{"code":"not_implemented","message":"..."}}
```

| Code | HTTP | Meaning |
| --- | --- | --- |
| `not_implemented` | 501 | The route is registered and the operation is not performed |
| `not_ready` | 503 | The database is not configured, or a dependency did not answer |
| `source_unavailable` | 503 | The public product or price source did not answer |
| `not_found` | 404 | The route is not registered |
| `method_not_allowed` | 405 | The route exists and the HTTP method does not |
| `internal_error` | 500 | An unexpected error, including a panic |

If a service that should return `501` returns a `nil` error, HTTP writes `internal_error` instead of a success.

## Routes that return 501

None of these return product data, a session, or a model result.

- `POST /api/v1/organizations`
- `GET /api/v1/organizations`
- `GET /api/v1/organizations/{id}`
- `PATCH /api/v1/organizations/{id}`
- `POST /api/v1/organizations/{id}/invitations`
- `POST /api/v1/search`
- `GET /api/v1/search/{id}`
- `GET /api/v1/search/{id}/results`
- `POST /api/v1/search/{id}/feedback`
- `GET /api/v1/products`
- `POST /api/v1/products`
- `GET /api/v1/products/{id}`
- `PATCH /api/v1/products/{id}`
- `POST /api/v1/products/import`
- `POST /api/v1/products/compare`
- `POST /api/v1/products/{id}/save`
- `DELETE /api/v1/products/{id}/save`
- `GET /api/v1/integrations/instagram/status`
- `POST /api/v1/integrations/instagram/connect`
- `GET /api/v1/integrations/instagram/callback`
- `DELETE /api/v1/integrations/instagram`
- `POST /api/v1/instagram/reels/import`
- `GET /api/v1/instagram/reels/{id}`
- `POST /api/v1/instagram/search`
- `POST /api/v1/agents`
- `GET /api/v1/agents`
- `GET /api/v1/agents/{id}`
- `PATCH /api/v1/agents/{id}`
- `POST /api/v1/agents/{id}/test`
- `POST /api/v1/agents/{id}/publish`
- `POST /api/v1/knowledge-bases`
- `GET /api/v1/knowledge-bases`
- `POST /api/v1/knowledge-bases/{id}/documents`
- `POST /api/v1/knowledge-bases/{id}/websites`
- `GET /api/v1/knowledge-bases/{id}/documents`
- `GET /api/v1/plans`
- `GET /api/v1/subscriptions/current`
- `POST /api/v1/subscriptions`
- `GET /api/v1/usage`
- `GET /api/v1/invoices`

`POST /api/v1/products/import` and `POST /api/v1/products/compare` are fixed paths and must not be collapsed into `products/{id}`.

## Security in the contract

The `cookieSession` scheme describes a cookie named `sellora_session`. Phase 00 does not create that cookie, does not read it, and does not require it. OpenAPI does not put a required `security` entry on the routes, so the contract does not pretend authentication is active.
