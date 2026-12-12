import { pathFor, type SiteCopy } from "@/content/copy";

function anchor(home: boolean, locale: string, href: string) {
  if (href === "#sources") return pathFor(locale, "features");
  if (href === "#contact") return home ? pathFor(locale, "contact") : href;
  if (href.startsWith("#")) return home ? href : `/${locale}${href}`;
  return href;
}

export function SiteFooter({ copy, home, credits }: { copy: SiteCopy; home: boolean; credits?: string }) {
  const locale = copy.locale;
  return (
    <footer className="footer closing footer--dark ground-inverse" id="contact" aria-labelledby="close-h">
      <div className="wrap">
        <div className="closing__cta close--type">
          <div className="section-head">
            <h2 id="close-h">{copy.close.title}</h2>
            <p>{copy.close.line}</p>
          </div>
          <a className="btn btn--primary btn--xl btn--wide" href={pathFor(locale, "register")}>{copy.primary}</a>
        </div>
        <div className="closing__links">
          <div className="grid">
            <div className="span-4 stack-4">
              <a className="nav__logo" href={home ? "#top" : pathFor(locale)}>
                <span className="mark" data-mark="arc" aria-hidden="true" />
                {copy.brand}
              </a>
              <p className="footer__lede">{copy.footerLede}</p>
            </div>
            {copy.columns.map((col) => (
              <div className="span-2 footer__col" key={col.title}>
                <h3>{col.title}</h3>
                <ul>
                  {col.links.map((link) => (
                    <li key={link.label}><a href={anchor(home, locale, link.href)}>{link.label}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="footer__legal">
            <span>© 2026 {copy.brand} &nbsp; <a href={pathFor(locale, "privacy")}>{copy.privacy}</a> &nbsp; <a href={pathFor(locale, "terms")}>{copy.terms}</a></span>
            {credits ? <a className="footer__credits" href="/assets/home/credits.json">{credits}</a> : null}
            <div className="socials" />
          </div>
        </div>
      </div>
    </footer>
  );
}

export function ActionBar({ copy }: { copy: SiteCopy }) {
  return (
    <nav className="actionbar home-actionbar ground-inverse" data-bar="hidden" inert aria-label={copy.locale === "fa" ? "دسترسی سریع" : "Quick actions"}>
      <a className="btn btn--primary" href={pathFor(copy.locale, "register")}>{copy.primary}</a>
    </nav>
  );
}
