import Image from "next/image";
import type { CSSProperties } from "react";
import { ActionBar, SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { pathFor, type SiteCopy } from "@/content/copy";
import { getHomeCopy, type HomeCopy } from "@/content/home-copy";

const chapterIds = ["describe", "refine", "match"] as const;
type Chapter = (typeof chapterIds)[number];
const coatImage = "/assets/home/navy-wool-coat.webp";

function CoatPhoto({ copy, hero = false }: { copy: HomeCopy; hero?: boolean }) {
  return (
    <Image
      src={coatImage}
      alt={copy.productAlt}
      width={800}
      height={1000}
      priority={hero}
      unoptimized
    />
  );
}

function PreviewBar({ brand, label }: { brand: string; label: string }) {
  return (
    <div className="home-preview__bar">
      <span className="home-preview__brand">
        <span className="mark" data-mark="arc" aria-hidden="true" />
        {brand}
      </span>
      <span>{label}</span>
    </div>
  );
}

function ChapterVisual({ chapter, brand, copy }: { chapter: Chapter; brand: string; copy: HomeCopy }) {
  return (
    <figure className="mo-pc__visual home-story__visual">
      {chapter === "match" ? (
        <div className="home-result">
          <div className="home-result__photo"><CoatPhoto copy={copy} /></div>
          <div className="home-result__copy">
            <span className="home-result__source">{copy.productSource}</span>
            <strong>{copy.product}</strong>
            <span>{copy.priceUnknown}</span>
          </div>
        </div>
      ) : (
        <div className="home-preview home-preview--chapter">
          <PreviewBar brand={brand} label={copy.preview} />
          <div className="home-preview__thread">
            {chapter === "describe" ? (
              <>
                <p className="home-message home-message--you">{copy.ask}</p>
                <p className="home-message home-message--reply">{copy.answer}</p>
              </>
            ) : (
              <>
                <p className="home-message home-message--you">{copy.followUp}</p>
                <div className="home-brief">
                  <strong>{copy.brief}</strong>
                  <ul>{copy.criteria.map((criterion) => <li key={criterion}>{criterion}</li>)}</ul>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </figure>
  );
}

export function HomePage({ copy }: { copy: SiteCopy }) {
  const { locale, brand } = copy;
  const landing = getHomeCopy(locale);
  const number = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2 });
  const register = pathFor(locale, "register");

  return (
    <>
      <SiteHeader copy={copy} home />
      <main className="home-main" id="top" tabIndex={-1}>
        <section className="hero home-hero ground-inverse" data-enter aria-labelledby="hero-h">
          <div className="wrap">
            <div className="hero-text home-hero__layout">
              <div className="home-hero__copy">
                <h1 id="hero-h">{landing.title[0]} <span>{landing.title[1]}</span></h1>
                <p className="hero__lead">{landing.description}</p>
                <div className="btn-row">
                  <a className="btn btn--primary" href={register}>{copy.primary}</a>
                  <a className="btn btn--secondary home-hero__watch" href="#conversation">
                    {landing.watch} <span aria-hidden="true">↓</span>
                  </a>
                </div>
              </div>

              <div className="home-hero__art hero__media" data-enter-media>
                <CoatPhoto copy={landing} hero />
                <div className="home-preview home-preview--hero">
                  <PreviewBar brand={brand} label={landing.preview} />
                  <div className="home-preview__thread">
                    <p className="home-message home-message--you">{landing.ask}</p>
                    <p className="home-message home-message--reply">
                      <span className="mark" data-mark="arc" aria-hidden="true" />
                      {landing.answer}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section home-story" id="conversation" data-moment="pinned-chapters" aria-labelledby="conversation-h">
          <div className="wrap mo-pc__grid">
            <div className="mo-pc__text">
              <h2 id="conversation-h">{landing.story.title}</h2>
              <ol className="mo-pc__steps">
                {landing.story.steps.map((step, index) => (
                  <li className="mo-pc__step" key={step.title}>
                    <h3>
                      <span className="home-story__heading">
                        <span className="home-story__number" aria-hidden="true">{number.format(index + 1)}</span>
                        {step.title}
                      </span>
                      <a className="home-story__jump" href={`#${chapterIds[index]}`}>
                        <span className="home-story__number" aria-hidden="true">{number.format(index + 1)}</span>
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
            <span key={id} className="home-story__target" id={id} style={{ "--chapter": index } as CSSProperties} />
          ))}
        </section>

        <section className="section home-shops" id="shops" aria-labelledby="shops-h">
          <div className="wrap grid home-split">
            <div className="span-6 home-shops__column home-section-copy">
              <h2 id="shops-h">{landing.shops.title}</h2>
              <p>{landing.shops.body}</p>
              <a className="link" href={pathFor(locale, "business")}>{landing.shops.link}</a>
              <div className="home-shop-panel" id="sources">
                <div className="home-shop-panel__head">
                  <span className="mark" data-mark="arc" aria-hidden="true" />
                  <h3>{landing.shops.panel}</h3>
                </div>
                <ul>
                  {landing.shops.rows.map((row, index) => (
                    <li key={row.title}>
                      <span className="home-source-icon" data-source={index} aria-hidden="true" />
                      <div><strong>{row.title}</strong><span>{row.detail}</span></div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="span-6 home-faq" id="questions">
              <h3>{landing.faq.title}</h3>
              <div className="home-faq__list">
                {landing.faq.items.map((item, index) => (
                  <details key={item.q} name="home-questions" open={index === 0}>
                    <summary>{item.q}<span aria-hidden="true" /></summary>
                    <div className="home-faq__answer">
                      <p>{item.a}</p>
                      {"link" in item && <a className="link" href={pathFor(locale, "pricing")}>{item.link}</a>}
                    </div>
                  </details>
                ))}
              </div>
              <a className="link" href={pathFor(locale, "contact")}>{landing.faq.link}</a>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter copy={{ ...copy, close: landing.close, footerLede: landing.footerLede }} home />
      <ActionBar copy={copy} />
    </>
  );
}
