# قرارداد HTTP

قرارداد کامل در `apps/api/api/openapi.yaml` است و نسخه OpenAPI آن `3.1.0` است. پایه مسیر محصول `/api/v1` است. `GET /healthz` و `GET /readyz` بیرون این پایه هستند، چون probe زیرساخت‌اند.

## پاسخ سالم

`GET /healthz` و `GET /readyz` در حالت آماده این بدنه را می‌دهند:

```json
{"status":"ok"}
```

`GET /api/v1/meta` این بدنه را می‌دهد:

```json
{"name":"sellora-api","version":"0.1.0","phase":"00"}
```

## شکل خطا

همه خطاها، از جمله مسیر پیاده‌نشده، این شکل را دارند:

```json
{"error":{"code":"not_implemented","message":"..."}}
```

| کد | HTTP | معنی |
| --- | --- | --- |
| `not_implemented` | 501 | مسیر ثبت شده و عملیات انجام نمی‌شود |
| `not_ready` | 503 | پایگاه داده پیکربندی نشده یا وابستگی پاسخ نداده |
| `not_found` | 404 | مسیر ثبت نشده |
| `method_not_allowed` | 405 | مسیر هست و فعل HTTP نیست |
| `internal_error` | 500 | خطای پیش‌بینی‌نشده، از جمله panic |

اگر serviceی که باید `501` بدهد خطای `nil` برگرداند، HTTP به‌جای موفقیت، `internal_error` می‌نویسد.

## مسیرهایی که 501 برمی‌گردانند

هیچ‌کدام داده محصول، نشست، یا نتیجه مدل برنمی‌گردانند.

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/logout`
- `POST /api/v1/auth/refresh`
- `GET /api/v1/auth/me`
- `POST /api/v1/organizations`
- `GET /api/v1/organizations`
- `GET /api/v1/organizations/{id}`
- `PATCH /api/v1/organizations/{id}`
- `POST /api/v1/organizations/{id}/invitations`
- `POST /api/v1/conversations`
- `GET /api/v1/conversations`
- `GET /api/v1/conversations/{id}`
- `DELETE /api/v1/conversations/{id}`
- `GET /api/v1/conversations/{id}/messages`
- `POST /api/v1/conversations/{id}/messages`
- `POST /api/v1/conversations/{id}/runs`
- `GET /api/v1/conversations/{id}/runs/{runId}/events`
- `POST /api/v1/conversations/{id}/runs/{runId}/cancel`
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

`POST /api/v1/products/import` و `POST /api/v1/products/compare` مسیر ثابت‌اند و نباید با `products/{id}` یکی شوند.

## امنیت در قرارداد

طرح `cookieSession` یک cookie به نام `sellora_session` را توصیف می‌کند. فاز ۰۰ این cookie را نمی‌سازد، نمی‌خواند، و لازم نمی‌داند. OpenAPI روی مسیرها `security` اجباری نگذاشته است تا قرارداد وانمود نکند احراز هویت فعال است.
