import Image from "next/image";
import { AccountForm } from "@/components/account-form";
import { LocaleLink } from "@/components/locale-link";
import { pathFor, type SiteCopy } from "@/content/copy";
import { getHomeCopy } from "@/content/home-copy";
import "@/styles/inner.css";
import "@/styles/account.css";

export function AccountPage({ copy, mode }: { copy: SiteCopy; mode: "login" | "register" }) {
  const t = copy.auth;
  const landing = getHomeCopy(copy.locale);
  const featured = landing.storyProduct;
  const registering = mode === "register";

  return (
    <div className="account">
      <header className="account__header">
        <div className="wrap">
          <a className="skip-link" href="#top">{copy.skip}</a>
          <a className="account__brand" href={pathFor(copy.locale)}>
            <span className="mark" data-mark="arc" aria-hidden="true" />
            {copy.brand}
          </a>
          <LocaleLink locale={copy.locale} />
        </div>
      </header>
      <main className="account__main wrap" id="top" tabIndex={-1} data-enter>
        <div className="account__panel">
          <div className="account__heading">
            <h1>{registering ? t.registerTitle : t.loginTitle}</h1>
            <p>{registering ? t.registerLede : t.loginLede}</p>
          </div>
          <AccountForm copy={copy} mode={mode} />
        </div>
        <aside className="account-preview" aria-label={landing.preview} data-enter-media>
          <Image
            src={featured.image}
            alt={featured.alt}
            fill
            sizes="(max-width: 899px) 1px, (max-width: 1200px) 42vw, 520px"
            unoptimized
          />
          <div className="account-preview__window">
            <div className="account-preview__bar">
              <span className="mark" data-mark="arc" aria-hidden="true" />
              {landing.preview}
            </div>
            <div className="account-preview__thread">
              <p>{landing.ask}</p>
              <p>{landing.answer}</p>
            </div>
          </div>
        </aside>
      </main>
      <footer className="account__footer wrap">
        <a href={pathFor(copy.locale, "privacy")}>{copy.privacy}</a>
        <a href={pathFor(copy.locale, "terms")}>{copy.terms}</a>
        <a href={pathFor(copy.locale, "contact")}>{copy.contactWord}</a>
      </footer>
    </div>
  );
}
