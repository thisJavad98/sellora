import { pathFor, type SiteCopy } from "@/content/copy";

function anchor(home: boolean, locale: string, href: string) {
  if (href === "#contact") return "#contact";
  if (href.startsWith("#")) return home ? href : `/${locale}${href}`;
  return href;
}

export function SiteHeader({ copy, home }: { copy: SiteCopy; home: boolean }) {
  const locale = copy.locale;
  return (
    <header className="nav nav--centre">
      <div className="wrap nav__bar">
        <a className="skip-link" href="#top">{copy.skip}</a>
        <a className="nav__logo" href={home ? "#top" : pathFor(locale)}>
          <span className="mark" data-mark="arc" aria-hidden="true" />
          {copy.brand}
        </a>
        <nav className="nav__links" aria-label="Main">
          <div className="nav__item">
            <a className="nav__link" href={anchor(home, locale, "#conversation")}>
              {copy.nav.product}
              <svg className="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </a>
            <div className="nav__menu">
              <div className="wrap grid">
                {copy.menuGroups.map((group) => (
                  <div className="menu-col span-3" key={group.label}>
                    <p className="t-label">{group.label}</p>
                    {group.items.map((item) => (
                      <a href={anchor(home, locale, item.href)} key={item.title}>
                        {item.title}
                        <span>{item.line}</span>
                      </a>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="nav__item"><a className="nav__link" href={anchor(home, locale, "#sources")}>{copy.nav.sources}</a></div>
          <div className="nav__item"><a className="nav__link" href={anchor(home, locale, "#shops")}>{copy.nav.shops}</a></div>
          <div className="nav__item"><a className="nav__link" href={anchor(home, locale, "#questions")}>{copy.nav.questions}</a></div>
        </nav>
        <div className="nav__actions">
          <a className="nav__link" href={pathFor(locale, "login")}>{copy.signIn}</a>
          <a className="btn btn--primary" href={pathFor(locale, "register")}>{copy.primary}</a>
        </div>
        <button className="nav__toggle" type="button" aria-expanded="false" aria-label={copy.menu}>
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h14M2 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
        </button>
      </div>
    </header>
  );
}
