import type { Locale } from "@/i18n/routing";

const homeCopy = {
  en: {
    title: ["Find what you want.", "Shop in a chat."],
    description:
      "Describe what you want to buy. Sellora helps you narrow the options and compare offers from shops.",
    intro: "Tell Sellora what you need and how much you want to spend. Compare options in English or Persian.",
    navigation: "Main navigation",
    menu: ["Catalog", "How it works", "Discounts", "Reviews", "Questions"],
    preview: "Shopping brief",
    ask: "I’m looking for a warm scarlet wool cape for winter.",
    answer: "Do you want a cape you can layer over a sweater?",
    brief: "Your shopping brief",
    criteria: ["Scarlet", "Wool", "Layered fit"],
    priceUnknown: "Price unavailable",
    storyProduct: {
      name: "Scarlet wool cape",
      alt: "A scarlet wool cape on a wooden stand",
      source: "Hunt Museum",
      image: "/assets/home/scarlet-wool-cape.webp",
    },
    closet: {
      label: "Live storefront",
      source: "Torob",
      loading: "Loading products…",
      unavailable: "The storefront is temporarily unavailable.",
      empty: "No products are available right now.",
      emptyPicks: "No winter picks are available right now.",
      retry: "Reload products",
      open: "View on Torob",
      from: "From",
      toman: "toman",
      noPhoto: "Photo unavailable",
      tabsLabel: "Catalog views",
      wallLabel: "Choose a product to preview",
      pause: "Pause featured products",
      resume: "Resume featured products",
      example: "Sample conversation",
      seeHow: "See how shopping works",
      tabs: [
        { id: "catalog", label: "All items" },
        { id: "picks", label: "Winter picks" },
        { id: "ask", label: "Ask Sellora" },
      ] as const,
    },
    story: {
      title: "From question to product card",
      steps: [
        {
          title: "Name the product",
          line: "Start with a product, a material, or where you will wear it. A sentence is enough.",
        },
        {
          title: "Narrow your search",
          line: "Sellora asks about fit, budget, or another detail that narrows the shortlist.",
        },
        {
          title: "Open a match",
          line: "The product card keeps its catalog source and shows when a price is missing.",
        },
      ],
    },
    shops: {
      title: "Sellora for shops",
      body: "Explore the shop plan for letting customers search your catalog in their own words.",
      link: "See the shop plan",
    },
    faq: {
      title: "Questions",
      link: "Send a message",
      items: [
        {
          q: "What can I do in Sellora today?",
          a: "Create an account and describe what you want to buy. Sellora helps you narrow the details in a conversation.",
        },
        {
          q: "Can I use Sellora in Persian?",
          a: "Yes. The conversation follows your language, and the site is available in English and Persian.",
        },
        {
          q: "Can I browse live shop catalogs today?",
          a: "The live storefront shows public products from Torob. Connecting a shop’s own catalog is still in development.",
        },
        {
          q: "Where can I see the plans?",
          a: "The pricing page lists the personal, shop, and company plans. Pilot pricing is confirmed with participants.",
          link: "See the plans",
        },
      ],
    },
    deals: {
      title: "Discounts",
      body: "Sellora reads public shop prices and shows an offer only when it sits under the middle price of the other shops.",
      loading: "Comparing prices across shops…",
      empty: "No offers are below the market price right now.",
      unavailable: "We couldn’t load the latest offers.",
      retry: "Check prices again",
      result: "offer",
      results: "offers",
      list: "Current discounts",
      navigation: "Browse discounts",
      previous: "Previous offer",
      next: "Next offer",
      pause: "Pause automatic offers",
      resume: "Resume automatic offers",
      offer: "Offer",
      market: "Market median",
      under: "under the market",
      shops: "shops",
      toman: "toman",
      open: "Open this offer",
    },
    close: {
      title: "Your next purchase starts with a question",
      line: "Tell Sellora what you are looking for.",
    },
    footerLede: "An AI shopping assistant for store catalogs, in English and Persian.",
    photoCredits:
      "Photo credits and licenses",
  },
  fa: {
    title: ["دنبال چه می‌گردید؟", "در گفت‌وگو خرید کنید."],
    description:
      "بگویید چه می‌خواهید بخرید. سلورا کمک می‌کند گزینه‌ها را محدود کنید و قیمت فروشگاه‌ها را مقایسه کنید.",
    intro: "کالا و بودجه‌تان را بگویید. سلورا به فارسی و انگلیسی کمک می‌کند گزینه‌های خرید را پیدا کنید.",
    navigation: "منوی اصلی",
    menu: ["کاتالوگ", "طرز کار", "تخفیف‌ها", "نظرها", "پرسش‌ها"],
    preview: "خلاصهٔ خرید",
    ask: "برای زمستان دنبال یک شنل پشمی قرمز گرم هستم.",
    answer: "می‌خواهید شنل روی پلیور هم راحت باشد؟",
    brief: "آنچه دنبالش هستید",
    criteria: ["قرمز", "پشمی", "جا برای پلیور"],
    priceUnknown: "قیمت درج نشده",
    storyProduct: {
      name: "شنل پشمی قرمز",
      alt: "شنل پشمی قرمز روی پایه چوبی",
      source: "موزه هانت",
      image: "/assets/home/scarlet-wool-cape.webp",
    },
    closet: {
      label: "ویترین زنده",
      source: "ترب",
      loading: "در حال دریافت کالاها…",
      unavailable: "بارگیری ویترین ممکن نشد.",
      empty: "در حال حاضر کالایی در ویترین موجود نیست.",
      emptyPicks: "در حال حاضر کالایی برای انتخاب زمستانی موجود نیست.",
      retry: "دریافت دوبارهٔ کالاها",
      open: "مشاهده در ترب",
      from: "از",
      toman: "تومان",
      noPhoto: "تصویر در دسترس نیست",
      tabsLabel: "نمای ویترین",
      wallLabel: "یک کالا را برای پیش‌نمایش انتخاب کنید",
      pause: "توقف نمایش خودکار کالاها",
      resume: "ادامهٔ نمایش خودکار کالاها",
      example: "نمونهٔ گفت‌وگو",
      seeHow: "روش خرید را ببینید",
      tabs: [
        { id: "catalog", label: "همهٔ کالاها" },
        { id: "picks", label: "انتخاب زمستانی" },
        { id: "ask", label: "از سلورا بپرسید" },
      ] as const,
    },
    story: {
      title: "از پرسش تا پیشنهاد خرید",
      steps: [
        {
          title: "کالا را نام ببرید",
          line: "با نام کالا، جنس یا موقعیتی که برایش می‌خرید شروع کنید. یک جمله کافی است.",
        },
        {
          title: "جست‌وجو را دقیق‌تر کنید",
          line: "سلورا دربارهٔ اندازه، بودجه یا جزئیات دیگری می‌پرسد تا گزینه‌ها را محدود کند.",
        },
        {
          title: "کارت پیشنهاد را باز کنید",
          line: "در کارت کالا می‌توانید منبع پیشنهاد و وضعیت قیمت را ببینید.",
        },
      ],
    },
    shops: {
      title: "سلورا برای فروشگاه‌ها",
      body: "طرح فروشگاهی را ببینید تا بدانید مشتری‌ها چطور می‌توانند کالاهای کاتالوگ شما را با زبان خودشان جست‌وجو کنند.",
      link: "طرح فروشگاهی را ببینید",
    },
    faq: {
      title: "پرسش‌ها",
      link: "پیام بفرستید",
      items: [
        {
          q: "الان در سلورا چه کاری می‌توانم انجام دهم؟",
          a: "حساب بسازید و توضیح دهید چه چیزی می‌خواهید بخرید. سلورا با چند پرسش کمک می‌کند گزینه‌های مناسب را پیدا کنید.",
        },
        {
          q: "می‌توانم به فارسی گفت‌وگو کنم؟",
          a: "بله. سلورا به زبان پیام شما پاسخ می‌دهد و سایت به فارسی و انگلیسی در دسترس است.",
        },
        {
          q: "الان می‌توانم کاتالوگ زنده فروشگاه‌ها را ببینم؟",
          a: "ویترین زنده، کالاهای عمومی ترب را نمایش می‌دهد. اتصال کاتالوگ اختصاصی فروشگاه‌ها هنوز در دست توسعه است.",
        },
        {
          q: "طرح‌ها را کجا ببینم؟",
          a: "طرح‌های شخصی، فروشگاهی و شرکتی در صفحهٔ قیمت‌ها آمده‌اند. هزینهٔ دورهٔ آزمایشی با شرکت‌کنندگان همان دوره مشخص می‌شود.",
          link: "طرح‌ها را ببینید",
        },
      ],
    },
    deals: {
      title: "تخفیف‌ها",
      body: "سلورا قیمت فروشگاه‌های عمومی را می‌خواند و فقط پیشنهادی را نشان می‌دهد که از قیمت میانهٔ بقیهٔ فروشگاه‌ها پایین‌تر باشد.",
      loading: "در حال مقایسهٔ قیمت فروشگاه‌ها…",
      empty: "در حال حاضر پیشنهادی پایین‌تر از قیمت بازار پیدا نشد.",
      unavailable: "بارگیری تازه‌ترین پیشنهادها ممکن نشد.",
      retry: "بررسی دوبارهٔ قیمت‌ها",
      result: "پیشنهاد",
      results: "پیشنهاد",
      list: "تخفیف‌های فعلی",
      navigation: "مرور تخفیف‌ها",
      previous: "پیشنهاد قبلی",
      next: "پیشنهاد بعدی",
      pause: "توقف اسلاید خودکار تخفیف‌ها",
      resume: "ادامهٔ اسلاید خودکار تخفیف‌ها",
      offer: "پیشنهاد",
      market: "میانهٔ بازار",
      under: "زیر قیمت بازار",
      shops: "فروشگاه",
      toman: "تومان",
      open: "مشاهدهٔ پیشنهاد",
    },
    close: {
      title: "خرید بعدی‌تان با یک سؤال شروع می‌شود",
      line: "به سلورا بگویید دنبال چه می‌گردید.",
    },
    footerLede: "دستیار خرید هوشمند برای کاتالوگ فروشگاه، به فارسی و انگلیسی.",
    photoCredits:
      "منبع و مجوز عکس‌ها",
  },
} satisfies Record<Locale, object>;

export function getHomeCopy(locale: Locale) {
  return homeCopy[locale];
}

export type HomeCopy = ReturnType<typeof getHomeCopy>;
