import { ActionBar, SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import type { SiteCopy } from "@/content/copy";

const asks = [
  ["You", "Navy wool coat for cold rain", "Open"],
  ["You", "Linen shirt for a warm evening", "Working"],
  ["You", "Leather bag with a long strap", "Replied"],
  ["Shop", "Wool scarf from the catalog", "Open"],
  ["You", "Navy knit under a coat", "Working"],
  ["You", "Rain boots in a dark colour", "Open"],
  ["Shop", "Reel of a navy coat", "Replied"],
  ["You", "Cotton trousers for travel", "Open"],
  ["You", "Wool hat for cold rain", "Working"],
  ["Shop", "Second coat from the catalog", "Open"],
] as const;

export function HomePage({ copy }: { copy: SiteCopy }) {
  const h = copy.hero;
  return (
    <>
      <SiteHeader copy={copy} home />
      <main id="top">
        <section className="hero hero--centred" data-enter aria-labelledby="hero-h">
          <div className="wrap">
            <div className="hero-text">
              <div className="hero__c">
                <h1 id="hero-h" aria-label={h.title}>
                  <span className="ly-mark" aria-hidden="true" /> {h.title}
                </h1>
                <p className="hero__lead">{h.lead}</p>
                <div className="btn-row">
                  <a className="btn btn--primary" href={`/${copy.locale}/register`}>{copy.primary}</a>
                  <a className="btn btn--secondary" href="#conversation">{copy.secondary}</a>
                </div>
              </div>
              <div
                className="hero__window"
                data-fx="gradient-mesh"
                data-fx-seed="11"
                data-fx-params='{"speed":0}'
                role="img"
                aria-label={h.windowLabel}
              >
                <div className="ly-piece d-win" aria-hidden="true">
                  <div className="d-win__bar">
                    <span className="d-win__dots"><i /><i /><i /></span>
                    <b>{copy.brand}</b>
                  </div>
                  <div className="d-chat" data-ly-steps="900">
                    <div className="d-msg d-msg--me">{h.ask}</div>
                    <div className="d-tool" data-step>{h.tool}</div>
                    <div className="d-msg d-msg--bot" data-step>{h.answer}<small>{h.note}</small></div>
                    <div className="acts" data-step><span>{h.open}</span><span>{h.save}</span></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="conversation" aria-labelledby="conversation-h">
          <div className="wrap">
            <div className="grid">
              <h2 className="span-5" id="conversation-h">{copy.conversation.title}</h2>
              <p className="span-6 start-7 muted">
                {copy.conversation.body} <a className="link" href="#sources">{copy.conversation.link}</a>
              </p>
            </div>
            <div className="ui app fill" role="img" aria-label={copy.conversation.frameLabel} data-ui-pause-host>
              <div className="app__pane app__pane--list">
                <div className="ui ui-panel ui-win" data-ui="window" data-open="Open" data-work="Working" data-done="Replied">
                  <div className="ui-win__bar">
                    <span className="ui-dots" aria-hidden="true"><i /><i /><i /></span>
                    <span className="ui-win__crumb"><b>{copy.brand}</b></span>
                    <span className="ui-spacer" />
                    <span className="ui-win__search" aria-hidden="true">
                      <svg className="ui-icon" viewBox="0 0 16 16"><circle cx="7" cy="7" r="4.5" /><path d="m10.5 10.5 3 3" /></svg>
                      <span className="ui-win__ph">Search</span>
                    </span>
                  </div>
                  <div className="ui-win__body">
                    <nav className="ui-win__side" aria-hidden="true">
                      <span className="ui-win__nav is-on">Asks</span>
                      <span className="ui-win__nav">Yours</span>
                      <span className="ui-win__nav">Shops</span>
                      <span className="ui-win__nav">Saved</span>
                      <span className="ui-win__label">Sources</span>
                      <span className="ui-win__nav"><span className="ui-win__hash">#</span>Catalog</span>
                      <span className="ui-win__nav"><span className="ui-win__hash">#</span>Reels</span>
                    </nav>
                    <div className="ui-win__main">
                      <div className="ui-win__cols" aria-hidden="true"><span>Who</span><span>Ask</span><span>Status</span><span>Age</span></div>
                      <ul className="ui-win__rows">
                        {asks.map(([who, sub, status], i) => (
                          <li className="ui-win__row" data-row key={sub}>
                            <span className="ui-avatar" data-tone={String((i % 5) + 1)}>{who.slice(0, 1)}</span>
                            <span className="ui-win__who">{who}</span>
                            <span className="ui-win__sub">{sub}</span>
                            <span className={`ui-win__st${status === "Replied" ? " is-done" : ""}`} data-st>{status}</span>
                            <span className="ui-win__age">{i + 1}m</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
              <div className="app__pane app__pane--open" data-ui-loop>
                <div className="ui ui-panel ui-chat" data-ui="chat">
                  <div className="ui-head">
                    <span className="ui-agent" aria-hidden="true" />
                    <div className="ui-title">{copy.brand}</div>
                    <span className="ui-chat__online">Reading</span>
                    <span className="ui-spacer" />
                  </div>
                  <div className="ui-chat__body">
                    <div className="ui-chat__day">Today</div>
                    <div className="ui-msg ui-msg--me" data-chat-q>
                      <span className="ui-msg__text">{h.ask}</span>
                    </div>
                    <div className="ui-msg ui-msg--bot" data-chat-a>
                      <span className="ui-agent ui-msg__av" aria-hidden="true" />
                      <span className="ui-msg__col">
                        <span className="ui-chat__answer">{h.chatAnswer}</span>
                        <span className="ui-chat__srcs">
                          <span className="ui-chat__src">Open the source</span>
                          <span className="ui-chat__src">Price unknown</span>
                        </span>
                      </span>
                    </div>
                    <div className="sellora-cards">
                      <article className="sellora-card">
                        <h3>Navy wool coat</h3>
                        <p>Source on the card</p>
                        <a href="#source-coat">Open the source</a>
                      </article>
                      <article className="sellora-card">
                        <h3>Navy rain coat</h3>
                        <p>Unknown</p>
                        <span>Price unknown</span>
                      </article>
                    </div>
                  </div>
                  <div className="ui-chat__input">
                    <span className="ui-chat__ph">Write a message</span>
                    <span className="ui-chat__send" aria-hidden="true">
                      <svg viewBox="0 0 16 16" width="14" height="14"><path d="M8 13V3.5M3.8 7.5 8 3.3l4.2 4.2" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="sources" aria-labelledby="sources-h">
          <div className="wrap">
            <div className="section-head">
              <h2 id="sources-h">{copy.sources.title}</h2>
              <p className="muted">{copy.sources.body}</p>
            </div>
            <div className="grid">
              <article className="card card--open card--row span-4">
                <span className="step-num">1</span>
                <h3>{copy.sources.steps[0].title}</h3>
                <p>{copy.sources.steps[0].line}</p>
                <div className="panel" data-fx="painterly-landscape" data-fx-seed="21" data-fx-params='{"drift":0}' data-ui-loop>
                  <div className="stage stage--fade-b">
                    <div className="ui ui-panel ui-search at-rise fit" data-ui="search" style={{ ["--fit-max" as string]: "280px", ["--ax" as string]: "max(24px, 50% - 140px)", ["--ay" as string]: "28px" }}>
                      <div className="ui-search__field">
                        <svg className="ui-icon" viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5" /><path d="m10.5 10.5 3 3" /></svg>
                        <span className="ui-search__q"><span data-search-q>navy wool coat</span><i className="ui-search__caret" /></span>
                      </div>
                      <div className="ui-search__group">Products</div>
                      <ul className="ui-search__list" data-search-list>
                        <li className="ui-search__row is-sel"><span className="ui-search__t"><b>Navy</b> wool coat</span><span className="ui-search__m">Site</span></li>
                        <li className="ui-search__row"><span className="ui-search__t">Wool <b>coat</b> in the catalog</span><span className="ui-search__m">Catalog</span></li>
                        <li className="ui-search__row"><span className="ui-search__t"><b>Navy</b> coat on a Reel</span><span className="ui-search__m">Reel</span></li>
                      </ul>
                    </div>
                  </div>
                </div>
              </article>
              <article className="card card--open card--row span-4">
                <span className="step-num">2</span>
                <h3>{copy.sources.steps[1].title}</h3>
                <p>{copy.sources.steps[1].line}</p>
                <div className="panel" data-fx="painterly-landscape" data-fx-seed="34" data-fx-params='{"drift":0}'>
                  <div className="stage stage--fade-b">
                    <div className="ui ui-panel ui-checks at-rise fit" data-ui="checklist" data-ui-still style={{ ["--fit-max" as string]: "280px", ["--ay" as string]: "calc(100% - 168px)", ["--ay-sm" as string]: "calc(100% - 150px)" }}>
                      <div className="ui-checks__head">
                        <div className="ui-title">Read the card</div>
                        <span className="ui-spacer" />
                        <div className="ui-meta" data-checks-count>2 of 5</div>
                      </div>
                      <div className="ui-checks__bar"><i data-checks-bar style={{ ["--k" as string]: "0.4" }} /></div>
                      <ul className="ui-checks__list">
                        <li className="ui-check is-done"><span className="ui-check__box"><svg viewBox="0 0 16 16"><path d="m4.5 8.2 2.3 2.3 4.7-5" /></svg></span><span className="ui-check__label">Source link kept</span></li>
                        <li className="ui-check is-done"><span className="ui-check__box"><svg viewBox="0 0 16 16"><path d="m4.5 8.2 2.3 2.3 4.7-5" /></svg></span><span className="ui-check__label">Page was read</span></li>
                        <li className="ui-check"><span className="ui-check__box"><svg viewBox="0 0 16 16"><path d="m4.5 8.2 2.3 2.3 4.7-5" /></svg></span><span className="ui-check__label">Price left unknown</span></li>
                        <li className="ui-check"><span className="ui-check__box"><svg viewBox="0 0 16 16"><path d="m4.5 8.2 2.3 2.3 4.7-5" /></svg></span><span className="ui-check__label">Catalog checked</span></li>
                        <li className="ui-check"><span className="ui-check__box"><svg viewBox="0 0 16 16"><path d="m4.5 8.2 2.3 2.3 4.7-5" /></svg></span><span className="ui-check__label">Reel was allowed</span></li>
                      </ul>
                    </div>
                  </div>
                </div>
              </article>
              <article className="card card--open card--row span-4" id="source-coat">
                <span className="step-num">3</span>
                <h3>{copy.sources.steps[2].title}</h3>
                <p>{copy.sources.steps[2].line}</p>
                <div className="panel" data-fx="painterly-landscape" data-fx-seed="55" data-fx-params='{"drift":0}'>
                  <div className="stage stage--fade-b">
                    <div className="ui ui-notify at-rise fit" data-ui="notify" data-ui-still style={{ ["--fit-max" as string]: "300px", ["--ay" as string]: "calc(100% - 160px)", ["--ay-sm" as string]: "calc(100% - 140px)" }}>
                      <ul className="ui-notify__list" data-notify-list>
                        <li className="ui-note"><span className="ui-note__text"><span className="ui-note__title">Source link kept</span><span className="ui-note__body">Navy wool coat, from the page</span></span></li>
                        <li className="ui-note"><span className="ui-note__text"><span className="ui-note__title">Price left unknown</span><span className="ui-note__body">The page did not show one</span></span></li>
                        <li className="ui-note"><span className="ui-note__text"><span className="ui-note__title">Reel was allowed</span><span className="ui-note__body">The shop may use this Reel</span></span></li>
                      </ul>
                    </div>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section
          className="section ground-inverse"
          id="shops"
          aria-labelledby="shops-h"
          data-moment="line-carries-colour"
          data-moment-opts='{"from":"base"}'
        >
          <div className="wrap">
            <div className="grid">
              <div className="span-5">
                <h2 id="shops-h">{copy.shops.title}</h2>
                <p>{copy.shops.body}</p>
              </div>
              <div className="frame frame--split span-6 start-7" role="img" aria-label={copy.shops.frameLabel}>
                <ul className="shop-rows">
                  {copy.shops.rows.map((row) => (
                    <li key={row.name}><b>{row.name}</b><span>{row.line}</span></li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="questions" aria-labelledby="questions-h">
          <div className="wrap">
            <div className="grid">
              <div className="span-5">
                <h2 id="questions-h">{copy.faq.title}</h2>
                <p className="muted">{copy.faq.line}</p>
                <a className="link" href={`/${copy.locale}/contact`}>{copy.faq.link}</a>
              </div>
              <div className="faq span-6 start-7">
                {copy.faq.items.map((item) => (
                  <div className="faq__item" key={item.q}>
                    <h3>{item.q}</h3>
                    <p>{item.a}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter copy={copy} home />
      <ActionBar copy={copy} />
    </>
  );
}
