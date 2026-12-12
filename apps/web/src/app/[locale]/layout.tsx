import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { PwaInstall } from "@/components/pwa-install";
import { FloatingSupport } from "@/components/floating-support";
import { ViewportHeight } from "@/components/viewport-height";
import { getCopy } from "@/content/copy";
import { isLocale } from "@/i18n/routing";
import "@/styles/rtl.css";
import "@/styles/motion-app.css";
import "@/styles/support.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#141210",
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const copy = getCopy(locale);
  return {
    title: copy.metaTitle,
    description: copy.metaDescription,
    applicationName: copy.brand,
    manifest: "/manifest.webmanifest",
    appleWebApp: {
      capable: true,
      statusBarStyle: "black-translucent",
      title: copy.brand,
    },
    formatDetection: { telephone: false },
    icons: {
      icon: [
        { url: "/favicon.svg", type: "image/svg+xml" },
        { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
        { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      ],
      apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    },
    openGraph: {
      title: copy.metaTitle,
      description: copy.metaDescription,
      type: "website",
      images: ["/assets/home/scarlet-wool-cape.webp"],
    },
    twitter: { card: "summary_large_image" },
    other: {
      "mobile-web-app-capable": "yes",
    },
  };
}

export function generateStaticParams() {
  return [{ locale: "en" }, { locale: "fa" }];
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const copy = getCopy(locale);
  return (
    <html
      lang={copy.locale}
      dir={copy.dir}
      data-type="software"
      data-radius="round"
      data-ground="sage"
      data-buttons="pill"
      data-motion=""
      suppressHydrationWarning
    >
      <head>
        <meta name="site-kind" content="software" />
        <meta name="page-type" content="software" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Geist:wght@400..700&family=Geist+Mono:wght@400..500&family=Vazirmatn:wght@400;500;700&display=swap" rel="stylesheet" />
        <link rel="stylesheet" href="/assets/system.css" />
        <link rel="stylesheet" href="/assets/ui/cards.css" />
        <link rel="stylesheet" href="/assets/motion/motion.css" />
        <link rel="stylesheet" href="/assets/backgrounds/backgrounds.css" />
        <link rel="stylesheet" href="/assets/layout/layout.css" />
        <link rel="stylesheet" href="/assets/moments/pinned-chapters/moment.css" />
        <link rel="stylesheet" href="/assets/icons/icon.css" />
        <style>{`:root {
  --p-bg: #141210; --p-surface: #211d19; --p-ink: #fbf3e8; --p-muted: #c1b2a1;
  --p-accent: #ff9a61; --p-accent-ink: #241306; --p-action: #ff9a61; --p-action-ink: #241306;
  --p-inv-bg: #141210; --p-inv-surface: #211d19; --p-inv-ink: #fbf3e8; --p-inv-muted: #c1b2a1;
  --p-inv-accent: #ff9a61; --p-inv-accent-ink: #241306; --p-inv-action: #ff9a61; --p-inv-action-ink: #241306;
  --font-display: ${copy.locale === "fa" ? '"Vazirmatn", "Geist", system-ui, sans-serif' : '"Geist", "Vazirmatn", system-ui, sans-serif'};
  --font-text: ${copy.locale === "fa" ? '"Vazirmatn", "Geist", system-ui, sans-serif' : '"Geist", "Vazirmatn", system-ui, sans-serif'};
  --font-mono: "Geist Mono", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace;
  --display-weight: 500;
  --display-tracking: ${copy.locale === "fa" ? "0" : "-0.035em"};
  --display-tracking-xl: ${copy.locale === "fa" ? "0" : "-0.045em"};
}`}</style>
        <link rel="stylesheet" href="/assets/ui/base.css" />
        <link rel="stylesheet" href="/assets/ui/chat/fragment.css" />
        <link rel="stylesheet" href="/assets/ui/window/fragment.css" />
        <link rel="stylesheet" href="/assets/ui/search/fragment.css" />
        <link rel="stylesheet" href="/assets/ui/checklist/fragment.css" />
        <link rel="stylesheet" href="/assets/ui/notify/fragment.css" />
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('m-enter');setTimeout(()=>document.documentElement.classList.add('m-enter-done'),700)" }} />
        <script src="/assets/backgrounds/backgrounds.js" />
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('mo-js');setTimeout(()=>document.documentElement.classList.add('mo-safe'),2500)" }} />
        <link rel="modulepreload" href="/assets/moments/moments.js" />
        <link rel="modulepreload" href="/assets/moments/lib.js" />
        <link rel="modulepreload" href="/assets/moments/pinned-chapters/moment.js" />
      </head>
      <body>
        <ViewportHeight />
        {children}
        <FloatingSupport copy={copy} />
        <PwaInstall copy={copy} />
      </body>
    </html>
  );
}
