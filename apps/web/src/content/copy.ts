import { isLocale, type Locale } from "@/i18n/routing";

export type SiteCopy = {
  locale: Locale;
  dir: "ltr" | "rtl";
  skip: string;
  menu: string;
  signIn: string;
  primary: string;
  secondary: string;
  brand: string;
  metaTitle: string;
  metaDescription: string;
  nav: { product: string; sources: string; shops: string; questions: string };
  menuGroups: { label: string; items: { href: string; title: string; line: string }[] }[];
  hero: { title: string; lead: string; windowLabel: string; ask: string; tool: string; answer: string; chatAnswer: string; note: string; open: string; save: string };
  conversation: { title: string; body: string; link: string; frameLabel: string };
  sources: { title: string; body: string; steps: { title: string; line: string }[] };
  shops: { title: string; body: string; rows: { name: string; line: string }[]; frameLabel: string };
  faq: { title: string; line: string; link: string; items: { q: string; a: string }[] };
  close: { title: string; line: string };
  footerLede: string;
  contactWord: string;
  privacy: string;
  terms: string;
  columns: { title: string; links: { href: string; label: string }[] }[];
  pages: Record<string, { title: string; description: string; kicker: string; lede: string; blocks: { h: string; p: string }[] }>;
  plans: { title: string; lede: string; note: string; items: { name: string; who: string; lines: string[] }[] };
  contact: { name: string; email: string; message: string; submit: string; nameError: string; emailError: string; messageError: string; disconnected: string };
  auth: { loginTitle: string; registerTitle: string; loginLede: string; registerLede: string; name: string; email: string; password: string; loginSubmit: string; registerSubmit: string; nameError: string; emailError: string; passwordError: string; disconnected: string; switchLogin: string; switchRegister: string };
  shell: {
    chat: string; discover: string; saved: string; settings: string; overview: string; admin: string;
    theme: string; themeLight: string; themeDark: string;
    showTranscript: string; showLoading: string; showEmpty: string; showError: string;
    live: string; loading: string; emptyChat: string; errorChat: string;
    emptyDiscover: string; emptySaved: string; emptySettings: string;
    errorGeneric: string; loadingGeneric: string;
    settingsName: string; settingsLang: string; settingsSave: string; settingsDisconnected: string;
    queue: string; open: string; working: string; replied: string;
    catalog: string; knowledge: string; conversations: string; leads: string;
    overviewEmpty: string; adminEmpty: string;
  };
};

