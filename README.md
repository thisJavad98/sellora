# Sellora

پلتفرم فروش و کشف محصول با هوش مصنوعی. دو تجربه روی یک زیرساخت مشترک:

- **Sellora AI Assistant** برای خریدار (B2C): گفتگوی خرید، کشف محصول، مقایسه، و منبع اصلی هر نتیجه.
- **Sellora Business** برای کسب‌وکار (B2B): ایجنت فروش، کاتالوگ، پایگاه دانش، گفتگو و سرنخ.

## پشته اجباری

- Frontend: Next.js، App Router، TypeScript
- Backend: Go، REST، Server-Sent Events
- Database: PostgreSQL و pgvector
- صف: Redis و Asynq
- معماری: Modular Monolith، چندمستأجری، API-first

رنگ برند تا تأیید بنیان‌گذار فقط پیشنهاد است.

## ساختار

```
apps/web     رابط کاربری
apps/api     API و worker به زبان Go
packages/    قراردادها و کامپوننت مشترک
docs/        معماری، API، محصول، امنیت، ADR
infrastructure/
```

مستندات محصول به فارسی است. شناسه‌ها، قرارداد API، اسکیمای پایگاه داده و کامنت کد به انگلیسی هستند.

## مهارت طراحی

سایت عمومی با skill نصب‌شده `design-taste-frontend` ساخته می‌شود:

`.agents/skills/design-taste-frontend`

## وضعیت

فاز ۰۰ در حال ساخت است: محیط محلی، اسکیمای اولیه، قرارداد API، و صفحه اصلی محصول.
