import type { Locale } from "@/i18n/routing";

const homeCopy = {
  en: {
    title: ["Your AI shopping", "assistant."],
    description: "Tell Sellora what you’re looking for. A conversation in English or Persian helps you work out what to buy.",
    watch: "See how it works",
    navigation: "Main navigation",
    menu: ["How it works", "For shops", "FAQ"],
    preview: "Conversation preview",
    ask: "I’m looking for a navy wool coat for winter.",
    answer: "Do you want a coat you can layer over a sweater?",
    followUp: "Yes, with a relaxed fit and room for a thick sweater.",
    brief: "Your shopping brief",
    criteria: ["Navy", "Wool", "Relaxed fit"],
    product: "Navy wool coat",
    productAlt: "A double-breasted navy wool coat",
    productSource: "Shop catalog",
    priceUnknown: "Price unavailable",
    story: {
      title: "From question to shortlist",
      steps: [
        { title: "Describe what you want", line: "Start with a product, a material, or where you’ll use it. A sentence is enough." },
        { title: "Narrow down the details", line: "Sellora asks a follow-up about fit, budget, or another detail that helps you decide." },
        { title: "See what a match looks like", line: "In the catalog preview, the product card keeps its source and shows when a price is missing." },
      ],
    },
    shops: {
      title: "A shopping assistant for your catalog",
      body: "Sellora is building a way for shoppers to ask about your products in their own words, with answers tied to the information you provide.",
      link: "See the shop plan",
      panel: "Shop sources",
      rows: [
        { title: "Product catalog", detail: "Product names, details, and prices" },
        { title: "Shop notes", detail: "Sizing, care, and delivery information" },
        { title: "Approved Reels", detail: "Product videos your shop can share" },
      ],
    },
    faq: {
      title: "Frequently asked questions",
      link: "Send a message",
      items: [
        { q: "What can I do in Sellora today?", a: "Create an account and describe what you want to buy. Sellora can help you narrow down the details in a conversation." },
        { q: "Can I use Sellora in Persian?", a: "Yes. The conversation follows your language, and the website is available in English and Persian." },
        { q: "Can I browse shop catalogs today?", a: "Catalog connections are in development. The walkthrough shows how a product card could display its source and price once a catalog is connected." },
        { q: "Where can I see the plans?", a: "The pricing page lists the personal, shop, and company plans. Pilot pricing is confirmed with participants.", link: "See the plans" },
      ],
    },
    close: { title: "Your next purchase starts with a question", line: "Tell Sellora what you’re looking for." },
    footerLede: "An AI shopping assistant in English and Persian.",
  },
  fa: {
    title: ["دستیار هوشمند", "خرید شما"],
    description: "به سلورا بگویید دنبال چه کالایی هستید. با یک گفت‌وگو به فارسی یا انگلیسی مشخص کنید چه چیزی برایتان مناسب است.",
    watch: "طرز کار را ببینید",
    navigation: "منوی اصلی",
    menu: ["طرز کار", "برای فروشگاه‌ها", "پرسش‌ها"],
    preview: "پیش‌نمایش گفت‌وگو",
    ask: "برای زمستان دنبال یک پالتوی پشمی سرمه‌ای هستم.",
    answer: "می‌خواهید پالتو روی پلیور هم راحت باشد؟",
    followUp: "بله، برش آزاد داشته باشد تا زیرش پلیور ضخیم بپوشم.",
    brief: "آنچه دنبالش هستید",
    criteria: ["سرمه‌ای", "پشمی", "برش آزاد"],
    product: "پالتوی پشمی سرمه‌ای",
    productAlt: "پالتوی پشمی سرمه‌ای با دو ردیف دکمه",
    productSource: "کاتالوگ فروشگاه",
    priceUnknown: "قیمت درج نشده",
    story: {
      title: "از سؤال تا انتخاب کالا",
      steps: [
        { title: "بگویید دنبال چه هستید", line: "با نام کالا، جنس یا موقعیتی که برایش خرید می‌کنید شروع کنید. یک جمله کافی است." },
        { title: "جزئیات خرید را مشخص کنید", line: "سلورا دربارهٔ اندازه، بودجه یا جزئیاتی می‌پرسد که به تصمیم‌گیری کمک می‌کند." },
        { title: "کارت پیشنهادی را ببینید", line: "در پیش‌نمایش کاتالوگ، کارت کالا منبع را نشان می‌دهد و مشخص می‌کند که قیمت درج شده یا نه." },
      ],
    },
    shops: {
      title: "دستیار خرید برای کاتالوگ فروشگاه شما",
      body: "سلورا در حال ساخت راهی است که مشتری‌ها سؤالشان را دربارهٔ کالاهای شما بپرسند و پاسخ را بر اساس اطلاعات فروشگاه بگیرند.",
      link: "طرح فروشگاهی را ببینید",
      panel: "منابع فروشگاه",
      rows: [
        { title: "کاتالوگ کالا", detail: "نام، مشخصات و قیمت کالاها" },
        { title: "یادداشت‌های فروشگاه", detail: "راهنمای اندازه، نگهداری و ارسال" },
        { title: "ریلزهای مجاز", detail: "ویدیوهای معرفی کالا که فروشگاه مجاز به اشتراک‌گذاری آن‌هاست" },
      ],
    },
    faq: {
      title: "پرسش‌های متداول",
      link: "پیام بفرستید",
      items: [
        { q: "الان در سلورا چه کاری می‌توانم انجام دهم؟", a: "حساب بسازید و توضیح دهید چه چیزی می‌خواهید بخرید. سلورا در گفت‌وگو کمک می‌کند جزئیات خریدتان را مشخص کنید." },
        { q: "می‌توانم به فارسی گفت‌وگو کنم؟", a: "بله. سلورا به زبان پیام شما پاسخ می‌دهد و رابط سایت هم به فارسی و انگلیسی در دسترس است." },
        { q: "الان می‌توانم کاتالوگ فروشگاه‌ها را ببینم؟", a: "اتصال به کاتالوگ‌ها در دست توسعه است. پیش‌نمایش نشان می‌دهد کارت کالا بعد از اتصال، منبع و وضعیت قیمت را چطور نمایش می‌دهد." },
        { q: "طرح‌ها را کجا ببینم؟", a: "طرح‌های شخصی، فروشگاهی و شرکتی در صفحهٔ قیمت‌ها آمده‌اند. هزینهٔ دورهٔ آزمایشی با شرکت‌کنندگان همان دوره مشخص می‌شود.", link: "طرح‌ها را ببینید" },
      ],
    },
    close: { title: "خرید بعدی‌تان با یک سؤال شروع می‌شود", line: "به سلورا بگویید دنبال چه می‌گردید." },
    footerLede: "دستیار خرید هوشمند به فارسی و انگلیسی.",
  },
} satisfies Record<Locale, object>;

export function getHomeCopy(locale: Locale) {
  return homeCopy[locale];
}

export type HomeCopy = ReturnType<typeof getHomeCopy>;
