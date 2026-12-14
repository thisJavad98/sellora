"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LocaleLink } from "@/components/locale-link";
import { pathFor, type SiteCopy } from "@/content/copy";
import { api } from "@/lib/api";
import "@/styles/shell.css";

const links = [
  ["chat", "chat"],
  ["discover", "discover"],
  ["saved", "saved"],
  ["settings", "settings"],
  ["overview", "business/overview"],
  ["admin", "admin"],
] as const;

type NavKey = (typeof links)[number][0];

const themeClasses = {
  light: "tw:[--p-bg:#f7f3ed] tw:[--p-surface:#fffdfa] tw:[--p-ink:#211a16] tw:[--p-muted:#685b52] tw:[--p-accent:#a44a24] tw:[--p-accent-ink:#fff] tw:[--p-action:#8f3514] tw:[--p-action-ink:#fff] tw:[--bg:var(--p-bg)] tw:[--surface:var(--p-surface)] tw:[--ink:var(--p-ink)] tw:[--muted:var(--p-muted)] tw:[--accent:var(--p-accent)] tw:[--accent-ink:var(--p-accent-ink)] tw:[--action:var(--p-action)] tw:[--action-ink:var(--p-action-ink)] tw:[--card:var(--p-surface)] tw:[--line:color-mix(in_oklab,var(--ink)_11%,transparent)] tw:[--line-strong:color-mix(in_oklab,var(--ink)_20%,transparent)]",
  dark: "tw:[--p-bg:#171411] tw:[--p-surface:#211d19] tw:[--p-ink:#fbf3e8] tw:[--p-muted:#c1b2a1] tw:[--p-accent:#ff9a61] tw:[--p-accent-ink:#241306] tw:[--p-action:#ff9a61] tw:[--p-action-ink:#241306] tw:[--bg:var(--p-bg)] tw:[--surface:var(--p-surface)] tw:[--ink:var(--p-ink)] tw:[--muted:var(--p-muted)] tw:[--accent:var(--p-accent)] tw:[--accent-ink:var(--p-accent-ink)] tw:[--action:var(--p-action)] tw:[--action-ink:var(--p-action-ink)] tw:[--card:var(--p-surface)] tw:[--line:color-mix(in_oklab,var(--ink)_11%,transparent)] tw:[--line-strong:color-mix(in_oklab,var(--ink)_20%,transparent)]",
} as const;

function NavIcon({ name }: { name: NavKey }) {
  const props = {
    width: 18,
    height: 18,
    viewBox: "0 0 20 20",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
    className: "shell__icon",
  };
  switch (name) {
    case "chat":
      return (
        <svg {...props}>
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h7A2.5 2.5 0 0 1 16 5.5v5A2.5 2.5 0 0 1 13.5 13H9l-3.5 3v-3H6.5A2.5 2.5 0 0 1 4 10.5v-5Z" />
        </svg>
      );
    case "discover":
      return (
        <svg {...props}>
          <circle cx="10" cy="10" r="7" />
          <path d="m12.8 7.2-1.6 4-4 1.6 1.6-4 4-1.6Z" />
        </svg>
      );
    case "saved":
      return (
        <svg {...props}>
          <path d="M5.5 3.5h9a1 1 0 0 1 1 1v12L10 13.2 4.5 16.5v-12a1 1 0 0 1 1-1Z" />
        </svg>
      );
    case "settings":
      return (
        <svg {...props}>
          <circle cx="10" cy="10" r="2.75" />
          <path d="M10 3v1.8M10 15.2V17M3 10h1.8M15.2 10H17M5.1 5.1l1.3 1.3M13.6 13.6l1.3 1.3M14.9 5.1l-1.3 1.3M6.4 13.6l-1.3 1.3" />
        </svg>
      );
    case "overview":
      return (
        <svg {...props}>
          <rect x="3.5" y="3.5" width="5.5" height="5.5" rx="1.2" />
          <rect x="11" y="3.5" width="5.5" height="5.5" rx="1.2" />
          <rect x="3.5" y="11" width="5.5" height="5.5" rx="1.2" />
          <rect x="11" y="11" width="5.5" height="5.5" rx="1.2" />
        </svg>
      );
    case "admin":
      return (
        <svg {...props}>
          <path d="M10 3 16 5.5v4.3c0 3.4-2.4 6-6 7.2-3.6-1.2-6-3.8-6-7.2V5.5L10 3Z" />
        </svg>
      );
  }
}