const en: SiteCopy = {
  locale: "en",
  dir: "ltr",
  skip: "Skip to content",
  menu: "Menu",
  signIn: "Sign in",
  primary: "Start a conversation",
  secondary: "See the product",
  brand: "Sellora",
  metaTitle: "Sellora: shopping assistant for people and shops",
  metaDescription: "A conversation that finds products on websites, in a shop catalog, and in allowed Reels, and keeps each source link.",
  nav: { product: "Product", sources: "Sources", shops: "Shops", questions: "Questions" },
  menuGroups: [
    {
      label: "People",
      items: [
        { href: "#conversation", title: "Conversation", line: "Cards from one plain ask" },
        { href: "#sources", title: "Sources", line: "Websites, catalog, and Reels" },
      ],
    },
    {
      label: "Shops",
      items: [
        { href: "#shops", title: "Shop catalog", line: "The assistant on a catalog" },
        { href: "/en/business", title: "For a shop", line: "Catalog, notes, and leads" },
      ],
    },
  ],
  hero: {
    title: "Shopping assistant for people",
    lead: "You ask in plain words. Sellora looks on websites, in a shop catalog, and in Instagram Reels a shop may use. Each product keeps its source link.",
    windowLabel: "A person asks for a navy wool coat. Sellora returns two cards, one with its source link and one with the price unknown.",
    ask: "A wool coat for cold rain, in navy.",
    tool: "Reading shop pages and allowed Reels",
    answer: "Two navy coats match. One card keeps its source link. The other price stays unknown.",
    chatAnswer: "Two navy coats match this ask. The first card keeps its source link. The second price was not on the page, so it stays unknown.",
    note: "Two cards",
    open: "Open the source",
    save: "Save the card",
  },
  conversation: {
    title: "Product cards in one conversation",
    body: "You name a product in plain words. The open thread returns cards from a website, a shop catalog, or a Reel the shop may use. A price appears only after a source was read. A card with no price read says the price is unknown. Each card keeps the original source link.",
    link: "Read the sources",
    frameLabel: "A conversation list beside an open thread with two product cards, one source link, and one unknown price.",
  },
  sources: {
    title: "Three steps from ask to source",
    body: "You ask, you read the cards, and you open the source the card kept.",
    steps: [
      { title: "Ask for a product", line: "Say what you want in plain words, in English or Persian." },
      { title: "Read the cards", line: "Each card names the product and where it was found." },
      { title: "Open the source", line: "The original source link stays on the product." },
    ],
  },
  shops: {
    title: "The same assistant on a shop catalog",
    body: "A shop keeps its catalog, its notes, and the Reels it is allowed to use. A person asks in the same conversation. Sellora reads those sources and returns product cards. Each card keeps the original source link. A price or a stock line is shown only when that source carried it. Leads are the asks a shop can read later.",
    rows: [
      { name: "Catalog", line: "The shop's own products" },
      { name: "Notes", line: "What the shop wrote down" },
      { name: "Reels", line: "Only ones the shop may use" },
    ],
    frameLabel: "Catalog, notes, and allowed Reels feed the same assistant.",
  },
  faq: {
    title: "Questions",
    line: "Prices, sources, and who the conversation is for.",
    link: "Send a message",
    items: [
      { q: "Does the source link stay on the product?", a: "Yes. The original source link stays on the product." },
      { q: "What if a page has no price?", a: "The card says the price is unknown. Sellora does not guess a number." },
      { q: "Who can use the conversation?", a: "A person comparing a purchase, and a shop on its own catalog." },
      { q: "Which sources can a shop add?", a: "Its catalog, its notes, and Reels it is allowed to use." },
      { q: "When is the price of a plan set?", a: "The amount is confirmed with the pilot." },
    ],
  },
  close: { title: "Ask for a product in words", line: "Each product keeps its source link." },
  footerLede: "A conversation that keeps each source link.",
  contactWord: "Contact",
  privacy: "Privacy",
  terms: "Terms",
  columns: [
    {
      title: "Product",
      links: [
        { href: "#conversation", label: "Conversation" },
        { href: "/en/features", label: "Features" },
        { href: "/en/pricing", label: "Pricing" },
      ],
    },
    {
      title: "Sources",
      links: [
        { href: "#sources", label: "Websites" },
        { href: "#sources", label: "Catalog" },
        { href: "#sources", label: "Reels" },
      ],
    },
    {
      title: "Shops",
      links: [
        { href: "#shops", label: "For a shop" },
        { href: "/en/business", label: "How a shop works" },
      ],
    },
    {
      title: "Questions",
      links: [
        { href: "#questions", label: "Questions" },
        { href: "#contact", label: "Contact" },
      ],
    },
  ],
  pages: {
    features: {
      title: "Features",
      description: "What a Sellora conversation returns: product cards, source links, and a price only when a source was read.",
      kicker: "Product",
      lede: "Sellora is a conversation. You ask for a product. It returns cards from websites, a shop catalog, and Instagram Reels a shop may use.",
      blocks: [
        { h: "Find a product in words", p: "A person writes the ask in English or Persian. The assistant looks across the sources it is allowed to read." },
        { h: "Keep the source link", p: "Every product card keeps the original source link. You open that page yourself." },
        { h: "Show a price only when read", p: "A price or a stock line appears only when it was read from a source. Otherwise the card says the price is unknown." },
        { h: "Run it on a shop catalog", p: "A shop can point the same assistant at its catalog, its notes, and Reels it is allowed to use." },
      ],
    },
    business: {
      title: "For shops",
      description: "How a shop uses Sellora: catalog, knowledge, conversations, and leads. No embed is offered yet.",
      kicker: "Shops",
      lede: "A shop uses the same assistant on its own catalog. The conversation stays the product. An embed that pretends to run is not offered.",
      blocks: [
        { h: "Catalog", p: "The shop's products are one source. Each card still keeps the original source link." },
        { h: "Knowledge", p: "Notes the shop wrote are read with the catalog. They do not replace the source link." },
        { h: "Conversations", p: "A person asks in plain words. The assistant returns cards from the sources the shop allowed." },
        { h: "Leads", p: "An ask a shop can read later is a lead. The queue is empty until a shop is connected." },
      ],
    },
    about: {
      title: "About",
      description: "Sellora is an AI shopping assistant for people and an AI sales agent for shops.",
      kicker: "About",
      lede: "Sellora is an AI shopping assistant for a person comparing a purchase, and an AI sales agent for a shop that wants the same assistant on its catalog.",
      blocks: [
        { h: "What is sold", p: "A conversation that finds products from websites, a shop's own catalog, and Instagram Reels the shop is allowed to use." },
        { h: "What stays on the card", p: "The original source link stays on the product. A price is shown only when it was read from a source." },
        { h: "Languages", p: "The conversation is written in English and in Persian." },
      ],
    },
    privacy: {
      title: "Privacy",
      description: "A draft of how Sellora would handle a conversation. This is not a finished privacy policy.",
      kicker: "Draft",
      lede: "This is a draft, not a finished privacy policy. It says what the product is built to do. It does not claim a legal review.",
      blocks: [
        { h: "What a conversation holds", p: "An ask, the product cards returned, and the source links on those cards. A price is stored only when it was read from a source." },
        { h: "What this draft does not do", p: "It does not name a company register, a street, or a phone number. None of those are set. A later policy has to name the real operator." },
        { h: "Messages you send", p: "The contact form on this site is not connected. A message typed there is not delivered." },
      ],
    },
    terms: {
      title: "Terms",
      description: "A draft of terms for using Sellora. This is not a finished contract.",
      kicker: "Draft",
      lede: "This is a draft, not a finished contract. Plans are not yet priced. The amount is confirmed with the pilot.",
      blocks: [
        { h: "The product", p: "Sellora returns product cards in a conversation. Each card keeps its original source link. Availability and price appear only when a source was read." },
        { h: "Accounts", p: "The register form does not create an account yet. The API is not connected." },
        { h: "Shops", p: "A shop may add its catalog, its notes, and Reels it is allowed to use. Sellora does not offer a widget that runs before that connection exists." },
      ],
    },
  },
  plans: {
    title: "Pricing",
    lede: "Three plans. None has a price yet. The amount is confirmed with the pilot.",
    note: "Not yet priced",
    items: [
      { name: "Personal", who: "For a person comparing a purchase.", lines: ["A conversation in English or Persian", "Product cards with source links", "A price only when a source was read"] },
      { name: "Shop", who: "For a shop on its own catalog.", lines: ["The same assistant on the shop catalog", "Notes and allowed Reels as sources", "Asks the shop can read later"] },
      { name: "Company", who: "For more than one shop.", lines: ["A catalog for each shop", "Conversations kept apart by shop", "The amount is confirmed with the pilot"] },
    ],
  },
  contact: {
    name: "Name",
    email: "Email",
    message: "Message",
    submit: "Send a message",
    nameError: "Enter your name.",
    emailError: "Enter an email address.",
    messageError: "Enter a message.",
    disconnected: "This form is not connected yet.",
  },
  auth: {
    loginTitle: "Sign in",
    registerTitle: "Create an account",
    loginLede: "Sign in when the API is connected. It is not connected yet.",
    registerLede: "Create an account when the API is connected. Submitting this form does not open an account.",
    name: "Name",
    email: "Email",
    password: "Password",
    loginSubmit: "Sign in",
    registerSubmit: "Create an account",
    nameError: "Enter your name.",
    emailError: "Enter an email address.",
    passwordError: "Use at least 8 characters.",
    disconnected: "The API is not connected yet.",
    switchLogin: "Already have an account",
    switchRegister: "Create an account",
  },
  shell: {
    chat: "Chat",
    discover: "Discover",
    saved: "Saved",
    settings: "Settings",
    overview: "Overview",
    admin: "Admin",
    theme: "Theme",
    themeLight: "Use light theme",
    themeDark: "Use dark theme",
    showTranscript: "Show the transcript",
    showLoading: "Show loading",
    showEmpty: "Show empty",
    showError: "Show error",
    live: "Live answers are not connected.",
    loading: "Loading the conversation.",
    emptyChat: "No conversation yet.",
    errorChat: "The conversation could not be loaded.",
    emptyDiscover: "Nothing to discover yet.",
    emptySaved: "No saved products yet.",
    emptySettings: "No preferences are stored yet.",
    errorGeneric: "This view could not be loaded.",
    loadingGeneric: "Loading.",
    settingsName: "Display name",
    settingsLang: "Language",
    settingsSave: "Save settings",
    settingsDisconnected: "Settings are not connected yet.",
    queue: "Queue",
    open: "Open",
    working: "Working",
    replied: "Replied",
    catalog: "Catalog",
    knowledge: "Knowledge",
    conversations: "Conversations",
    leads: "Leads",
    overviewEmpty: "No shop data is connected yet.",
    adminEmpty: "No admin queue is connected yet.",
  },
};

