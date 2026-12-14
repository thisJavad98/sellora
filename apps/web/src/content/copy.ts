import { isLocale, type Locale } from "@/i18n/routing";

export type SiteCopy = {
  locale: Locale;
  dir: "ltr" | "rtl";
  skip: string;
  menu: string;
  signIn: string;
  primary: string;
  brand: string;
  metaTitle: string;
  metaDescription: string;
  nav: { product: string; sources: string; shops: string; questions: string };
  menuGroups: { label: string; items: { href: string; title: string; line: string }[] }[];
  close: { title: string; line: string };
  footerLede: string;
  contactWord: string;
  privacy: string;
  terms: string;
  columns: { title: string; links: { href: string; label: string }[] }[];
  pages: Record<string, { title: string; description: string; kicker: string; lede: string; blocks: { h: string; p: string }[] }>;
  plans: { title: string; lede: string; note: string; items: { name: string; who: string; lines: string[] }[] };
  contact: { name: string; email: string; message: string; submit: string; nameError: string; emailError: string; messageError: string; disconnected: string };
  auth: {
    loginTitle: string; registerTitle: string; loginLede: string; registerLede: string;
    name: string; email: string; password: string; confirmPassword: string;
    showPassword: string; hidePassword: string; showConfirm: string; hideConfirm: string;
    passwordHint: string; passwordStrength: string; strength: readonly [string, string, string, string];
    loginSubmit: string; registerSubmit: string; signingIn: string; registering: string;
    nameError: string; emailError: string; passwordRequired: string; passwordError: string;
    weakPassword: string; confirmRequired: string; mismatch: string; invalidCredentials: string;
    emailTaken: string; tooManyRequests: string; disconnected: string;
    haveAccount: string; newHere: string; switchLogin: string; switchRegister: string;
  };
  shell: {
    chat: string; discover: string; saved: string; settings: string; overview: string; admin: string;
    themeLight: string; themeDark: string;
    live: string; loading: string; emptyChat: string; errorChat: string;
    emptyDiscover: string; emptySaved: string;
    errorGeneric: string; retry: string;
    settingsName: string; settingsLang: string; settingsSave: string; settingsDisconnected: string;
    settingsLoading: string; settingsSaving: string; settingsSaved: string;
    account: string; signOut: string; signingOut: string; signOutError: string; chatSignIn: string;
    open: string; working: string; replied: string;
    catalog: string; knowledge: string; conversations: string; leads: string;
    overviewEmpty: string; adminEmpty: string;
  };
  pwa: {
    eyebrow: string;
    title: string;
    lede: string;
    install: string;
    gotIt: string;
    later: string;
    iosStep1Before: string;
    iosStep1After: string;
    iosStep2: string;
    iosStep3: string;
    androidStep1: string;
    androidStep2: string;
  };
};