export function ShellFrame({
  copy,
  children,
}: {
  copy: SiteCopy;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const current = links.find(([, href]) => pathFor(copy.locale, href) === pathname)?.[0] ?? "chat";
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [signedIn, setSignedIn] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const stored = window.localStorage.getItem("sellora-theme");
    if (stored === "dark" || stored === "light") setTheme(stored);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    api("/api/v1/auth/me", { cache: "no-store", signal: controller.signal })
      .then((response) => {
        if (!controller.signal.aborted) setSignedIn(response.ok);
      })
      .catch(() => {
        if (!controller.signal.aborted) setSignedIn(false);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0, behavior: "instant" });
    const nav = navRef.current;
    const active = nav?.querySelector('[aria-current="page"]');
    if (!nav || !active || nav.scrollWidth <= nav.clientWidth) return;
    const bounds = nav.getBoundingClientRect();
    const item = active.getBoundingClientRect();
    if (item.right > bounds.right) nav.scrollBy({ left: item.right - bounds.right });
    if (item.left < bounds.left) nav.scrollBy({ left: item.left - bounds.left });
  }, [current]);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    window.localStorage.setItem("sellora-theme", next);
  }

  async function signOut() {
    if (signingOut) return;
    setSigningOut(true);
    setSignOutError(false);
    try {
      const response = await api("/api/v1/auth/logout", { method: "POST" });
      if (response.ok || response.status === 401) {
        window.location.replace(pathFor(copy.locale, "login"));
        return;
      }
    } catch {
      // Keep the action available for a retry when the connection returns.
    }
    setSignOutError(true);
    setSigningOut(false);
    mainRef.current?.scrollTo({ top: 0, behavior: "instant" });
  }

  const labels = copy.shell;
  return (
    <div className={`shell tw:h-[var(--app-height,100dvh)] tw:overflow-hidden ${themeClasses[theme]}`} data-theme={theme} data-view={current}>
      <a className="skip-link" href="#top">{copy.skip}</a>
      <aside className="shell__side tw:overflow-y-auto">
        <a className="shell__brand" href={pathFor(copy.locale)}>
          <span className="mark" data-mark="arc" aria-hidden="true" />
          {copy.brand}
        </a>
        <nav ref={navRef} className="shell__nav" aria-label={copy.locale === "fa" ? "منوی اصلی" : "Main navigation"}>
          <span className="shell__group-label">{copy.locale === "fa" ? "خرید" : "Shopping"}</span>
          {links.slice(0, 4).map(([key, href]) => (
            <Link key={key} href={pathFor(copy.locale, href)} aria-current={current === key ? "page" : undefined} scroll={false}>
              <NavIcon name={key} />
              <span>{labels[key]}</span>
            </Link>
          ))}
          <span className="shell__group-label">{copy.locale === "fa" ? "مدیریت" : "Workspace"}</span>
          {links.slice(4).map(([key, href]) => (
            <Link key={key} href={pathFor(copy.locale, href)} aria-current={current === key ? "page" : undefined} scroll={false}>
              <NavIcon name={key} />
              <span>{labels[key]}</span>
            </Link>
          ))}
        </nav>
        <div className="shell__foot tw:shrink-0">
          <LocaleLink locale={copy.locale} />
          <button
            className="shell__theme"
            type="button"
            aria-label={theme === "dark" ? labels.themeLight : labels.themeDark}
            onClick={toggle}
          >
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {theme === "dark" ? (
                <>
                  <circle cx="10" cy="10" r="3.5" />
                  <path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M15.3 4.7l-1.4 1.4M6.1 13.9l-1.4 1.4" />
                </>
              ) : (
                <path d="M15.5 11.8A6 6 0 0 1 8.2 4.5a6 6 0 1 0 7.3 7.3Z" />
              )}
            </svg>
            <span className="tw:max-[801px]:sr-only">{theme === "dark" ? labels.themeLight : labels.themeDark}</span>
          </button>
          {signedIn && (
            <button
              type="button"
              className="tw:inline-flex tw:min-h-11 tw:min-w-11 tw:cursor-pointer tw:items-center tw:gap-2.5 tw:rounded-xl tw:border tw:border-[color-mix(in_oklab,var(--p-action)_35%,transparent)] tw:bg-[color-mix(in_oklab,var(--p-action)_8%,transparent)] tw:px-3 tw:text-start tw:font-(family-name:--font-text) tw:text-sm tw:font-medium tw:text-(--p-action) tw:transition-colors tw:hover:border-(--p-action) tw:hover:bg-[color-mix(in_oklab,var(--p-action)_14%,transparent)] tw:focus-visible:outline-2 tw:focus-visible:outline-offset-2 tw:focus-visible:outline-(--p-action) tw:disabled:cursor-wait tw:disabled:opacity-65 tw:max-[801px]:justify-center tw:max-[801px]:px-2"
              aria-label={signingOut ? labels.signingOut : labels.signOut}
              title={signingOut ? labels.signingOut : labels.signOut}
              disabled={signingOut}
              onClick={signOut}
            >
              <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="tw:shrink-0 tw:rtl:-scale-x-100">
                <path d="M8 3H4v14h4m1-7h8m-3-3 3 3-3 3" />
              </svg>
              <span className="tw:max-[801px]:sr-only">{signingOut ? labels.signingOut : labels.signOut}</span>
            </button>
          )}
        </div>
      </aside>
      <main ref={mainRef} className="shell__main tw:min-h-0 tw:overflow-y-auto tw:overscroll-y-contain" id="top" tabIndex={-1}>
        <div className="shell__inner tw:mx-auto">
          <header className="shell__head">
            <h1>{labels[current]}</h1>
          </header>
          {signOutError && (
            <p className="tw:mb-4 tw:flex tw:items-start tw:gap-3 tw:rounded-xl tw:border tw:border-[color-mix(in_oklab,#b42318_32%,transparent)] tw:bg-[color-mix(in_oklab,#b42318_8%,var(--p-bg))] tw:px-4 tw:py-3 tw:text-sm tw:text-(--p-ink)" role="alert">
              <span className="tw:mt-0.5 tw:grid tw:size-5 tw:shrink-0 tw:place-items-center tw:rounded-full tw:bg-[color-mix(in_oklab,#b42318_14%,transparent)] tw:text-xs tw:font-bold tw:text-[#b42318]" aria-hidden="true">!</span>
              {labels.signOutError}
            </p>
          )}
          {children}
        </div>
      </main>
    </div>
  );
}
