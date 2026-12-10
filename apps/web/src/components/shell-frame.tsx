"use client";

import { useEffect, useState } from "react";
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

export function ShellFrame({
  copy,
  current,
  title,
  children,
}: {
  copy: SiteCopy;
  current: (typeof links)[number][0];
  title: string;
  children: React.ReactNode;
}) {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const stored = window.localStorage.getItem("sellora-theme");
    if (stored === "dark" || stored === "light") setTheme(stored);
  }, []);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    window.localStorage.setItem("sellora-theme", next);
  }

  const labels = copy.shell;
  return (
    <div className="shell" data-theme={theme}>
      <a className="skip-link" href="#top">{copy.skip}</a>
      <aside className="shell__side">
        <a className="shell__brand" href={pathFor(copy.locale)}>{copy.brand}</a>
        <nav className="shell__nav" aria-label="Main">
          {links.map(([key, href]) => (
            <a key={key} href={pathFor(copy.locale, href)} aria-current={current === key ? "page" : undefined}>
              {labels[key]}
            </a>
          ))}
        </nav>
        <button className="shell__theme" type="button" aria-pressed={theme === "dark"} onClick={toggle}>
          {theme === "dark" ? labels.themeLight : labels.themeDark}
        </button>
      </aside>
      <div className="shell__main" id="top">
        <h1>{title}</h1>
        {children}
      </div>
    </div>
  );
}