const en: SiteCopy = {
  locale: "en",
  dir: "ltr",
  skip: "Skip to content",
  menu: "Menu",
  signIn: "Sign in",
  primary: "Start a conversation",
  brand: "Sellora",
  metaTitle: "Sellora, a shopping conversation for a person and a shop",
  metaDescription: "You say what you want, and Sellora looks on websites, in a shop catalog, and in Instagram Reels the shop is allowed to use. The card keeps the source link.",
  nav: { product: "Product", sources: "Sources", shops: "Shops", questions: "Questions" },
  menuGroups: [
    {
      label: "People",
      items: [
        { href: "#conversation", title: "Conversation", line: "Cards from one ask" },
        { href: "#sources", title: "Sources", line: "Websites, a catalog, and Reels" },
      ],
    },
    {
      label: "Shops",
      items: [
        { href: "#shops", title: "Shop catalog", line: "The same assistant on your catalog" },
        { href: "/en/business", title: "For a shop", line: "Catalog, notes, and leads" },
      ],
    },
  ],
  close: { title: "Ask for a product", line: "The card keeps the source link." },
  footerLede: "A shopping conversation for a person, and for a shop's catalog.",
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
        { href: "/en/business", label: "Catalog and leads" },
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
      description: "You ask for a product. The conversation returns cards, the source link, and a price only when a source had one.",
      kicker: "Product",
      lede: "You ask for a product. Cards come back from websites, a shop catalog, and Reels the shop is allowed to use.",
      blocks: [
        { h: "Find a product in words", p: "You write the ask in English or Persian. Sellora looks at the sources it is allowed to read." },
        { h: "Keep the source link", p: "The card keeps the source link. You open the original page yourself." },
        { h: "Show the price from the page", p: "A price or a stock line shows up only when it was read from a source. If the page had no price, the card says the price is unknown." },
        { h: "Use it on a shop catalog", p: "A shop points the same assistant at its catalog, its notes, and Reels it is allowed to use." },
      ],
    },
    business: {
      title: "For shops",
      description: "A shop uses Sellora on its catalog, its notes, its conversations, and its leads. There is no code to paste onto another site.",
      kicker: "Shops",
      lede: "A shop uses the same assistant on its own catalog. The conversation is the product. There is no code to paste onto another site.",
      blocks: [
        { h: "Catalog", p: "The shop's products are one source. The card keeps the source link." },
        { h: "Notes", p: "Notes the shop wrote are read with the catalog. The source link stays on the card." },
        { h: "Conversations", p: "A person asks in their own words. Cards come back from the sources the shop allowed." },
        { h: "Leads", p: "A lead is an ask the shop can read later. The list is empty until a shop has asks." },
      ],
    },
    about: {
      title: "About",
      description: "A shopping conversation for a person, and the same assistant on a shop's catalog.",
      kicker: "About",
      lede: "Sellora is the conversation you use while you compare a purchase, and the same assistant a shop runs on its own catalog.",
      blocks: [
        { h: "What you are buying", p: "A conversation that finds products on websites, in the shop's own catalog, and in Instagram Reels the shop is allowed to use." },
        { h: "What stays on the card", p: "The card keeps the source link. A price is shown only when it was read from a source." },
        { h: "Languages", p: "You can ask in English and in Persian." },
      ],
    },
    privacy: {
      title: "Privacy",
      description: "A draft of how Sellora handles a conversation. It is not a finished privacy policy.",
      kicker: "Draft",
      lede: "This page is a draft. It is not a finished privacy policy. It says what the product is built to do.",
      blocks: [
        { h: "What a conversation holds", p: "An ask, the cards that come back, and the source links on those cards. A price is kept only when it was read from a source." },
        { h: "What this draft leaves out", p: "A company register, a street, and a phone number are not in this draft, because none of them is set. A later policy has to name the real operator." },
        { h: "Messages you send", p: "The contact form on this site does not deliver a message. What you type there is not sent." },
      ],
    },
    terms: {
      title: "Terms",
      description: "A draft of the terms for using Sellora. It is not a finished contract.",
      kicker: "Draft",
      lede: "This is a draft of the terms. It is not a finished contract, and the plans have no amount yet. The amount is confirmed with the pilot.",
      blocks: [
        { h: "The product", p: "Sellora brings back product cards in a conversation. The card keeps the source link. A price or a stock line shows up only when a source was read." },
        { h: "Accounts", p: "You sign in with your email and password, or you create an account with your name, email, and a password of at least 8 characters." },
        { h: "Shops", p: "A shop can add its catalog, the notes it wrote, and Reels it is allowed to use. There is no code to paste onto another website." },
      ],
    },
  },
  plans: {
    title: "Pricing",
    lede: "Three plans, and none of them shows an amount. The amount is confirmed with the pilot.",
    note: "Confirmed with the pilot",
    items: [
      { name: "Personal", who: "For a person comparing a purchase.", lines: ["A conversation in English or Persian", "Product cards with the source link", "A price only when a source had one"] },
      { name: "Shop", who: "For a shop on its own catalog.", lines: ["The same assistant on the shop catalog", "Notes and allowed Reels as sources", "Asks the shop can read later"] },
      { name: "Company", who: "For more than one shop.", lines: ["A catalog for each shop", "Conversations kept separate by shop", "The amount is confirmed with the pilot"] },
    ],
  },
  contact: {
    name: "Name",
    email: "Email",
    message: "Message",
    submit: "Send a message",
    nameError: "Write your name.",
    emailError: "Write an email address.",
    messageError: "Write a message.",
    disconnected: "A message typed here is not delivered.",
  },
  auth: {
    loginTitle: "Sign in",
    registerTitle: "Create an account",
    loginLede: "Pick up where you left off in Sellora.",
    registerLede: "Start a shopping conversation in Sellora.",
    name: "Name",
    email: "Email",
    password: "Password",
    confirmPassword: "Confirm password",
    showPassword: "Show password",
    hidePassword: "Hide password",
    showConfirm: "Show password confirmation",
    hideConfirm: "Hide password confirmation",
    passwordHint: "Use 8–128 characters. Try several unrelated words or a password manager.",
    passwordStrength: "Estimated strength",
    strength: ["Too short", "Easy to guess", "Fair", "Strong"],
    loginSubmit: "Sign in",
    registerSubmit: "Create an account",
    signingIn: "Signing in…",
    registering: "Creating your account…",
    nameError: "Enter a name of 2–80 characters.",
    emailError: "Enter a valid email address.",
    passwordRequired: "Enter your password.",
    passwordError: "Use 8–128 characters.",
    weakPassword: "Choose a less predictable password.",
    confirmRequired: "Enter the password again.",
    mismatch: "The passwords don’t match.",
    invalidCredentials: "The email or password is incorrect.",
    emailTaken: "An account already uses this email.",
    tooManyRequests: "Too many attempts. Wait a moment and try again.",
    disconnected: "The server did not answer. Try again.",
    haveAccount: "Already have an account?",
    newHere: "New to Sellora?",
    switchLogin: "Sign in",
    switchRegister: "Create an account",
  },
  shell: {
    chat: "Conversation",
    discover: "Discover",
    saved: "Saved",
    settings: "Settings",
    overview: "Shop overview",
    admin: "Admin",
    themeLight: "Use light theme",
    themeDark: "Use dark theme",
    live: "Ask for a product in this conversation.",
    loading: "The conversation is loading.",
    emptyChat: "No messages yet. Ask for a product.",
    errorChat: "The conversation did not load.",
    emptyDiscover: "The catalog is empty. Try looking for a product in a conversation.",
    emptySaved: "No saved products yet.",
    errorGeneric: "This page did not load.",
    retry: "Try again",
    settingsName: "Display name",
    settingsLang: "Language",
    settingsSave: "Save settings",
    settingsDisconnected: "Sign in, then change your name and language.",
    settingsLoading: "Loading your account…",
    settingsSaving: "Saving…",
    settingsSaved: "Settings saved.",
    account: "Your account",
    signOut: "Sign out",
    signingOut: "Signing out…",
    signOutError: "Couldn’t sign out. Try again.",
    chatSignIn: "Sign in to start a shopping conversation or reopen your chats.",
    open: "Open",
    working: "Working",
    replied: "Replied",
    catalog: "Catalog",
    knowledge: "Notes",
    conversations: "Conversations",
    leads: "Leads",
    overviewEmpty: "No shop data here yet.",
    adminEmpty: "The admin queue is empty.",
  },
  pwa: {
    eyebrow: "Install Sellora",
    title: "Add Sellora to your Home Screen",
    lede: "Open it like an app. Full screen, one tap from your phone.",
    install: "Add to Home Screen",
    gotIt: "Got it",
    later: "Not now",
    iosStep1Before: "Tap Share ",
    iosStep1After: " at the bottom of Safari.",
    iosStep2: "Scroll and choose Add to Home Screen.",
    iosStep3: "Tap Add. Sellora opens full screen next time.",
    androidStep1: "Open the browser menu (⋮).",
    androidStep2: "Choose Install app or Add to Home screen.",
  },
};

