"use client";

import { useEffect, useState } from "react";
import { LocaleLink } from "@/components/locale-link";
import { pathFor, type SiteCopy } from "@/content/copy";
import { getHomeCopy } from "@/content/home-copy";
import { api } from "@/lib/api";

type Identity = { name?: string; email?: string };

function anchor(home: boolean, locale: string, href: string) {
  if (href === "#sources") return pathFor(locale, "features");
  if (href === "#contact") return "#contact";
  if (href.startsWith("#")) return home ? href : `/${locale}${href}`;
  return href;
}

export function SiteHeader({ copy, home }: { copy: SiteCopy; home: boolean }) {
  const locale = copy.locale;
  const landing = getHomeCopy(locale);
  const [identity, setIdentity] = useState<Identity | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    let active = true;
    void api("/api/v1/auth/me").then(async (response) => {
      if (!active) return;
      if (response.ok) {
        const body = await response.json() as { user?: Identity } & Identity;
        setIdentity(body.user ?? body);
      }
    }).catch(() => undefined).finally(() => { if (active) setChecked(true); });
    return () => { active = false; };
  }, []);

  return (
    <header className={home ? "nav nav--centre site-nav home-nav" : "nav nav--centre site-nav"}>
      <div className="wrap nav__bar">
        <a className="skip-link" href="#top">{copy.skip}</a>
        <a className="nav__logo" href={home ? "#top" : pathFor(locale)}>
          <span className="mark" data-mark="arc" aria-hidden="true" />
          {copy.brand}
        </a>
        <nav className="nav__links" id="site-nav-links" aria-label={landing.navigation}>
          {home ? (
            ["#catalog", "#conversation", "#deals", "#reviews", "#questions"].map((href, index) => (
              <div className="nav__item" key={href}><a className="nav__link" href={href}>{landing.menu[index]}</a></div>
            ))
          ) : (
            <>
              <div className="nav__item"><a className="nav__link" href={anchor(home, locale, "#conversation")}>{copy.nav.product}</a></div>
              <div className="nav__item"><a className="nav__link" href={anchor(home, locale, "#sources")}>{copy.nav.sources}</a></div>
              <div className="nav__item"><a className="nav__link" href={anchor(home, locale, "#shops")}>{copy.nav.shops}</a></div>
              <div className="nav__item"><a className="nav__link" href={anchor(home, locale, "#questions")}>{copy.nav.questions}</a></div>
            </>
          )}
        </nav>
        <div className="nav__actions">
          <LocaleLink locale={locale} />
          {checked && identity ? (
            <a className="nav__link nav__account" href={pathFor(locale, "settings")} aria-label={locale === "fa" ? `حساب کاربری ${identity.name || identity.email || ""}` : `Account ${identity.name || identity.email || ""}`}>
              <span className="nav__avatar" aria-hidden="true">{(identity.name || identity.email || copy.brand).slice(0, 1).toLocaleUpperCase(locale)}</span>
              <span className="nav__account-name" dir="auto">{identity.name || (locale === "fa" ? "حساب من" : "My account")}</span>
            </a>
          ) : checked ? <>
            <a className="nav__link nav__sign-in" href={pathFor(locale, "login")}>{copy.signIn}</a>
            <a className="btn btn--primary" href={pathFor(locale, "register")}>{copy.primary}</a>
          </> : <span className="nav__auth-skeleton" aria-hidden="true" />}
        </div>
        <button className="nav__toggle" type="button" aria-controls="site-nav-links" aria-expanded="false" aria-label={copy.menu}>
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h14M2 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
        </button>
      </div>
    </header>
  );
}
