# ماتریس قابلیت اینستاگرام

تاریخ بررسی مستند عمومی Meta: 2026-12-10.

این ماتریس بر اساس مستند عمومی Instagram Platform در همان تاریخ است و باید پیش از هر پیاده‌سازی دوباره خوانده شود. Meta این API را عوض می‌کند. فاز ۰۰ هیچ تماسی با Meta نمی‌زند و مسیرهای HTTP اینستاگرام `501` هستند.

منبع‌هایی که در این تاریخ دیده شدند:

- [Instagram Platform overview](https://developers.facebook.com/documentation/instagram-platform/overview)
- [Instagram Public Content Access](https://developers.facebook.com/docs/features-reference/instagram-public-content-access/)
- [IG Hashtag Search](https://developers.facebook.com/docs/instagram-platform/instagram-graph-api/reference/ig-hashtag-search/)
- [IG Hashtag Recent Media](https://developers.facebook.com/documentation/instagram-platform/instagram-graph-api/reference/ig-hashtag/recent-media)
- [IG Hashtag Top Media](https://developers.facebook.com/documentation/instagram-platform/instagram-graph-api/reference/ig-hashtag/top-media)

مسیر OAuth و نام endpoint تبادل توکن در این بررسی تأیید نشد و اینجا ساخته نشده است.

جستجوی نامحدود Reel و جستجوی کاتالوگ سراسری API آزاد نیستند. Hashtag Search رسمی هم API نامحدود کشف محصول نیست.

## وضعیت‌ها

`supported` یعنی جهت محصول مجاز است. `limited` یعنی فقط داخل قید نوشته‌شده مجاز است. `unsupported` یعنی Sellora آن را نمی‌سازد. هیچ ردیف، حتی `supported`، در فاز ۰۰ پیاده نشده است.

| قابلیت | وضعیت | قید |
| --- | --- | --- |
| محتوای که کسب‌وکار داوطلبانه به Sellora می‌دهد | supported | جهت مجاز. آپلود و نگهداری ساخته نشده است. |
| API رسمی Meta برای حساب حرفه‌ای متصل، با permission تأییدشده | limited | فقط داده همان حساب، بعد از App Review جایی که Advanced Access لازم است. سه چیدمان در مستند overview هست: Instagram API with Unified Login، Instagram API with Instagram Login، و Instagram API with Facebook Login. Standard Access برای حساب‌هایی است که نقش روی خود app دارند. حساب مشتری بیرون از آن نقش به Advanced Access، App Review، و در صورت نیاز Business Verification احتیاج دارد. |
| رسانه متعلق به همان حساب متصل از API رسمی | limited | overview انتشار محتوا، دیدگاه، و پیام را برای حساب حرفه‌ای توصیف می‌کند. Sellora آن را صدا نمی‌زند. permission دقیق هر endpoint باید دوباره از مرجع همان روز خوانده شود. |
| URL ریل که کاربر یا کسب‌وکار خودش ارسال می‌کند | limited | فقط همان URL ارسال‌شده. این مجوز crawl اینستاگرام یا تبدیل لینک به جستجوی کاتالوگ نیست. دریافت URL ساخته نشده است. |
| صفحه عمومی که موتور جستجو ایندکس کرده | limited | API متا نیست. مجوز، انتساب، و شرایط منبع جدا لازم است. ساخته نشده است. |
| منبع داده‌ای که قرارداد مجوز دارد | limited | بدون قرارداد مجاز نیست. ساخته نشده است. |
| Product tagging طبق جدول overview | limited | همان جدول، برای Unified Login و Facebook Login آن را supported و برای Instagram Login آن را not supported نوشته است. برای کشف محصول Sellora کافی نیست و پیاده نمی‌شود تا مستند دوباره تأیید شود. |
| Hashtag Search به‌عنوان جستجوی نامحدود Reel یا محصول | unsupported | API نامحدود نیست. |
| استفاده از Hashtag Search رسمی برای کشف خرید عمومی | unsupported | خارج از allowed usage مستندشده است. جزئیات زیر را ببینید. |
| جستجوی کاتالوگ سراسری Reel | unsupported | چنین API آزادی در این بررسی به‌عنوان قابلیت کشف محصول تأیید نشد و در محدوده Sellora نیست. |
| scraping، دور زدن login، دور زدن CAPTCHA، دور زدن کنترل anti-bot | unsupported | خارج از محدوده محصول است. |

## Hashtag Search چه هست و چه نیست

مستند ۲۰۲۶-۱۲-۱۰ این قیدها را دارد:

- روی Unified Login و Facebook Login در جدول overview با برچسب Supported آمده و روی Instagram Login با برچسب Not supported.
- feature لازم `Instagram Public Content Access` است و پیش از داده زنده به App Review نیاز دارد. در صفحه feature، Business Verification و امکان قرارداد اضافه هم ذکر شده است.
- permission ذکرشده برای این مسیرها `instagram_basic` است. اگر نقش Page از راه Business Manager داده شده باشد، یکی از `ads_management`، `business_management`، یا `pages_read_engagement` هم لازم است.
- allowed usage نوشتاری Meta برای این feature محدود به کمپین هشتگ خود کسب‌وکار، احساسات عمومی حول برند، شناسایی شرکت‌کننده مسابقه، پشتیبانی مشتری، شناخت مخاطب، و تحلیل تجمیعی است. کشف کالای فروشگاه‌های دیگر داخل این فهرست نیست.
- `GET /ig_hashtag_search` شناسه یک هشتگ را می‌دهد. سقف مستند: ۳۰ هشتگ یکتا در ۷ روز. هشتگ حساس خطای عمومی می‌دهد.
- `GET /<IG_HASHTAG_ID>/recent_media` عکس و ویدیوی عمومی را برمی‌گرداند، فقط حدود ۲۴ ساعت اخیر، بدون تبلیغ، حداکثر ۵۰ مورد در صفحه، و بدون فیلد `username`.
- `GET /<IG_HASHTAG_ID>/top_media` رسانه محبوب همان هشتگ است. صفحه همان تاریخ می‌گوید از ۱۶ فوریه ۲۰۲۷ سقف ۲۰۰ نتیجه دارد و Reel را کنار عکس و carousel می‌آورد. این تغییر، جستجوی آزاد Reel نمی‌سازد.
- هشدار `media_url` می‌گوید برای بعضی ویدیوها و Reelهایی که صاحبشان دانلود را بسته، این فیلد حذف می‌شود. وجود این هشدار به معنی API جستجوی Reel برای Sellora نیست.

نتیجه برای محصول: Hashtag Search را به‌عنوان موتور کشف کالا یا جستجوی سراسری Reel ثبت نمی‌کنیم. اگر روزی یک کسب‌وکار متصل بخواهد هشتگ کمپین خودش را ببیند، آن درخواست جداگانه است و باز هم به App Review، allowed usage، و بازخوانی مستند وابسته است.

## وابستگی App Review

هر قابلیت رسمی که به حساب حرفه‌ای مشتری خدمت بدهد به App Review برای Advanced Access وابسته است. تأخیر یا رد Meta قابلیت را از `limited` به قابل‌استفاده تبدیل نمی‌کند. تا آن تأیید، پیاده‌سازی نباید با scrape جایگزین شود.