const fa: SiteCopy = {
  ...en,
  locale: "fa",
  dir: "rtl",
  skip: "پرش به محتوا",
  menu: "منو",
  signIn: "وارد شوید",
  primary: "گفتگو را شروع کنید",
  metaTitle: "سلورا، گفتگوی خرید برای یک نفر و یک فروشگاه",
  metaDescription: "بگویید چه می‌خواهید تا سلورا توی وب‌سایت‌ها، کاتالوگ فروشگاه، و ریلز اینستاگرام که خود فروشگاه اجازه دارد بگردد. لینک صفحه روی کارت می‌ماند.",
  nav: { product: "محصول", sources: "منابع", shops: "فروشگاه‌ها", questions: "پرسش‌ها" },
  menuGroups: [
    {
      label: "خریدار",
      items: [
        { href: "#conversation", title: "گفتگو", line: "از یک درخواست، چند کارت" },
        { href: "#sources", title: "منابع", line: "سایت، کاتالوگ و ریلز" },
      ],
    },
    {
      label: "فروشگاه",
      items: [
        { href: "#shops", title: "کاتالوگ فروشگاه", line: "همان دستیار روی کاتالوگ شما" },
        { href: "/fa/business", title: "برای فروشگاه", line: "کاتالوگ، یادداشت و درخواست" },
      ],
    },
  ],
  close: { title: "کالا را بخواهید", line: "لینک صفحه روی کارت می‌ماند." },
  footerLede: "گفتگوی خرید برای یک نفر، و برای کاتالوگ یک فروشگاه.",
  contactWord: "تماس",
  privacy: "حریم خصوصی",
  terms: "شرایط",
  columns: [
    { title: "محصول", links: [{ href: "#conversation", label: "گفتگو" }, { href: "/fa/features", label: "امکانات" }, { href: "/fa/pricing", label: "قیمت" }] },
    { title: "منابع", links: [{ href: "#sources", label: "وب‌سایت" }, { href: "#sources", label: "کاتالوگ" }, { href: "#sources", label: "ریلز" }] },
    { title: "فروشگاه‌ها", links: [{ href: "#shops", label: "برای فروشگاه" }, { href: "/fa/business", label: "کاتالوگ و درخواست" }] },
    { title: "پرسش‌ها", links: [{ href: "#questions", label: "پرسش‌ها" }, { href: "#contact", label: "تماس" }] },
  ],
  pages: {
    features: {
      title: "امکانات",
      description: "کالا را می‌خواهید. گفتگو کارت، لینک صفحه، و قیمت را فقط وقتی برمی‌گرداند که منبع قیمت داشته باشد.",
      kicker: "محصول",
      lede: "کالا را می‌خواهید. کارت‌ها از وب‌سایت، کاتالوگ فروشگاه، و ریلزهایی که آن فروشگاه اجازه دارد می‌آیند.",
      blocks: [
        { h: "کالا را با حرف پیدا کنید", p: "درخواست را انگلیسی یا فارسی می‌نویسید. سلورا فقط سراغ منبع‌هایی می‌رود که اجازه خواندنشان را دارد." },
        { h: "لینک صفحه را نگه دارید", p: "لینک صفحه روی کارت می‌ماند. صفحه اصلی را خودتان باز می‌کنید." },
        { h: "قیمت را از صفحه نشان بدهید", p: "قیمت یا موجودی فقط وقتی می‌آید که از منبع خوانده شده باشد. اگر صفحه قیمت نداشته باشد، روی کارت می‌نویسیم قیمت معلوم نیست." },
        { h: "بگذارید روی کاتالوگ فروشگاه", p: "فروشگاه همان دستیار را روی کاتالوگ، یادداشت‌ها، و ریلزهایی که اجازه دارد می‌گذارد." },
      ],
    },
    business: {
      title: "برای فروشگاه",
      description: "فروشگاه سلورا را روی کاتالوگ، یادداشت‌ها، گفتگوها و درخواست‌ها به کار می‌برد. کدی برای گذاشتن روی سایت دیگری نیست.",
      kicker: "فروشگاه",
      lede: "فروشگاه همان دستیار را روی کاتالوگ خودش دارد. محصول همین گفتگو است. کدی برای گذاشتن روی سایت دیگری نیست.",
      blocks: [
        { h: "کاتالوگ", p: "کالاهای فروشگاه یک منبع است. لینک صفحه روی کارت می‌ماند." },
        { h: "یادداشت‌ها", p: "یادداشت‌هایی که فروشگاه نوشته همراه کاتالوگ خوانده می‌شود. لینک صفحه سر جایش می‌ماند." },
        { h: "گفتگوها", p: "مشتری با حرف خودش می‌پرسد. کارت‌ها از منبع‌هایی می‌آیند که فروشگاه اجازه داده." },
        { h: "درخواست‌ها", p: "درخواست یعنی سوالی که فروشگاه بعداً می‌تواند بخواند. تا درخواستی نیاید، این فهرست خالی است." },
      ],
    },
    about: {
      title: "درباره",
      description: "گفتگوی خرید برای یک نفر، و همان دستیار روی کاتالوگ خود فروشگاه.",
      kicker: "درباره",
      lede: "وقتی خرید را مقایسه می‌کنید، سلورا همان گفتگو است. وقتی فروشگاه آن را روی کاتالوگ خودش می‌گذارد، همان دستیار است.",
      blocks: [
        { h: "چه چیزی می‌خرید", p: "گفتگویی که کالا را از وب‌سایت‌ها، کاتالوگ خود فروشگاه، و ریلز اینستاگرام که آن فروشگاه اجازه دارد پیدا می‌کند." },
        { h: "چه چیزی روی کارت می‌ماند", p: "لینک صفحه روی کارت می‌ماند. قیمت فقط وقتی نشان داده می‌شود که از منبع خوانده شده باشد." },
        { h: "زبان‌ها", p: "می‌توانید انگلیسی یا فارسی بپرسید." },
      ],
    },
    privacy: {
      title: "حریم خصوصی",
      description: "پیش‌نویس اینکه سلورا با یک گفتگو چه می‌کند. این سیاست حریم خصوصی تمام‌شده نیست.",
      kicker: "پیش‌نویس",
      lede: "این صفحه پیش‌نویس است. سیاست حریم خصوصی تمام‌شده نیست. فقط می‌گوید محصول قرار است چه کار کند.",
      blocks: [
        { h: "توی گفتگو چه هست", p: "یک درخواست، کارت‌هایی که می‌آیند، و لینک صفحه‌ها. قیمت فقط وقتی نگه داشته می‌شود که از منبع خوانده شده باشد." },
        { h: "چه چیزی در پیش‌نویس نیست", p: "شماره ثبت شرکت، خیابان و تلفن اینجا نیست، چون هیچ‌کدام هنوز مشخص نشده. سیاست بعدی باید اسم گرداننده واقعی را بیاورد." },
        { h: "پیامی که می‌فرستید", p: "فرم تماس این سایت پیام را نمی‌رساند. چیزی که آنجا بنویسید فرستاده نمی‌شود." },
      ],
    },
    terms: {
      title: "شرایط",
      description: "پیش‌نویس شرایط استفاده از سلورا. این قرارداد تمام‌شده نیست.",
      kicker: "پیش‌نویس",
      lede: "این پیش‌نویس شرایط است. قرارداد تمام‌شده نیست و طرح‌ها هنوز مبلغ ندارند. مبلغ با پایلوت قطعی می‌شود.",
      blocks: [
        { h: "محصول", p: "سلورا توی گفتگو کارت کالا می‌آورد. لینک صفحه روی کارت می‌ماند. قیمت یا موجودی فقط وقتی می‌آید که از منبع خوانده شده باشد." },
        { h: "حساب‌ها", p: "با ایمیل و رمز عبور وارد می‌شوید، یا با نام، ایمیل و یک رمز عبور که حداقل ۸ کاراکتر باشد حساب می‌سازید." },
        { h: "فروشگاه‌ها", p: "فروشگاه می‌تواند کاتالوگ، یادداشت‌هایی که نوشته، و ریلزهایی که اجازه دارد را اضافه کند. کدی برای گذاشتن روی سایت دیگری نیست." },
      ],
    },
  },
  plans: {
    title: "قیمت",
    lede: "سه طرح است و هنوز هیچ‌کدام مبلغی نشان نمی‌دهد. مبلغ با پایلوت قطعی می‌شود.",
    note: "قطعی با پایلوت",
    items: [
      { name: "شخصی", who: "برای کسی که خرید را مقایسه می‌کند.", lines: ["گفتگو به انگلیسی یا فارسی", "کارت کالا با لینک صفحه", "قیمت فقط وقتی منبع آن را داشته باشد"] },
      { name: "فروشگاه", who: "برای فروشگاه، روی کاتالوگ خودش.", lines: ["همان دستیار روی کاتالوگ فروشگاه", "یادداشت و ریلز مجاز به‌عنوان منبع", "درخواست‌هایی که فروشگاه بعداً می‌خواند"] },
      { name: "شرکت", who: "برای بیشتر از یک فروشگاه.", lines: ["یک کاتالوگ برای هر فروشگاه", "گفتگوها جدا برای هر فروشگاه", "مبلغ با پایلوت قطعی می‌شود"] },
    ],
  },
  contact: {
    name: "نام",
    email: "ایمیل",
    message: "پیام",
    submit: "پیام را بفرستید",
    nameError: "نام را بنویسید.",
    emailError: "ایمیل را بنویسید.",
    messageError: "پیام را بنویسید.",
    disconnected: "پیامی که اینجا بنویسید فرستاده نمی‌شود.",
  },
  auth: {
    loginTitle: "ورود به حساب",
    registerTitle: "ساخت حساب",
    loginLede: "گفت‌وگوهای خریدتان را در سلورا ادامه دهید.",
    registerLede: "گفت‌وگوی خریدتان را در سلورا آغاز کنید.",
    name: "نام",
    email: "ایمیل",
    password: "رمز عبور",
    confirmPassword: "تکرار رمز عبور",
    showPassword: "نمایش رمز عبور",
    hidePassword: "پنهان کردن رمز عبور",
    showConfirm: "نمایش تکرار رمز عبور",
    hideConfirm: "پنهان کردن تکرار رمز عبور",
    passwordHint: "۸ تا ۱۲۸ نویسه وارد کنید. از چند واژهٔ نامرتبط یا مدیر رمز عبور کمک بگیرید.",
    passwordStrength: "قدرت تقریبی رمز",
    strength: ["خیلی کوتاه", "قابل حدس", "متوسط", "قوی"],
    loginSubmit: "وارد شوید",
    registerSubmit: "حساب بسازید",
    signingIn: "در حال ورود…",
    registering: "در حال ساخت حساب…",
    nameError: "نامی با ۲ تا ۸۰ نویسه وارد کنید.",
    emailError: "نشانی ایمیل معتبری وارد کنید.",
    passwordRequired: "رمز عبورتان را وارد کنید.",
    passwordError: "۸ تا ۱۲۸ نویسه وارد کنید.",
    weakPassword: "رمز عبوری انتخاب کنید که حدس زدن آن دشوارتر باشد.",
    confirmRequired: "رمز عبور را دوباره وارد کنید.",
    mismatch: "رمزهای عبور یکسان نیستند.",
    invalidCredentials: "ایمیل یا رمز عبور اشتباه است.",
    emailTaken: "با این ایمیل حسابی ساخته شده است.",
    tooManyRequests: "تعداد تلاش‌ها زیاد است. کمی صبر کنید و دوباره امتحان کنید.",
    disconnected: "سرور جواب نداد. یک بار دیگر امتحان کنید.",
    haveAccount: "حساب دارید؟",
    newHere: "در سلورا حساب ندارید؟",
    switchLogin: "ورود",
    switchRegister: "ساخت حساب",
  },
  shell: {
    chat: "گفتگو",
    discover: "کالاها",
    saved: "ذخیره‌شده‌ها",
    settings: "تنظیمات",
    overview: "نمای فروشگاه",
    admin: "مدیریت",
    themeLight: "از ظاهر روشن استفاده کنید",
    themeDark: "از ظاهر تیره استفاده کنید",
    live: "توی این گفتگو کالا بخواهید.",
    loading: "گفتگو دارد می‌آید.",
    emptyChat: "هنوز پیامی نیست. یک کالا بخواهید.",
    errorChat: "گفتگو باز نشد.",
    emptyDiscover: "هنوز کالایی در کاتالوگ نیست. می‌توانید در گفت‌وگو دنبال کالا بگردید.",
    emptySaved: "هنوز کالایی ذخیره نکرده‌اید.",
    errorGeneric: "این صفحه باز نشد.",
    retry: "دوباره امتحان کنید",
    settingsName: "نام نمایشی",
    settingsLang: "زبان",
    settingsSave: "تنظیمات را ذخیره کنید",
    settingsDisconnected: "اول وارد شوید، بعد نام و زبان را عوض کنید.",
    settingsLoading: "در حال بارگذاری حساب…",
    settingsSaving: "در حال ذخیره…",
    settingsSaved: "تنظیمات ذخیره شد.",
    account: "حساب شما",
    signOut: "خروج از حساب",
    signingOut: "در حال خروج…",
    signOutError: "خروج از حساب انجام نشد. دوباره امتحان کنید.",
    chatSignIn: "برای شروع گفت‌وگوی خرید یا دیدن گفت‌وگوهای قبلی وارد شوید.",
    open: "باز",
    working: "در جریان",
    replied: "جواب داده",
    catalog: "کاتالوگ",
    knowledge: "یادداشت‌ها",
    conversations: "گفتگوها",
    leads: "درخواست‌ها",
    overviewEmpty: "اینجا هنوز چیزی از فروشگاه نیست.",
    adminEmpty: "صف مدیریت خالی است.",
  },
  pwa: {
    eyebrow: "نصب سلورا",
    title: "سلورا را به صفحهٔ اصلی اضافه کنید",
    lede: "مثل یک اپ بازش کنید. تمام‌صفحه، با یک ضربه از گوشی.",
    install: "افزودن به صفحهٔ اصلی",
    gotIt: "متوجه شدم",
    later: "الان نه",
    iosStep1Before: "در سافاری روی Share ",
    iosStep1After: " در پایین صفحه بزنید.",
    iosStep2: "به پایین بروید و Add to Home Screen را بزنید.",
    iosStep3: "Add را بزنید. دفعهٔ بعد سلورا تمام‌صفحه باز می‌شود.",
    androidStep1: "منوی مرورگر را باز کنید (⋮).",
    androidStep2: "Install app یا Add to Home screen را انتخاب کنید.",
  },
};

export function getCopy(locale: string): SiteCopy {
  return isLocale(locale) && locale === "fa" ? fa : en;
}

export function pathFor(locale: string, path = ""): string {
  const loc = isLocale(locale) ? locale : "en";
  return path ? `/${loc}/${path}` : `/${loc}`;
}
