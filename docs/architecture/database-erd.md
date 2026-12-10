# مدل داده فاز ۰۰

این نمودار فقط جدول‌هایی است که مهاجرت Goose واقعاً می‌سازد. Row Level Security روی هیچ جدولی فعال نیست. جمله SQL در مهاجرت‌ها همین را ثبت کرده است: `Row Level Security is the next step and is not enabled.`

کلید اصلی UUID است و زمان‌ها `timestamptz` هستند. پول به‌صورت `bigint` در واحد جزئی به‌علاوه `char(3)` ذخیره می‌شود، نه نوع `money`. `jsonb` فقط برای فراداده انعطاف‌پذیر است.

بعد embedding در `product_embeddings` موقتاً `vector(1536)` است. این عدد باید با انتخاب مدل embedding عوض شود. ستون‌های `embedding_model` و `embedding_version` سازنده بردار را نگه می‌دارند. ایندکس تقریبی نزدیک‌ترین همسایه ساخته نشده است.

## جدول‌های مهاجرت‌شده

```mermaid
erDiagram
    users ||--|| user_profiles : has
    users ||--o| user_preferences : has
    users ||--o{ auth_identities : has
    users ||--o{ sessions : has
    organizations ||--o{ organization_members : has
    users ||--o{ organization_members : joins
    roles ||--o{ organization_members : assigns
    organizations ||--o{ organization_invitations : invites
    roles ||--o{ organization_invitations : offers
    users ||--o{ organization_invitations : sent
    roles ||--o{ role_permissions : grants
    permissions ||--o{ role_permissions : included
    organizations |o--o{ roles : customizes
    users ||--o{ conversations : owns
    organizations |o--o{ conversations : scopes
    conversations ||--o{ messages : contains
    users ||--o{ messages : actor
    organizations |o--o{ messages : scopes
    messages ||--o{ message_attachments : attaches
    messages ||--o{ message_citations : cites
    messages ||--o{ message_feedback : receives
    users ||--o{ message_feedback : writes
    organizations |o--o{ products : owns
    products ||--o{ product_variants : has
    products ||--o{ product_images : has
    products ||--o{ product_offers : prices
    product_variants |o--o{ product_offers : prices
    products ||--o{ product_embeddings : embeds
    organizations |o--o{ audit_logs : records
    users |o--o{ audit_logs : acts
    organizations |o--o{ ai_usage_logs : consumes
    users |o--o{ ai_usage_logs : consumes
    organizations |o--o{ background_job_records : tracks
```

### هویت

`users`، `user_profiles`، `user_preferences`، `auth_identities`، `sessions`.

ایمیل با `citext` یکتا است. تصویر `pgvector/pgvector:pg16` افزونه contrib را دارد؛ اگر تصویر بعدی `citext` نداشته باشد، این ستون باید قبل از مهاجرت عوض شود. `password_hash` فقط هش است و فاز ۰۰ هیچ رمزی نمی‌نویسد. `sessions.token_hash` هش cookie است و مقدار خام نشست ذخیره نمی‌شود.

### سازمان

`organizations`، `roles`، `permissions`، `role_permissions`، `organization_members`، `organization_invitations`.

نقش سیستمی `organization_id` خالی دارد. شناسه‌های پایدار:

| نقش | UUID |
| --- | --- |
| `owner` | `10000000-0000-4000-8000-000000000001` |
| `admin` | `10000000-0000-4000-8000-000000000002` |
| `member` | `10000000-0000-4000-8000-000000000003` |
| `viewer` | `10000000-0000-4000-8000-000000000004` |

`owner` همه permissionها را دارد. `admin` همه را به‌جز `billing.manage` دارد. `member` خواندن سازمان و کار روی کاتالوگ و گفتگو را دارد. `viewer` فقط خواندن سازمان، کاتالوگ، گفتگو و صورتحساب را دارد. API این مجوزها را هنوز اعمال نمی‌کند.

### گفتگو

`conversations`، `messages`، `message_attachments`، `message_citations`، `message_feedback`.

`user_id` روی گفتگو و پیام اجباری است. `organization_id` برای خرید شخصی B2C خالی است و برای B2B پر می‌شود. پیام `assistant` و `tool` همان کاربر مالک گفتگو را نگه می‌دارد، نه یک هویت مدل. هیچ triggerای `organization_id` پیام را با گفتگو هم‌تراز نمی‌کند؛ این کار بعداً در مجوز برنامه است.

### کاتالوگ

`products`، `product_variants`، `product_images`، `product_offers`، `product_embeddings`.

`products.organization_id` خالی برای رکورد پلتفرمی است که بعداً با مجوز صریح ساخته شود. جای محتوای scrapeشده نیست. قیمت در `product_offers.price_minor` و `currency` است.

### حسابرسی و کار پس‌زمینه

`audit_logs`، `ai_usage_logs`، `background_job_records`.

فاز ۰۰ در این جدول‌ها چیزی نمی‌نویسد. هزینه مدل در `ai_usage_logs.cost_minor` است.

## جدول‌های برنامه‌ریزی‌شده که هنوز مهاجرت نشده‌اند

این نام‌ها طرح بعدی هستند و در پایگاه داده وجود ندارند:

- ایجنت: `agents`، `agent_versions`
- دانش: `knowledge_bases`، `knowledge_documents`، `knowledge_websites`، `knowledge_chunks`
- جستجو: `searches`، `search_results`، `search_feedback`
- اینستاگرام: `instagram_connections`، `instagram_reels`، `reel_analyses`
- سرنخ: `leads`
- صورتحساب: `plans`، `subscriptions`، `invoices`، `usage_counters`
- ذخیره محصول توسط خریدار: `product_saves`
- پیشنهاد: `recommendations`

تا وقتی این جدول‌ها مهاجرت نشوند، مسیر HTTP متناظرشان `501` است و داده‌ای برنمی‌گرداند.
