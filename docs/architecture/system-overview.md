# نمای کلی سیستم

فاز ۰۰ اسکلت Sellora را به‌صورت یک Modular Monolith می‌سازد. یک ماژول Go به نام `github.com/sellora/api` هم API و هم worker را می‌سازد. مرز دامنه‌ها پوشه است، نه سرویس شبکه. در این فاز microservice، Kubernetes و Kafka وجود ندارد.

## نقشه ماژول

همه کد در `apps/api` است.

| بسته | مرز |
| --- | --- |
| `internal/auth` | نشست، ورود، و مرز HTTP احراز هویت |
| `internal/users` | نمایه و ترجیح کاربر |
| `internal/organizations` | مستأجر، عضویت، دعوت، نقش |
| `internal/conversations` | گفتگو، پیام، نقل‌قول، بازخورد، و اجرای مدل |
| `internal/catalog` | محصول، تنوع، تصویر، قیمت، embedding |
| `internal/discovery` | درخواست جستجوی محصول و نتیجه |
| `internal/instagram` | اتصال حساب حرفه‌ای و محتوای که کاربر یا کسب‌وکار خودش می‌دهد |
| `internal/agents` | تعریف ایجنت فروش B2B |
| `internal/knowledge` | پایگاه دانش و سند یا وب‌سایتی که کسب‌وکار اضافه می‌کند |
| `internal/recommendations` | پیشنهاد رتبه‌بندی‌شده؛ بدون امتیاز ساختگی |
| `internal/leads` | سرنخ فروش |
| `internal/billing` | طرح، اشتراک، مصرف، فاکتور |
| `internal/analytics` | رکورد مصرف مدل |
| `internal/admin` | حسابرسی عملگر |
| `internal/jobs` | نام صف‌های Asynq و نقشه خالی handler |
| `internal/platform` | config، slog، Chi، pgx، Redis، خطای JSON |

بسته `internal/agents` در فهرست اولیه پوشه‌ها نبود، اما مسیرهای `/api/v1/agents` به مرز دامنه جدا نیاز داشتند. منطق کسب‌وکار در هیچ‌کدام پیاده نشده است.

## جریان درخواست

1. فرایند `cmd/api` روی `HTTP_ADDR` گوش می‌دهد. پیش‌فرض `:8080` است.
2. Chi این میان‌افزارها را به ترتیب اعمال می‌کند: شناسه درخواست، IP واقعی، گزارش دسترسی با slog، recoverer، و CORS.
3. شناسه درخواست در context و هدر پاسخ `X-Request-Id` قرار می‌گیرد.
4. `GET /healthz` فقط زنده بودن فرایند را می‌گوید و به PostgreSQL یا Redis وصل نمی‌شود.
5. `GET /readyz` اگر `DATABASE_URL` خالی باشد `503` می‌دهد و می‌گوید پایگاه داده پیکربندی نشده است. اگر مقدار داشته باشد ping می‌کند. Redis فقط وقتی `REDIS_URL` مقدار داشته باشد ping می‌شود. خطای وابستگی در پاسخ، DSN را تکرار نمی‌کند.
6. `GET /api/v1/meta` نام `sellora-api`، نسخه `0.1.0` و فاز `00` را برمی‌گرداند.
7. مسیر محصول به service همان دامنه می‌رسد. service خطای تایپ‌شده `not_implemented` برمی‌گرداند و HTTP آن را به `501` با بدنه `{"error":{"code":"not_implemented","message":"..."}}` ترجمه می‌کند. پاسخ موفق ساختگی برای ورود، جستجو، یا مدل ساخته نمی‌شود.

سرور HTTP این timeoutها را دارد: خواندن ۱۰ ثانیه، هدر ۵ ثانیه، نوشتن ۳۰ ثانیه، idle برابر ۱۲۰ ثانیه. مسیر رویداد گفتگو در این فاز stream نیست. وقتی Server-Sent Events ساخته شود، آن مسیر به timeout جدا نیاز دارد.

## Worker

`cmd/worker` بدون `REDIS_URL` خارج می‌شود. با Redis، به Asynq وصل می‌شود، شش نام صف را ثبت می‌کند، و چون `jobs.Handlers` خالی است بیکار می‌ماند. job جعلی پردازش نمی‌شود.

نام صف‌ها: `website_ingestion`، `document_processing`، `embedding_generation`، `product_import`، `instagram_media_sync`، `reel_analysis`.

## داده

PostgreSQL 16 با pgvector منبع سیستم است. مهاجرت‌ها با Goose در `apps/api/migrations` هستند و داخل باینری `cmd/migrate` embed شده‌اند. `up` همه نسخه‌های معوق را اعمال می‌کند و `down` یک نسخه را برمی‌گرداند. sqlc فقط پیکربندی شده است و در این فاز generate نشده، چون بخش Down هر فایل Goose در همان فایل Up است.

## آنچه در فاز ۰۰ عمداً ساخته نشده

- صدور و اعتبارسنجی cookie نشست
- اعمال نقش و permission، با اینکه نقش‌های سیستمی seed شده‌اند
- Row Level Security
- هر تماس با مدل، embedding، یا جستجوی محصول
- تماس با Meta و OAuth اینستاگرام
- دریافت URL، از جمله وب‌سایت پایگاه دانش و Reel
- پرداخت، سهمیه، و نوشتن حسابرسی
- handler صف
- microservice، Kubernetes، و Kafka
