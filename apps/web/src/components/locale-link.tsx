"use client";

import { usePathname } from "next/navigation";

export function LocaleLink({ locale }: { locale: "en" | "fa" }) {
  const path = usePathname() || `/${locale}`;
  const other = locale === "fa" ? "en" : "fa";
  const next = path.startsWith(`/${locale}`) ? `/${other}${path.slice(locale.length + 1)}` : `/${other}`;
  return (
    <a className="locale-link" href={next || `/${other}`} lang={other} hrefLang={other}>
      {other === "fa" ? "فارسی" : "English"}
    </a>
  );
}
