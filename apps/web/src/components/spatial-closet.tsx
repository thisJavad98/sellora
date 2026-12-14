"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import type { HomeCopy } from "@/content/home-copy";
import type { Locale } from "@/i18n/routing";
import { api } from "@/lib/api";

type View = "catalog" | "picks" | "ask";
type ClosetCopy = HomeCopy["closet"];

type Product = {
  id: string;
  name: string;
  alternate_name?: string;
  image_url: string;
  page_url: string;
  price_toman: number;
  winter: boolean;
};

type Feed = { status: "loading" | "unavailable" } | { status: "ready"; products: Product[] };

function productLabel(product: Product, locale: Locale) {
  if (locale === "en" && product.alternate_name) return { text: product.alternate_name, lang: "en" };
  return { text: product.name, lang: "fa" };
}

function ProductPhoto({ src, alt, eager = false, missing }: { src: string; alt: string; eager?: boolean; missing?: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) return missing ? <span>{missing}</span> : <span className="mark" data-mark="arc" aria-hidden="true" />;

  // Images come from the public product feed and retain the supplier's URL.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" onError={() => setFailed(true)} />;
}

export function SpatialCloset({
  locale,
  copy,
  ask,
  answer,
}: {
  locale: Locale;
  copy: ClosetCopy;
  ask: string;
  answer: string;
}) {
  const [view, setView] = useState<View>("catalog");
  const [feed, setFeed] = useState<Feed>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [activeId, setActiveId] = useState("");
  const [autoRotate, setAutoRotate] = useState(false);
  const sourceLink = useRef<HTMLAnchorElement>(null);
  const progressRing = useRef<SVGCircleElement>(null);
  const panelId = useId();

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 20000);
    let active = true;

    async function load() {
      try {
        const response = await api("/api/v1/showcase", { signal: controller.signal, cache: "no-store" });
        if (!response.ok) throw new Error("Storefront unavailable");
        const body: { products?: Product[] } = await response.json();
        if (!Array.isArray(body.products)) throw new Error("Missing storefront products");
        if (active) setFeed({ status: "ready", products: body.products });
      } catch {
        if (active) setFeed({ status: "unavailable" });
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

  const tiles = useMemo(() => {
    if (feed.status !== "ready") return [];
    return view === "picks" ? feed.products.filter((product) => product.winter) : feed.products;
  }, [feed, view]);
  const activeIndex = Math.max(0, tiles.findIndex((product) => product.id === activeId));
  const active = tiles[activeIndex];
  const canRotate = view !== "ask" && tiles.length > 1;
  const hasWinterFilter = view === "picks" && feed.status === "ready" && feed.products.length > 0;
  const label = active ? productLabel(active, locale) : null;
  const number = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US");
  const status = feed.status === "ready"
    ? (active ? "" : hasWinterFilter ? copy.emptyPicks : copy.empty)
    : copy[feed.status];

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setAutoRotate(!preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const ring = progressRing.current;
    if (!autoRotate || !canRotate || !ring) return;

    const link = sourceLink.current;
    const progress = ring.animate(
      [{ strokeDashoffset: "100" }, { strokeDashoffset: "0" }],
      { duration: 5000, fill: "forwards" },
    );
    const syncProgress = () => {
      if (document.hidden || link?.matches(":hover, :focus")) progress.pause();
      else progress.play();
    };
    progress.onfinish = () => setActiveId(tiles[(activeIndex + 1) % tiles.length].id);
    const linkEvents = ["pointerenter", "pointerleave", "focus", "blur"];
    for (const event of linkEvents) link?.addEventListener(event, syncProgress);
    document.addEventListener("visibilitychange", syncProgress);
    syncProgress();
    return () => {
      for (const event of linkEvents) link?.removeEventListener(event, syncProgress);
      document.removeEventListener("visibilitychange", syncProgress);
      progress.cancel();
    };
  }, [activeIndex, autoRotate, canRotate, tiles]);

  function retry() {
    setFeed({ status: "loading" });
    setAttempt((previous) => previous + 1);
  }

  function moveBetweenViews(event: KeyboardEvent<HTMLDivElement>) {
    const buttons = Array.from(event.currentTarget.querySelectorAll("button"));
    const index = buttons.findIndex((button) => button === event.target);
    if (index < 0) return;

    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const step = event.key === "ArrowRight" ? (rtl ? -1 : 1) : event.key === "ArrowLeft" ? (rtl ? 1 : -1) : 0;
    if (!step && event.key !== "Home" && event.key !== "End") return;

    event.preventDefault();
    let next = (index + step + buttons.length) % buttons.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = buttons.length - 1;
    buttons[next].focus();
    buttons[next].click();
  }

  return (
    <div className="sc" data-enter-media>
      <div className="sc__bar">
        <div className="tw:flex tw:items-center tw:gap-2">
          <h2 className="sc__label">{copy.label}</h2>
          {canRotate && (
            <button
              type="button"
              className="tw:grid tw:size-11 tw:cursor-pointer tw:place-items-center tw:rounded-full tw:border-0 tw:bg-transparent tw:p-0 tw:text-(--muted) tw:hover:text-(--accent)"
              aria-label={autoRotate ? copy.pause : copy.resume}
              aria-controls={panelId}
              onClick={() => setAutoRotate((playing) => !playing)}
            >
              <svg width="34" height="34" viewBox="0 0 34 34" fill="none" aria-hidden="true">
                <circle cx="17" cy="17" r="14" strokeWidth="2" className="tw:stroke-(--line-strong)" />
                <circle
                  ref={progressRing}
                  cx="17" cy="17" r="14"
                  pathLength="100"
                  strokeWidth="2"
                  strokeDasharray="100"
                  strokeDashoffset="100"
                  transform="rotate(-90 17 17)"
                  className="tw:stroke-(--accent)"
                />
                {autoRotate
                  ? <path d="M14 12v10m6-10v10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  : <path d="m14 11 9 6-9 6z" fill="currentColor" />}
              </svg>
            </button>
          )}
        </div>
        <div className="sc__tabs" role="group" aria-label={copy.tabsLabel} onKeyDown={moveBetweenViews}>
          {copy.tabs.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              className="sc__tab"
              aria-controls={panelId}
              aria-pressed={id === view}
              onClick={() => setView(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="sc__body" id={panelId} data-empty={!active && feed.status !== "loading" || undefined}>
        {view === "ask" ? (
          <div className="sc__feature sc__feature--chat">
            <div className="sc__chat">
              <p className="sc__chat-label">{copy.example}</p>
              <p className="sc__chat-you">{ask}</p>
              <p className="sc__chat-reply">
                <span className="mark" data-mark="arc" aria-hidden="true" />
                {answer}
              </p>
              <a className="link" href="#conversation">{copy.seeHow}</a>
            </div>
          </div>
        ) : active && label ? (
          <div className="sc__feature">
            <div className="sc__photo">
              <ProductPhoto key={active.image_url} src={active.image_url} alt={label.text} missing={copy.noPhoto} eager />
            </div>
            <div className="sc__detail">
              <div className="sc__product" aria-live={canRotate && autoRotate ? "off" : "polite"}>
                <strong title={label.text}><bdi lang={label.lang}>{label.text}</bdi></strong>
                <span>{copy.source} · {copy.from} <bdi>{number.format(active.price_toman)} {copy.toman}</bdi></span>
              </div>
              <a ref={sourceLink} className="link sc__source" href={active.page_url} target="_blank" rel="noreferrer">
                {copy.open}
              </a>
            </div>
          </div>
        ) : (
          <div className="sc__feature sc__feature--status">
            <p role="status">{status}</p>
            {feed.status !== "loading" && (
              hasWinterFilter ? (
                <button className="sc__tab" type="button" onClick={() => setView("catalog")}>{copy.tabs[0].label}</button>
              ) : (
                <button className="sc__tab" type="button" onClick={retry}>{copy.retry}</button>
              )
            )}
          </div>
        )}

        {tiles.length > 0 && (
          <div className="sc__wall" data-view={view} role="group" aria-label={copy.wallLabel}>
            {tiles.map((tile) => {
              const tileLabel = productLabel(tile, locale);
              return (
                <button
                  key={tile.id}
                  type="button"
                  className="sc__tile"
                  lang={tileLabel.lang}
                  aria-label={tileLabel.text}
                  aria-pressed={view !== "ask" && tile.id === active?.id}
                  onClick={() => {
                    setActiveId(tile.id);
                    if (view === "ask") setView("catalog");
                  }}
                >
                  <span className="sc__tile-media">
                    <ProductPhoto src={tile.image_url} alt="" />
                  </span>
                  <span className="sc__tile-label"><bdi>{tileLabel.text}</bdi></span>
                </button>
              );
            })}
          </div>
        )}
        {feed.status === "loading" && (
          <div className="sc__wall" aria-hidden="true">
            {Array.from({ length: 8 }, (_, index) => <span className="sc__tile sc__tile--skeleton" key={index} />)}
          </div>
        )}
      </div>
    </div>
  );
}
