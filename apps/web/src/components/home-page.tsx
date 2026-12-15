import Image from "next/image";
import type { CSSProperties } from "react";
import { ActionBar, SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { DealsSection } from "@/components/deals-section";
import { SpatialCloset } from "@/components/spatial-closet";
import { pathFor, type SiteCopy } from "@/content/copy";
import { getHomeCopy, type HomeCopy } from "@/content/home-copy";

const chapterIds = ["describe", "refine", "match"] as const;
type Chapter = (typeof chapterIds)[number];

function ProductPhoto({
  src,
  alt,
}: {
  src: string;
  alt: string;
}) {
  return (
    <Image
      src={src}
      alt={alt}
      width={900}
      height={1350}
      unoptimized
    />
  );
}

function BriefCard({ brand, copy }: { brand: string; copy: HomeCopy }) {
  return (
    <div className="home-brief-card">
      <div className="home-brief-card__bar">
        <span className="home-brief-card__brand">
          <span className="mark" data-mark="arc" aria-hidden="true" />
          {brand}
        </span>
        <span>{copy.preview}</span>
      </div>
      <div className="home-brief-card__body">
        <strong>{copy.brief}</strong>
        <ul>
          {copy.criteria.map((criterion) => (
            <li key={criterion}>{criterion}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function MatchCard({ copy }: { copy: HomeCopy }) {
  const coat = copy.storyProduct;
  return (
    <article className="home-match">
      <div className="home-match__photo">
        <ProductPhoto src={coat.image} alt={coat.alt} />
      </div>
      <div className="home-match__copy">
        <span className="home-match__source">{coat.source}</span>
        <strong>{coat.name}</strong>
        <span>{copy.priceUnknown}</span>
      </div>
    </article>
  );
}

function ChapterVisual({ chapter, brand, copy }: { chapter: Chapter; brand: string; copy: HomeCopy }) {
  return (
    <figure className="mo-pc__visual home-story__visual">
      {chapter === "match" ? (
        <MatchCard copy={copy} />
      ) : chapter === "refine" ? (
        <BriefCard brand={brand} copy={copy} />
      ) : (
        <div className="home-ask-card">
          <p className="home-ask-card__you">{copy.ask}</p>
          <p className="home-ask-card__reply">
            <span className="mark" data-mark="arc" aria-hidden="true" />
            {copy.answer}
          </p>
        </div>
      )}
    </figure>
  );
}

export function HomePage({ copy }: { copy: SiteCopy }) {
  const { locale, brand } = copy;
  const landing = getHomeCopy(locale);
  const register = pathFor(locale, "register");

  return (
    <>
      <SiteHeader copy={copy} home />
      <main className="home-main" id="top" tabIndex={-1}>
        <section className="hero home-hero" data-enter aria-labelledby="home-h">
          <div className="wrap">
            <div className="home-hero__intro">
              <h1 id="home-h" data-enter-whole>
                {landing.title[0]} <span>{landing.title[1]}</span>
              </h1>
              <div className="home-hero__actions">
                <p>{landing.intro}</p>
                <a className="btn btn--primary" href={register}>{copy.primary}</a>
                <a className="btn btn--secondary" href="#conversation">{landing.closet.seeHow}</a>
              </div>
            </div>
            <div id="catalog">
              <SpatialCloset locale={locale} copy={landing.closet} ask={landing.ask} answer={landing.answer} />
            </div>
          </div>
        </section>

        <section
          className="section home-story"
          id="conversation"
          data-moment="pinned-chapters"
          aria-labelledby="conversation-h"
        >
          <div className="wrap mo-pc__grid">
            <div className="mo-pc__text">
              <h2 id="conversation-h">{landing.story.title}</h2>
              <ol className="mo-pc__steps">
                {landing.story.steps.map((step, index) => (
                  <li className="mo-pc__step" key={step.title}>
                    <h3>
                      <span className="home-story__heading">{step.title}</span>
                      <a className="home-story__jump" href={`#${chapterIds[index]}`}>
                        {step.title}
                      </a>
                    </h3>
                    <p>{step.line}</p>
                    <ChapterVisual chapter={chapterIds[index]} brand={brand} copy={landing} />
                  </li>
                ))}
              </ol>
            </div>
            <div className="mo-pc__visuals home-story__screen" />
          </div>
          {chapterIds.map((id, index) => (
            <span
              key={id}
              className="home-story__target"
              id={id}
              style={{ "--chapter": index } as CSSProperties}
            />
          ))}
        </section>

        <section className="section home-deals" id="deals" aria-labelledby="deals-h">
          <div className="wrap home-deals__wrap">
            <header className="home-deals__head">
              <h2 id="deals-h">{landing.deals.title}</h2>
              <p>{landing.deals.body}</p>
            </header>
            <DealsSection locale={locale} copy={landing.deals} />
          </div>
        </section>

        <section className="section home-shops" aria-labelledby="questions-h">
          <div className="wrap home-shops__strip">
            <div className="home-faq" id="questions">
              <h2 id="questions-h">{landing.faq.title}</h2>
              <div className="home-faq__list">
                {landing.faq.items.map((item, index) => (
                  <details key={item.q} name="home-questions" open={index === 0}>
                    <summary>
                      {item.q}
                      <span aria-hidden="true" />
                    </summary>
                    <div className="home-faq__answer">
                      <p>{item.a}</p>
                      {"link" in item && (
                        <a className="link" href={pathFor(locale, "pricing")}>
                          {item.link}
                        </a>
                      )}
                    </div>
                  </details>
                ))}
              </div>
              <a className="link" href={pathFor(locale, "contact")}>
                {landing.faq.link}
              </a>
            </div>
            <aside className="home-shops__copy" id="shops" aria-labelledby="shops-h">
              <h3 id="shops-h">{landing.shops.title}</h3>
              <p>{landing.shops.body}</p>
              <a className="link" href={pathFor(locale, "business")}>
                {landing.shops.link}
              </a>
            </aside>
          </div>
        </section>
      </main>
      <SiteFooter
        copy={{ ...copy, close: landing.close, footerLede: landing.footerLede }}
        credits={landing.photoCredits}
        home
      />
      <ActionBar copy={copy} />
    </>
  );
}
