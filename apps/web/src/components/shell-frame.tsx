"use client";

import { useEffect, useRef, useState } from "react";
import { LocaleLink } from "@/components/locale-link";
import { pathFor, type SiteCopy } from "@/content/copy";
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
  current,
  title,
  children,
}: {
  copy: SiteCopy;
  current: NavKey;
  title: string;
  children: React.ReactNode;
}) {
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const stored = window.localStorage.getItem("sellora-theme");
    if (stored === "dark" || stored === "light") setTheme(stored);
  }, []);

  useEffect(() => {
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

  const labels = copy.shell;
  return (
    <div className="shell" data-theme={theme} data-view={current}>
      <a className="skip-link" href="#top">{copy.skip}</a>
      <aside className="shell__side">
        <a className="shell__brand" href={pathFor(copy.locale)}>
          <span className="mark" data-mark="arc" aria-hidden="true" />
          {copy.brand}
        </a>
        <nav ref={navRef} className="shell__nav" aria-label={copy.locale === "fa" ? "منوی اصلی" : "Main navigation"}>
          <span className="shell__group-label">{copy.locale === "fa" ? "خرید" : "Shopping"}</span>
          {links.slice(0, 4).map(([key, href]) => (
            <a key={key} href={pathFor(copy.locale, href)} aria-current={current === key ? "page" : undefined}>
              <NavIcon name={key} />
              <span>{labels[key]}</span>
            </a>
          ))}
          <span className="shell__group-label">{copy.locale === "fa" ? "مدیریت" : "Workspace"}</span>
          {links.slice(4).map(([key, href]) => (
            <a key={key} href={pathFor(copy.locale, href)} aria-current={current === key ? "page" : undefined}>
              <NavIcon name={key} />
              <span>{labels[key]}</span>
            </a>
          ))}
        </nav>
        <div className="shell__foot">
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
            <span>{theme === "dark" ? labels.themeLight : labels.themeDark}</span>
          </button>
        </div>
      </aside>
      <main className="shell__main" id="top" tabIndex={-1}>
        <div className="shell__inner">
          <header className="shell__head">
            <h1>{title}</h1>
          </header>
          {children}
        </div>
      </main>
    </div>
  );
}
