# زیرساخت محلی

فاز ۰۰ با Docker Compose در ریشه مخزن بالا می‌آید. سرویس جداگانه‌ای بیرون از همین ترکیب وجود ندارد.

| سرویس | تصویر | نقش |
| --- | --- | --- |
| `postgres` | `pgvector/pgvector:pg16` | پایگاه `sellora`، کاربر `sellora`، پورت `5432` |
| `redis` | `redis:7-alpine` | صف Asynq، پورت `6379` |
| `migrate` | image ساخته‌شده از `apps/api/Dockerfile` | `migrate up` و سپس خروج |
| `api` | همان image | فرایند HTTP روی پورت `8080` |
| `worker` | همان image با entrypoint جدا | اتصال به Redis و انتظار، بدون handler |

رمز PostgreSQL از `POSTGRES_PASSWORD` می‌آید و پیش‌فرض محلی آن `sellora` است. این پیش‌فرض راز تولید نیست. `DATABASE_URL` داخل Compose از `sslmode=disable` استفاده می‌کند چون اتصال فقط روی شبکه Compose است.

Dockerfile چندمرحله‌ای است و باینری نهایی با کاربر `nonroot` در تصویر distroless اجرا می‌شود. مهاجرت‌ها داخل باینری `migrate` هستند.

Row Level Security در این پایگاه فعال نیست. جزئیات در `docs/adr/0003-tenant-isolation.md` است.

اگر Docker روی ماشین نباشد، `docker compose config` و اجرای مهاجرت قابل ادعا نیست. API همچنان با Go روی میزبان ساخته و تست می‌شود، و بدون `DATABASE_URL` مسیر `/readyz` را آماده اعلام نمی‌کند.
