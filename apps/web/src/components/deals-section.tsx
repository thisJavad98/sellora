"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { Locale } from "@/i18n/routing";
import type { HomeCopy } from "@/content/home-copy";

type Deal = {
  id: string;
  name: string;
  image_url: string;
  page_url: string;
  shop: string;
  offer_minor: number;
  market_minor: number;
  discount_bps: number;
  shop_count: number;
};

type DealsCopy = HomeCopy["deals"];
type DealsState = { status: "loading" | "unavailable" } | { status: "ready"; deals: Deal[] };

function webUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

function DealPhoto({ src }: { src: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="home-deal__photo" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25">
        <path d="M3 9h18v12H3zM2 5h20v4H2zM9 13h6" strokeLinejoin="round" />
      </svg>
      {src && !failed ? (
        // Product images use the public URL supplied by the comparison feed.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" width={320} height={320} loading="lazy" decoding="async" onError={() => setFailed(true)} />
      ) : null}
    </div>
  );
}

function DealsCarousel({ deals, locale, copy }: { deals: Deal[]; locale: Locale; copy: DealsCopy }) {
  const track = useRef<HTMLUListElement>(null);
  const trackId = useId();
  const [edges, setEdges] = useState({ previous: false, next: false });
  const [autoPlay, setAutoPlay] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const language = locale === "fa" ? "fa-IR" : "en-US";
  const number = new Intl.NumberFormat(language);
  const percent = new Intl.NumberFormat(language, { style: "percent" });

  useEffect(() => {
    const list = track.current;
    if (!list) return;

    const syncEdges = () => {
      const position = Math.abs(list.scrollLeft);
      const previous = position > 2;
      const next = list.scrollWidth - list.clientWidth - position > 2;
      setEdges((current) => current.previous === previous && current.next === next ? current : { previous, next });
    };

    syncEdges();
    list.addEventListener("scroll", syncEdges, { passive: true });
    const resize = new ResizeObserver(syncEdges);
    resize.observe(list);
    return () => {
      resize.disconnect();
      list.removeEventListener("scroll", syncEdges);
    };
  }, []);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    setAutoPlay(!preference.matches);
    const update = () => setAutoPlay(!preference.matches);
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!autoPlay || interacting || deals.length < 2) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      const list = track.current;
      if (!list) return;
      if (list.scrollWidth - list.clientWidth - Math.abs(list.scrollLeft) < 3) {
        list.scrollTo({ left: 0 });
        return;
      }
      const first = list.children[0];
      const second = list.children[1];
      if (!first || !second) return;
      list.scrollBy({ left: second.getBoundingClientRect().left - first.getBoundingClientRect().left });
    }, 5200);
    return () => window.clearInterval(timer);
  }, [autoPlay, interacting, deals.length]);

  function move(direction: "previous" | "next") {
    const list = track.current;
    const first = list?.children[0];
    const second = list?.children[1];
    if (!edges[direction] || !list || !first || !second) return;

    const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    list.scrollBy({ left: direction === "next" ? step : -step });
  }

  return (
    <>
      <div className="home-deals__toolbar" onMouseEnter={() => setInteracting(true)} onMouseLeave={() => setInteracting(false)} onFocusCapture={() => setInteracting(true)} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setInteracting(false); }} onPointerDown={(event) => { if (event.pointerType === "touch") setInteracting(true); }}>
        <p>{number.format(deals.length)} {deals.length === 1 ? copy.result : copy.results}</p>
        {(edges.previous || edges.next) && (
          <div className="home-deals__arrows" role="group" aria-label={copy.navigation}>
            <button type="button" className="home-deals__autoplay" aria-label={autoPlay ? copy.pause : copy.resume} aria-pressed={!autoPlay} onClick={() => setAutoPlay((playing) => !playing)}>
              {autoPlay ? <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 4v12M14 4v12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg> : <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m7 4 9 6-9 6z" fill="currentColor" /></svg>}
            </button>
            <button type="button" aria-label={copy.previous} aria-controls={trackId} aria-disabled={!edges.previous} onClick={() => move("previous")}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d="m14 6-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button type="button" aria-label={copy.next} aria-controls={trackId} aria-disabled={!edges.next} onClick={() => move("next")}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d="m10 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        )}
      </div>
      <ul className="home-deals__track" id={trackId} ref={track} role="list" aria-label={copy.list} aria-live={autoPlay && !interacting ? "off" : "polite"} tabIndex={0} onMouseEnter={() => setInteracting(true)} onMouseLeave={() => setInteracting(false)} onFocusCapture={() => setInteracting(true)} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setInteracting(false); }} onPointerDown={(event) => { if (event.pointerType === "touch") setInteracting(true); }}>
        {deals.map((deal) => (
          <li className="home-deal" key={deal.id}>
            <DealPhoto key={deal.image_url} src={webUrl(deal.image_url) ?? ""} />
            <div className="home-deal__copy">
              <bdi className="home-deal__shop">{deal.shop}</bdi>
              <h3 title={deal.name}><bdi>{deal.name}</bdi></h3>
              <div className="home-deal__gap">
                <bdi>{percent.format(deal.discount_bps / 10000)}</bdi> {copy.under}
              </div>
              <dl className="home-deal__prices">
                <div>
                  <dt>{copy.offer}</dt>
                  <dd className="home-deal__offer"><bdi>{number.format(Math.round(deal.offer_minor / 10))} {copy.toman}</bdi></dd>
                </div>
                <div>
                  <dt>{copy.market}</dt>
                  <dd className="home-deal__market"><s><bdi>{number.format(Math.round(deal.market_minor / 10))} {copy.toman}</bdi></s></dd>
                </div>
              </dl>
              <span className="home-deal__shops">{number.format(deal.shop_count)} {copy.shops}</span>
              <a className="link home-deal__open" href={deal.page_url} target="_blank" rel="noreferrer" aria-label={`${copy.open} · ${deal.name}`}>
                {copy.open}
              </a>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

export function DealsSection({ locale, copy }: { locale: Locale; copy: DealsCopy }) {
  const [state, setState] = useState<DealsState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 25000);
    let active = true;

    async function load() {
      try {
        const response = await fetch("/backend/api/v1/deals", { signal: controller.signal, cache: "no-store" });
        if (!response.ok) throw new Error("Offer feed unavailable");
        const body: { deals?: Deal[] } = await response.json();
        if (!Array.isArray(body.deals)) throw new Error("Missing offers");
        const deals = body.deals
          .flatMap((deal) => {
            const url = webUrl(deal.page_url);
            return url ? [{ ...deal, page_url: url }] : [];
          });
        if (active) setState({ status: "ready", deals });
      } catch {
        if (active) setState({ status: "unavailable" });
      } finally {
        window.clearTimeout(timeout);
      }
    }

    void load();
    return () => {
      active = false;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [attempt]);

  const deals = state.status === "ready" ? state.deals : [];
  const status = state.status === "ready" ? (deals.length ? "" : copy.empty) : copy[state.status];

  function retry() {
    setState({ status: "loading" });
    setAttempt((previous) => previous + 1);
  }

  return (
    <div className="home-deals__board">
      <p className="home-deals__status" role="status">{status}</p>
      {state.status === "loading" && (
        <div className="home-deals__track home-deals__track--loading" aria-hidden="true">
          {Array.from({ length: 4 }, (_, index) => (
            <div className="home-deals__skeleton" key={index}><span /><span /></div>
          ))}
        </div>
      )}
      {status && state.status !== "loading" && (
        <button className="btn btn--secondary home-deals__retry" type="button" onClick={retry}>{copy.retry}</button>
      )}
      {deals.length > 0 && <DealsCarousel deals={deals} locale={locale} copy={copy} />}
    </div>
  );
}