const fa: SiteCopy = {
  ...en,
  locale: "fa",
  dir: "rtl",
  skip: "پرش به محتوا",
  menu: "فهرست",
  signIn: "ورود",
  primary: "شروع یک گفتگو",
  secondary: "دیدن محصول",
  metaTitle: "سلورا: دستیار خرید برای مردم و فروشگاه‌ها",
  metaDescription: "گفتگویی که کالا را از وب‌سایت، کاتالوگ فروشگاه و ریلز مجاز پیدا می‌کند و پیوند منبع را نگه می‌دارد.",
  nav: { product: "محصول", sources: "منابع", shops: "فروشگاه", questions: "پرسش‌ها" },
  menuGroups: [
    {
      label: "مردم",
      items: [
        { href: "#conversation", title: "گفتگو", line: "کارت از یک درخواست ساده" },
        { href: "#sources", title: "منابع", line: "وب‌سایت، کاتالوگ و ریلز" },
      ],
    },
    {
      label: "فروشگاه",
      items: [
        { href: "#shops", title: "کاتالوگ", line: "همان دستیار روی کاتالوگ" },
        { href: "/fa/business", title: "برای فروشگاه", line: "کاتالوگ، یادداشت و سرنخ" },
      ],
    },
  ],
  hero: {
    title: "دستیار خرید برای مردم",
    lead: "با زبان ساده می‌پرسید. سلورا در وب‌سایت، کاتالوگ فروشگاه و ریلز مجاز جستجو می‌کند. پیوند منبع روی کالا می‌ماند.",
    windowLabel: "کسی پالتوی پشمی سرمه‌ای می‌خواهد. سلورا دو کارت برمی‌گرداند، یکی با پیوند منبع و یکی با قیمت نامعلوم.",
    ask: "یک پالتوی پشمی برای باران سرد، سرمه‌ای.",
    tool: "خواندن صفحه‌ها و ریلز مجاز",
    answer: "دو پالتوی سرمه‌ای جور است. یک کارت پیوند منبع دارد. قیمت دیگری نامعلوم می‌ماند.",
    chatAnswer: "دو پالتوی سرمه‌ای با این درخواست جور است. کارت اول پیوند منبع را نگه می‌دارد. قیمت دوم روی صفحه نبود و نامعلوم می‌ماند.",
    note: "دو کارت",
    open: "باز کردن منبع",
    save: "نگه داشتن کارت",
  },
  conversation: {
    title: "کارت کالا در یک گفتگو",
    body: "کالا را با زبان ساده می‌گویید. گفتگو کارت‌ها را از وب‌سایت، کاتالوگ یا ریلز مجاز برمی‌گرداند. قیمت فقط وقتی می‌آید که از منبع خوانده شده باشد. اگر قیمت خوانده نشده باشد، کارت می‌گوید قیمت نامعلوم است. پیوند اصلی منبع روی هر کارت می‌ماند.",
    link: "خواندن منابع",
    frameLabel: "فهرست گفتگو کنار یک رشته باز با دو کارت کالا، یک پیوند منبع و یک قیمت نامعلوم.",
  },
  sources: {
    title: "سه گام از پرسش تا منبع",
    body: "می‌پرسید، کارت‌ها را می‌خوانید و منبعی را که کارت نگه داشته باز می‌کنید.",
    steps: [
      { title: "درخواست کالا", line: "آنچه می‌خواهید را ساده بگویید، انگلیسی یا فارسی." },
      { title: "خواندن کارت‌ها", line: "هر کارت نام کالا و جای پیدا شدنش را می‌گوید." },
      { title: "باز کردن منبع", line: "پیوند اصلی منبع روی کالا می‌ماند." },
    ],
  },
  shops: {
    title: "همان دستیار روی کاتالوگ فروشگاه",
    body: "فروشگاه کاتالوگ، یادداشت‌ها و ریلز مجاز خودش را نگه می‌دارد. آدم در همان گفتگو می‌پرسد. سلورا این منبع‌ها را می‌خواند و کارت برمی‌گرداند. پیوند منبع روی هر کارت می‌ماند. قیمت یا موجودی فقط وقتی نشان داده می‌شود که خود منبع آن را داشته باشد. سرنخ، درخواستی است که فروشگاه بعداً می‌خواند.",
    rows: [
      { name: "کاتالوگ", line: "کالای خود فروشگاه" },
      { name: "یادداشت", line: "آنچه فروشگاه نوشته" },
      { name: "ریلز", line: "فقط ریلز مجاز فروشگاه" },
    ],
    frameLabel: "کاتالوگ، یادداشت و ریلز مجاز به همان دستیار می‌رسند.",
  },
  faq: {
    title: "پرسش‌ها",
    line: "قیمت، منبع، و اینکه گفتگو برای کیست.",
    link: "فرستادن پیام",
    items: [
      { q: "پیوند منبع روی کالا می‌ماند؟", a: "بله. پیوند اصلی منبع روی کالا می‌ماند." },
      { q: "اگر صفحه قیمت نداشته باشد؟", a: "کارت می‌گوید قیمت نامعلوم است. سلورا عدد حدس نمی‌زند." },
      { q: "چه کسی از گفتگو استفاده می‌کند؟", a: "کسی که خرید را مقایسه می‌کند، و فروشگاهی که کاتالوگ خودش را دارد." },
      { q: "فروشگاه چه منبعی اضافه می‌کند؟", a: "کاتالوگ، یادداشت‌ها، و ریلزی که مجاز به استفاده از آن است." },
      { q: "قیمت طرح کی مشخص می‌شود؟", a: "مبلغ با پایلوت قطعی می‌شود." },
    ],
  },
  close: { title: "کالا را با زبان بخواهید", line: "پیوند منبع روی هر کالا می‌ماند." },
  footerLede: "گفتگویی که پیوند منبع را نگه می‌دارد.",
  contactWord: "تماس",
  privacy: "حریم خصوصی",
  terms: "شرایط",
  columns: [
    { title: "محصول", links: [{ href: "#conversation", label: "گفتگو" }, { href: "/fa/features", label: "امکانات" }, { href: "/fa/pricing", label: "قیمت" }] },
    { title: "منابع", links: [{ href: "#sources", label: "وب‌سایت" }, { href: "#sources", label: "کاتالوگ" }, { href: "#sources", label: "ریلز" }] },
    { title: "فروشگاه", links: [{ href: "#shops", label: "برای فروشگاه" }, { href: "/fa/business", label: "کار فروشگاه" }] },
    { title: "پرسش‌ها", links: [{ href: "#questions", label: "پرسش‌ها" }, { href: "#contact", label: "تماس" }] },
  ],
  pages: {
    features: {
      title: "امکانات",
      description: "گفتگوی سلورا چه برمی‌گرداند: کارت کالا، پیوند منبع، و قیمت فقط وقتی از منبع خوانده شده باشد.",
      kicker: "محصول",
      lede: "سلورا یک گفتگو است. کالا را می‌خواهید. کارت‌ها از وب‌سایت، کاتالوگ فروشگاه و ریلز مجاز می‌آیند.",
      blocks: [
        { h: "پیدا کردن کالا با زبان", p: "درخواست را انگلیسی یا فارسی می‌نویسید. دستیار منبع‌های مجاز را می‌خواند." },
        { h: "ماندن پیوند منبع", p: "هر کارت پیوند اصلی منبع را نگه می‌دارد. خودتان آن صفحه را باز می‌کنید." },
        { h: "قیمت فقط اگر خوانده شود", p: "قیمت یا موجودی فقط وقتی می‌آید که از منبع خوانده شده باشد. وگرنه کارت می‌گوید قیمت نامعلوم است." },
        { h: "روی کاتالوگ فروشگاه", p: "فروشگاه همان دستیار را روی کاتالوگ، یادداشت‌ها و ریلز مجاز می‌گذارد." },
      ],
    },
    business: {
      title: "برای فروشگاه",
      description: "فروشگاه سلورا را با کاتالوگ، دانش، گفتگو و سرنخ به کار می‌گیرد. کد جایگذاری ارائه نمی‌شود.",
      kicker: "فروشگاه",
      lede: "فروشگاه همان دستیار را روی کاتالوگ خودش دارد. گفتگو همان محصول است. کد جایگذاری که وانمود کند کار می‌کند عرضه نمی‌شود.",
      blocks: [
        { h: "کاتالوگ", p: "کالای فروشگاه یک منبع است. هر کارت باز هم پیوند منبع را نگه می‌دارد." },
        { h: "دانش", p: "یادداشت‌های فروشگاه همراه کاتالوگ خوانده می‌شود. جای پیوند منبع را نمی‌گیرد." },
        { h: "گفتگوها", p: "آدم با زبان ساده می‌پرسد. دستیار از منبع‌های مجاز کارت برمی‌گرداند." },
        { h: "سرنخ‌ها", p: "درخواستی که فروشگاه بعداً می‌خواند یک سرنخ است. تا وقتی فروشگاه وصل نشود، صف خالی است." },
      ],
    },
    about: {
      title: "درباره",
      description: "سلورا دستیار خرید برای مردم و نماینده فروش برای فروشگاه‌ها است.",
      kicker: "درباره",
      lede: "سلورا برای کسی که خرید را مقایسه می‌کند دستیار خرید است، و برای فروشگاهی که همان دستیار را روی کاتالوگ می‌خواهد نماینده فروش است.",
      blocks: [
        { h: "چه چیزی فروخته می‌شود", p: "گفتگویی که کالا را از وب‌سایت، کاتالوگ خود فروشگاه و ریلز مجاز پیدا می‌کند." },
        { h: "چه چیزی روی کارت می‌ماند", p: "پیوند اصلی منبع روی کالا می‌ماند. قیمت فقط وقتی نشان داده می‌شود که از منبع خوانده شده باشد." },
        { h: "زبان‌ها", p: "گفتگو به انگلیسی و فارسی است." },
      ],
    },
    privacy: {
      title: "حریم خصوصی",
      description: "پیش‌نویس نحوه برخورد سلورا با یک گفتگو. این سیاست حریم خصوصی تمام‌شده نیست.",
      kicker: "پیش‌نویس",
      lede: "این یک پیش‌نویس است، نه سیاست حریم خصوصی تمام‌شده. می‌گوید محصول برای چه ساخته می‌شود. ادعای بازبینی حقوقی ندارد.",
      blocks: [
        { h: "گفتگو چه چیزی دارد", p: "یک درخواست، کارت‌های برگشتی، و پیوند منبع روی آن‌ها. قیمت فقط وقتی نگه داشته می‌شود که از منبع خوانده شده باشد." },
        { h: "این پیش‌نویس چه نمی‌کند", p: "شماره ثبت، خیابان یا تلفن نام نمی‌برد. هیچ‌کدام تعیین نشده. سیاست بعدی باید گرداننده واقعی را نام ببرد." },
        { h: "پیامی که می‌فرستید", p: "فرم تماس این سایت وصل نیست. متنی که آنجا نوشته شود تحویل نمی‌شود." },
      ],
    },
    terms: {
      title: "شرایط",
      description: "پیش‌نویس شرایط استفاده از سلورا. این قرارداد تمام‌شده نیست.",
      kicker: "پیش‌نویس",
      lede: "این یک پیش‌نویس است، نه قرارداد تمام‌شده. طرح‌ها هنوز قیمت ندارند. مبلغ با پایلوت قطعی می‌شود.",
      blocks: [
        { h: "محصول", p: "سلورا در گفتگو کارت کالا برمی‌گرداند. هر کارت پیوند منبع خودش را نگه می‌دارد. موجودی و قیمت فقط وقتی می‌آیند که منبع خوانده شده باشد." },
        { h: "حساب‌ها", p: "فرم ثبت‌نام هنوز حساب نمی‌سازد. رابط برنامه وصل نیست." },
        { h: "فروشگاه‌ها", p: "فروشگاه می‌تواند کاتالوگ، یادداشت و ریلز مجاز را اضافه کند. تا آن اتصال نباشد، ابزارکی که کار کند عرضه نمی‌شود." },
      ],
    },
  },
  plans: {
    title: "قیمت",
    lede: "سه طرح. هیچ‌کدام هنوز قیمت ندارد. مبلغ با پایلوت قطعی می‌شود.",
    note: "هنوز قیمت‌گذاری نشده",
    items: [
      { name: "شخصی", who: "برای کسی که خرید را مقایسه می‌کند.", lines: ["گفتگو به انگلیسی یا فارسی", "کارت کالا با پیوند منبع", "قیمت فقط وقتی منبع خوانده شده باشد"] },
      { name: "فروشگاه", who: "برای فروشگاه روی کاتالوگ خودش.", lines: ["همان دستیار روی کاتالوگ", "یادداشت و ریلز مجاز به‌عنوان منبع", "درخواست‌هایی که فروشگاه بعداً می‌خواند"] },
      { name: "شرکت", who: "برای بیش از یک فروشگاه.", lines: ["یک کاتالوگ برای هر فروشگاه", "گفتگوها جدا بر اساس فروشگاه", "مبلغ با پایلوت قطعی می‌شود"] },
    ],
  },
  contact: {
    name: "نام",
    email: "ایمیل",
    message: "پیام",
    submit: "فرستادن پیام",
    nameError: "نام را وارد کنید.",
    emailError: "ایمیل را وارد کنید.",
    messageError: "پیام را وارد کنید.",
    disconnected: "این فرم هنوز وصل نیست.",
  },
  auth: {
    loginTitle: "ورود",
    registerTitle: "ساخت حساب",
    loginLede: "وقتی رابط برنامه وصل شود وارد می‌شوید. هنوز وصل نیست.",
    registerLede: "وقتی رابط برنامه وصل شود حساب می‌سازید. فرستادن این فرم حساب باز نمی‌کند.",
    name: "نام",
    email: "ایمیل",
    password: "گذرواژه",
    loginSubmit: "ورود",
    registerSubmit: "ساخت حساب",
    nameError: "نام را وارد کنید.",
    emailError: "ایمیل را وارد کنید.",
    passwordError: "دست‌کم ۸ نویسه بنویسید.",
    disconnected: "رابط برنامه هنوز وصل نیست.",
    switchLogin: "حساب دارم",
    switchRegister: "ساخت حساب",
  },
  shell: {
    chat: "گفتگو",
    discover: "کشف",
    saved: "ذخیره‌ها",
    settings: "تنظیمات",
    overview: "نمای فروشگاه",
    admin: "مدیریت",
    theme: "زمینه",
    themeLight: "زمینه روشن",
    themeDark: "زمینه تیره",
    showTranscript: "نمایش متن گفتگو",
    showLoading: "نمایش بارگذاری",
    showEmpty: "نمایش خالی",
    showError: "نمایش خطا",
    live: "پاسخ زنده وصل نیست.",
    loading: "گفتگو در حال بارگذاری است.",
    emptyChat: "هنوز گفتگویی نیست.",
    errorChat: "گفتگو بارگذاری نشد.",
    emptyDiscover: "هنوز چیزی برای کشف نیست.",
    emptySaved: "کالای ذخیره‌شده‌ای نیست.",
    emptySettings: "هنوز ترجیحی ذخیره نشده.",
    errorGeneric: "این نما بارگذاری نشد.",
    loadingGeneric: "در حال بارگذاری.",
    settingsName: "نام نمایشی",
    settingsLang: "زبان",
    settingsSave: "ذخیره تنظیمات",
    settingsDisconnected: "تنظیمات هنوز وصل نیست.",
    queue: "صف",
    open: "باز",
    working: "در حال کار",
    replied: "پاسخ‌داده‌شده",
    catalog: "کاتالوگ",
    knowledge: "دانش",
    conversations: "گفتگوها",
    leads: "سرنخ‌ها",
    overviewEmpty: "داده فروشگاه هنوز وصل نیست.",
    adminEmpty: "صف مدیریت هنوز وصل نیست.",
  },
};

export function getCopy(locale: string): SiteCopy {
  return isLocale(locale) && locale === "fa" ? fa : en;
}

export function pathFor(locale: string, path = ""): string {
  const loc = isLocale(locale) ? locale : "en";
  return path ? `/${loc}/${path}` : `/${loc}`;
}
