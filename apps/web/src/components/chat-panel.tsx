"use client";

import { useEffect, useRef, useState } from "react";
import { AccountForm } from "@/components/account-form";
import { StateFrame } from "@/components/state-frame";
import { pathFor, type SiteCopy } from "@/content/copy";
import { api, readError } from "@/lib/api";
import "@/styles/shell.css";

type Turn = { id: string; role: string; body: string };
type ConversationSummary = { id: string; title: string; status?: string };

type BestPick = {
  title?: string;
  image_url?: string;
  store?: string;
  price?: string;
  reason?: string;
  url?: string;
};

type ProductCard = {
  title?: string;
  image_url?: string;
  store?: string;
  price?: string;
  rating?: string;
  description?: string;
  reviews_summary?: string;
  is_best?: boolean;
  url?: string;
};

type InstagramPost = {
  account?: string;
  title?: string;
  image_url?: string;
  price?: string;
  details?: string;
  url?: string;
};

type ShoppingPayload = {
  best_pick?: BestPick;
  products?: ProductCard[];
  instagram_posts?: InstagramPost[];
};

function safeUrl(raw?: string): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

function stripInlineLinks(raw: string): string {
  return raw
    // Remove markdown citation links like [[1]](https://...) or [1](https://...)
    .replace(/\[\[\d+\]\]\([^)]+\)/g, "")
    .replace(/\[\d+\]\([^)]+\)/g, "")
    // Replace [label](https://...) with just label
    .replace(/\[([^\]]+)\]\(https?:\/\/[^)]+\)/g, "$1")
    // Remove bare URLs
    .replace(/https?:\/\/\S+/g, "")
    // Remove empty parentheses or extra spaces left behind
    .replace(/\(\s*\)/g, "")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\s+([،.,؛:!؟])/g, "$1")
    .trim();
}

function cleanProse(raw: string): string {
  const cleaned = stripInlineLinks(raw);
  // Deduplicate repeated paragraphs if upstream returned duplicated blocks
  const parts = cleaned.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const unique: string[] = [];
  for (const part of parts) {
    const key = part.slice(0, 60);
    if (!unique.some((u) => u.slice(0, 60) === key)) {
      unique.push(part);
    }
  }
  return unique.join("\n\n");
}

function renderFormattedText(text: string) {
  const tokens = text.split(/(\*\*[^*]+\*\*)/g);
  return tokens.map((token, i) => {
    if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
      return <strong key={i}>{token.slice(2, -2)}</strong>;
    }
    return <span key={i}>{token}</span>;
  });
}

function parseAssistantBody(body: string): { text: string; data: ShoppingPayload | null } {
  const match = body.match(/```sellora-json\s*([\s\S]*?)```/i);
  if (!match) return { text: cleanProse(body), data: null };
  const text = cleanProse(body.replace(match[0], ""));
  try {
    const parsed = JSON.parse(match[1].trim()) as ShoppingPayload;
    if (parsed && typeof parsed === "object") {
      return { text, data: parsed };
    }
  } catch {
    return { text: cleanProse(body), data: null };
  }
  return { text, data: null };
}

function bingThumbUrl(query: string): string {
  const q = query.trim().slice(0, 90);
  return `https://tse1.mm.bing.net/th?q=${encodeURIComponent(q)}&w=480&h=320&c=7&rs=1&p=0`;
}

function ProductThumb({
  src,
  query,
  alt,
  badge,
}: {
  src?: string;
  query: string;
  alt: string;
  badge?: string;
}) {
  const direct = safeUrl(src);
  const [stage, setStage] = useState<"direct" | "lookup" | "fallback">(
    direct ? "direct" : query.trim() ? "lookup" : "fallback",
  );

  const imgSrc =
    stage === "direct" && direct
      ? direct
      : stage === "lookup" && query.trim()
        ? bingThumbUrl(query)
        : null;

  return (
    <div className="rec-media">
      {imgSrc ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imgSrc}
          alt={alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => {
            if (stage === "direct" && query.trim()) setStage("lookup");
            else setStage("fallback");
          }}
        />
      ) : (
        <div className="rec-media__fallback" aria-hidden="true">
          <span className="mark" data-mark="arc" />
        </div>
      )}
      {badge ? <span className="rec-media__badge">{badge}</span> : null}
    </div>
  );
}

function AssistantRichTurn({ body, isFa }: { body: string; isFa: boolean }) {
  const { text, data } = parseAssistantBody(body);
  const products = data?.products?.filter((p) => p && p.title) ?? [];
  const igPosts = data?.instagram_posts?.filter((p) => p && (p.title || p.account || p.details)) ?? [];
  const best = data?.best_pick && data.best_pick.title ? data.best_pick : null;
  const bestHref = safeUrl(best?.url);
  const fallbackPrice = isFa ? "قیمت در فروشگاه" : "See store";

  return (
    <div className="turn-assistant">
      <div className="msg-ai-head">
        <span className="msg-avatar" aria-hidden="true">
          <span className="mark" data-mark="arc" />
        </span>
        <span className="msg-sender">{isFa ? "سلورا" : "Sellora"}</span>
      </div>
      {text ? (
        <div className="bubble bubble--assistant" dir="auto">
          {renderFormattedText(text)}
        </div>
      ) : null}

      {best ? (
        <article className="rec-winner">
          <div className="rec-winner__grid">
            <ProductThumb
              src={best.image_url}
              query={best.title || ""}
              alt={best.title || "Product"}
              badge={isFa ? "پیشنهاد برتر" : "Top Pick"}
            />
            <div className="rec-winner__body">
              <div className="rec-winner__head">
                <span className="rec-badge rec-badge--winner">
                  {isFa ? "بهترین انتخاب سلورا" : "Sellora Best Pick"}
                </span>
                {best.store ? <span className="rec-store">{best.store}</span> : null}
              </div>
              <h3 className="rec-title">{best.title}</h3>
              <strong className="rec-price">{best.price || fallbackPrice}</strong>
              {best.reason ? <p className="rec-reason">{stripInlineLinks(best.reason)}</p> : null}
              {bestHref ? (
                <a className="rec-mini-link rec-mini-link--accent" href={bestHref} target="_blank" rel="noopener noreferrer">
                  {isFa ? "مشاهده محصول" : "View product"}
                  <span aria-hidden="true">↗</span>
                </a>
              ) : null}
            </div>
          </div>
        </article>
      ) : null}

      {products.length > 0 ? (
        <section className="rec-section" aria-label={isFa ? "پیشنهادهای کالا و مقایسه قیمت" : "Recommended products"}>
          <div className="rec-section__head">
            <span>{isFa ? "پیشنهادها و مقایسه قیمت و نظرات" : "Top recommendations & comparison"}</span>
            <span className="rec-count">{products.length}</span>
          </div>
          <div className="rec-grid">
            {products.map((item, idx) => {
              const href = safeUrl(item.url);
              const desc = stripInlineLinks(item.description || item.reviews_summary || "");
              return (
                <article
                  key={`${item.title}-${idx}`}
                  className={item.is_best ? "rec-card rec-card--best" : "rec-card"}
                >
                  <ProductThumb
                    src={item.image_url}
                    query={item.title || ""}
                    alt={item.title || "Product"}
                    badge={item.is_best ? (isFa ? "پیشنهاد برتر" : "Best") : item.store}
                  />
                  <div className="rec-card__body">
                    <div className="rec-card__top">
                      {item.store ? <span className="rec-store">{item.store}</span> : null}
                      {item.rating ? <span className="rec-rating">★ {item.rating}</span> : null}
                    </div>
                    <h4 className="rec-card__title">{item.title}</h4>
                    <p className="rec-card__price">{item.price || fallbackPrice}</p>
                    {desc ? <p className="rec-card__reviews">{desc}</p> : null}
                    {href ? (
                      <div className="rec-card__foot">
                        <a className="rec-mini-link" href={href} target="_blank" rel="noopener noreferrer">
                          {isFa ? "لینک فروشگاه" : "View"} <span aria-hidden="true">↗</span>
                        </a>
                      </div>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      {igPosts.length > 0 ? (
        <section className="rec-section" aria-label={isFa ? "پست‌های اینستاگرام" : "Instagram posts"}>
          <div className="rec-section__head">
            <span>{isFa ? "پست‌های مرتبط اینستاگرام" : "Related Instagram posts"}</span>
            <span className="rec-count">{igPosts.length}</span>
          </div>
          <div className="ig-grid">
            {igPosts.map((post, idx) => {
              const href = safeUrl(post.url);
              return (
                <article key={`${post.account}-${idx}`} className="ig-card">
                  <ProductThumb
                    src={post.image_url}
                    query={post.title || post.account || ""}
                    alt={post.title || post.account || "Instagram post"}
                    badge="Instagram"
                  />
                  <div className="ig-card__body">
                    <div className="ig-card__top">
                      <span className="ig-pill">Instagram</span>
                      {post.account ? <span className="ig-handle" dir="ltr">{post.account}</span> : null}
                    </div>
                    {post.title ? <h4 className="ig-card__title">{post.title}</h4> : null}
                    {post.price ? <p className="ig-card__price">{post.price}</p> : null}
                    {post.details ? <p className="ig-card__details">{stripInlineLinks(post.details)}</p> : null}
                    {href ? (
                      <div className="rec-card__foot">
                        <a className="rec-mini-link" href={href} target="_blank" rel="noopener noreferrer">
                          {isFa ? "مشاهده پست" : "Open post"} <span aria-hidden="true">↗</span>
                        </a>
                      </div>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ) : null}
    </div>
  );
}

export function ChatPanel({ copy, compact = false, fresh = false }: { copy: SiteCopy; compact?: boolean; fresh?: boolean }) {
  const isFa = copy.locale === "fa";
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [conversationID, setConversationID] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [loadingChat, setLoadingChat] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);
  const authRef = useRef<HTMLDivElement>(null);
  const composerInput = useRef<HTMLInputElement>(null);
  const focusAfterAuthChange = useRef(false);
  const transcriptRef = useRef<HTMLDivElement>(null);
  const historyToggle = useRef<HTMLButtonElement>(null);
  const historyClose = useRef<HTMLButtonElement>(null);

  const fallback = isFa ? "سرور جواب نداد. لطفاً دوباره امتحان کنید." : "The server did not answer. Please try again.";
  const label = isFa ? "آنچه می‌خواهید" : "What you want";
  const send = isFa ? "جستجو" : "Search";
  const untitled = isFa ? "گفتگوی جدید" : "New chat";
  const placeholder = compact
    ? (isFa ? "مثلاً هدفون تا ۲ میلیون تومان" : "e.g. earbuds under $100")
    : isFa
      ? "اسم کالا یا بودجه رو بنویس (مثلاً هندزفری تا ۲ میلیون)..."
      : "Type a product or budget (e.g. earbuds under $100)...";
  const suggestions = isFa
    ? [
        "بهترین هندزفری بلوتوث تا ۲ میلیون تومان با مقایسه قیمت",
        "کفش رانینگ راحت برای پیاده‌روی روزانه",
        "قهوه‌ساز اسپرسو خانگی با نظرات خوب خریداران",
      ]
    : [
        "Best wireless earbuds under $100 with price comparison",
        "Minimalist navy wool coat with buyer reviews",
        "Compact espresso machine for home use",
      ];
  const supportSuggestions = isFa
    ? ["هدفون تا ۲ میلیون", "کیف روزمره", "کفش پیاده‌روی"]
    : ["Headphones under $100", "Everyday bag", "Walking shoes"];

  useEffect(() => {
    let gone = false;
    (async () => {
      try {
        const me = await api("/api/v1/auth/me");
        if (gone) return;
        if (me.status === 401) {
          setSignedIn(false);
          return;
        }
        if (!me.ok) {
          setNotice(fallback);
          return;
        }
        if (fresh) {
          setSignedIn(true);
          setConversations([]);
          setConversationID("");
          setTurns([]);
          return;
        }
        const listed = await api("/api/v1/conversations");
        if (gone) return;
        if (!listed.ok) {
          setNotice(fallback);
          return;
        }
        const payload = (await listed.json()) as { conversations: ConversationSummary[] };
        if (gone) return;
        let list = payload.conversations ?? [];
        if (list.length === 0) {
          const created = await api("/api/v1/conversations", { method: "POST", body: JSON.stringify({ title: "" }) });
          if (!created.ok) {
            if (!gone) {
              setNotice(fallback);
            }
            return;
          }
          const createdItem = (await created.json()) as ConversationSummary;
          list = [createdItem];
        }
        const activeId = list[0].id;
        const messages = await api(`/api/v1/conversations/${activeId}/messages`);
        if (gone) return;
        if (!messages.ok) {
          setNotice(fallback);
          return;
        }
        const body = (await messages.json()) as { messages: Turn[] };
        if (!gone) {
          setSignedIn(true);
          setConversations(list);
          setConversationID(activeId);
          setTurns(body.messages ?? []);
        }
      } catch {
        if (!gone) setNotice(fallback);
      }
    })();
    return () => {
      gone = true;
    };
  }, [fallback, fresh, loadAttempt]);

  useEffect(() => {
    if (!focusAfterAuthChange.current) return;
    focusAfterAuthChange.current = false;
    const field = signedIn
      ? composerInput.current
      : authRef.current?.querySelector<HTMLInputElement>("input");
    field?.focus();
  }, [authMode, signedIn]);

  useEffect(() => {
    if (!historyOpen) return;
    const frame = requestAnimationFrame(() => historyClose.current?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(frame);
  }, [historyOpen]);

  function closeHistory() {
    if (!historyOpen) return;
    setHistoryOpen(false);
    historyToggle.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    const el = transcriptRef.current;
    if (!el) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ top: el.scrollHeight, behavior: reducedMotion ? "instant" : "smooth" });
  }, [turns.length, pending, conversationID]);

  async function selectConversation(id: string) {
    closeHistory();
    if (id === conversationID || pending) return;
    setLoadingChat(true);
    setNotice("");
    try {
      const res = await api(`/api/v1/conversations/${id}/messages`);
      if (!res.ok) {
        setNotice(await readError(res, fallback));
        return;
      }
      const data = (await res.json()) as { messages: Turn[] };
      setConversationID(id);
      setTurns(data.messages ?? []);
    } catch {
      setNotice(fallback);
    } finally {
      setLoadingChat(false);
    }
  }

  async function startNewChat() {
    closeHistory();
    if (pending) return;
    setNotice("");
    try {
      const created = await api("/api/v1/conversations", { method: "POST", body: JSON.stringify({ title: "" }) });
      if (!created.ok) {
        setNotice(await readError(created, fallback));
        return;
      }
      const data = (await created.json()) as ConversationSummary;
      setConversations((prev) => [data, ...prev]);
      setConversationID(data.id);
      setTurns([]);
      setDraft("");
    } catch {
      setNotice(fallback);
    }
  }

  async function deleteConversation(id: string) {
    if (pending) return;
    setNotice("");
    try {
      const res = await api(`/api/v1/conversations/${id}`, { method: "DELETE" });
      if (!res.ok) {
        setNotice(await readError(res, fallback));
        return;
      }
      const remaining = conversations.filter((c) => c.id !== id);
      if (id !== conversationID) {
        setConversations(remaining);
        return;
      }
      if (remaining.length > 0) {
        setConversations(remaining);
        await selectConversation(remaining[0].id);
        return;
      }
      const created = await api("/api/v1/conversations", { method: "POST", body: JSON.stringify({ title: "" }) });
      if (created.ok) {
        const fresh = (await created.json()) as ConversationSummary;
        setConversations([fresh]);
        setConversationID(fresh.id);
        setTurns([]);
      } else {
        setConversations([]);
        setConversationID("");
        setTurns([]);
      }
    } catch {
      setNotice(fallback);
    }
  }

  async function sendMessage(rawBody: string) {
    const body = rawBody.trim();
    if (body.length < 1 || pending) return;
    setPending(true);
    setNotice("");
    try {
      let id = conversationID;
      if (!id) {
        const created = await api("/api/v1/conversations", { method: "POST", body: JSON.stringify({ title: "" }) });
        if (!created.ok) {
          setNotice(await readError(created, fallback));
          return;
        }
        const createdItem = (await created.json()) as ConversationSummary;
        id = createdItem.id;
        setConversationID(id);
        setConversations((prev) => [createdItem, ...prev.filter((item) => item.id !== id)]);
      }
      const posted = await api(`/api/v1/conversations/${id}/messages`, {
        method: "POST",
        body: JSON.stringify({ body }),
      });
      if (!posted.ok) {
        setNotice(await readError(posted, fallback));
        return;
      }
      const saved = (await posted.json()) as Turn;
      setDraft((current) => (current.trim() === body ? "" : current));
      setTurns((current) => [...current, saved]);
      setConversations((prev) => {
        const current = prev.find((c) => c.id === id);
        const nextTitle = current?.title ? current.title : body.slice(0, 80);
        const updated: ConversationSummary = { id, title: nextTitle, status: current?.status };
        return [updated, ...prev.filter((c) => c.id !== id)];
      });
      const run = await api(`/api/v1/conversations/${id}/runs`, { method: "POST" });
      if (!run.ok) {
        setNotice(await readError(run, fallback));
        return;
      }
      const result = (await run.json()) as { message: Turn };
      setTurns((current) => [...current, result.message]);
    } catch {
      setNotice(fallback);
    } finally {
      setPending(false);
    }
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await sendMessage(draft);
  }

  if (signedIn === null) {
    if (compact) return (
      <div className="support-state" role={notice ? "alert" : "status"}>
        {notice ? <>
          <span className="support-state__mark" aria-hidden="true">!</span>
          <strong>{copy.shell.errorChat}</strong>
          <button className="btn btn--secondary" type="button" onClick={() => { setNotice(""); setLoadAttempt((attempt) => attempt + 1); }}>{copy.shell.retry}</button>
        </> : <>
          <span className="support-state__spinner" aria-hidden="true" />
          <strong>{isFa ? "در حال آماده‌سازی گفت‌وگو" : "Preparing your chat"}</strong>
          <span className="support-state__line" />
          <span className="support-state__line support-state__line--short" />
        </>}
      </div>
    );
    return notice ? (
      <StateFrame message={copy.shell.errorChat} status="error">
        <button className="btn btn--secondary" type="button" onClick={() => {
          setNotice("");
          setLoadAttempt((attempt) => attempt + 1);
        }}>{copy.shell.retry}</button>
      </StateFrame>
    ) : <StateFrame message={copy.shell.loading} status="loading" />;
  }

  if (signedIn === false) {
    if (compact) return (
      <div className="support-auth" ref={authRef}>
        <div className="support-auth__card">
          <h2>{authMode === "register" ? copy.auth.registerTitle : copy.auth.loginTitle}</h2>
          <p>{authMode === "register" ? copy.auth.registerLede : copy.auth.loginLede}</p>
          <AccountForm
            key={authMode}
            copy={copy}
            mode={authMode}
            onSuccess={() => {
              focusAfterAuthChange.current = authRef.current?.contains(document.activeElement) ?? false;
              setSignedIn(true);
              setConversations([]);
              setConversationID("");
              setTurns([]);
              setNotice("");
            }}
            onSwitch={() => {
              focusAfterAuthChange.current = true;
              setAuthMode((mode) => (mode === "login" ? "register" : "login"));
            }}
          />
        </div>
      </div>
    );
    return (
      <StateFrame message={copy.shell.chatSignIn}>
        <div className="auth-actions">
          <a className="btn btn--primary" href={pathFor(copy.locale, "login")}>{copy.signIn}</a>
          <a className="btn btn--secondary" href={pathFor(copy.locale, "register")}>{copy.auth.switchRegister}</a>
        </div>
      </StateFrame>
    );
  }

  return (
    <div className="chat-workspace">
      {historyOpen ? (
        <div
          className="chat-drawer-backdrop"
          aria-hidden="true"
          onClick={closeHistory}
        />
      ) : null}

      {!compact ? <aside
        id="chat-history"
        className={historyOpen ? "chat-history is-open" : "chat-history"}
        aria-label={isFa ? "تاریخچه گفتگوها" : "Conversation history"}
        role={historyOpen ? "dialog" : undefined}
        aria-modal={historyOpen ? true : undefined}
        onKeyDown={(event) => {
          if (!historyOpen) return;
          if (event.key === "Escape") {
            closeHistory();
            return;
          }
          if (event.key !== "Tab") return;
          const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)"));
          const first = buttons[0];
          const last = buttons.at(-1);
          const edge = event.shiftKey ? first : last;
          if (edge === document.activeElement) {
            event.preventDefault();
            (event.shiftKey ? last : first)?.focus();
          }
        }}
      >
        <div className="chat-history__head">
          <span>{isFa ? "گفتگوها" : "Conversations"}</span>
          <div className="chat-history__actions">
            <button
              className="chat-new-btn"
              type="button"
              onClick={startNewChat}
              disabled={pending || !conversationID}
            >
              {isFa ? "+ جدید" : "+ New"}
            </button>
            <button
              className="chat-drawer-close"
              ref={historyClose}
              type="button"
              aria-label={isFa ? "بستن لیست گفتگوها" : "Close conversations"}
              onClick={closeHistory}
            >
              ×
            </button>
          </div>
        </div>
        <ul className="chat-history__list">
          {conversations.map((item) => {
            const active = item.id === conversationID;
            return (
              <li key={item.id} className={active ? "chat-history__item is-active" : "chat-history__item"}>
                <button
                  type="button"
                  className="chat-history__select"
                  aria-current={active ? "true" : undefined}
                  disabled={pending}
                  onClick={() => void selectConversation(item.id)}
                >
                  <span dir="auto">{item.title || untitled}</span>
                </button>
                <button
                  type="button"
                  className="chat-history__del"
                  aria-label={isFa ? "حذف گفتگو" : "Delete conversation"}
                  disabled={pending}
                  onClick={() => void deleteConversation(item.id)}
                >
                  ×
                </button>
              </li>
            );
          })}
        </ul>
      </aside> : null}

      <div className={compact ? "chat-stage support-chat-stage" : "chat-stage"}>
        {!compact ? <div className="chat-bar">
          <button
            type="button"
            className="chat-history-toggle"
            ref={historyToggle}
            aria-controls="chat-history"
            aria-expanded={historyOpen}
            onClick={() => setHistoryOpen((v) => !v)}
          >
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
              <path d="M3.5 5.5h13M3.5 10h9M3.5 14.5h11" />
            </svg>
            <span>{isFa ? `گفتگوها (${conversations.length})` : `Chats (${conversations.length})`}</span>
          </button>
          <span className="chat-live-pill tw:inline-flex tw:max-[961px]:hidden">
            <span className="chat-live-dot" aria-hidden="true" />
            {isFa ? "جستجوی زنده وب و اینستاگرام" : "Live web & Instagram search"}
          </span>
          <button
            className="chat-new-btn chat-new-btn--mobile"
            type="button"
            onClick={startNewChat}
            disabled={pending || !conversationID}
          >
            {isFa ? "+ جدید" : "+ New"}
          </button>
        </div> : null}

        <div ref={transcriptRef} className="transcript" aria-live="polite" aria-busy={loadingChat}>
          {turns.length === 0 && !loadingChat ? (
            <div className="chat-empty">
              <span className="mark" data-mark="arc" aria-hidden="true" />
              <h2>{isFa ? "دنبال چه کالایی می‌گردید؟" : "What are you shopping for?"}</h2>
              <p className="shell__note">
                {compact
                  ? isFa
                    ? "کالا و بودجه‌تان را بنویسید تا گزینه‌ها و قیمت فروشگاه‌ها را کنار هم ببینید."
                    : "Share a product and budget to compare options and shop prices."
                  : isFa
                  ? "قیمت‌ها، نظرات خریداران و پست‌های اینستاگرام را هم‌زمان بررسی و حداقل ۳ پیشنهاد برتر را با عکس و لینک می‌آورم."
                  : "I search stores and Instagram, compare prices and buyer reviews, and return at least 3 top recommendations with photos and links."}
              </p>
              <div className="chat-chips">
                {(compact ? supportSuggestions : suggestions).map((item) => (
                  <button
                    key={item}
                    type="button"
                    className="chat-chip"
                    disabled={pending}
                    onClick={() => void sendMessage(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {turns.map((turn) =>
            turn.role === "user" ? (
              <div key={turn.id} className="msg-row msg-row--me">
                <div className="bubble bubble--me" dir="auto">
                  {turn.body}
                </div>
              </div>
            ) : (
              <AssistantRichTurn key={turn.id} body={turn.body} isFa={isFa} />
            ),
          )}

          {pending ? (
            <div className="chat-searching" role="status" aria-live="polite">
              <div className="bubble--typing" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <span>
                {isFa
                  ? "در حال جستجو در سایت‌های خرید، اینستاگرام و مقایسه قیمت و نظرات..."
                  : "Searching shops, Instagram, and comparing prices & buyer reviews..."}
              </span>
            </div>
          ) : null}
        </div>

        {notice ? <p className="form-note chat-notice" role="alert">{notice}</p> : null}

        <form className="composer" onSubmit={onSubmit} aria-busy={pending}>
          <div className="field">
            <label className="sr-only" htmlFor="ask">{label}</label>
            <input
              ref={composerInput}
              id="ask"
              name="ask"
              value={draft}
              placeholder={placeholder}
              onChange={(event) => setDraft(event.target.value)}
              autoComplete="off"
              dir="auto"
            />
          </div>
          <button
            className="composer__send"
            type="submit"
            aria-label={send}
            disabled={pending || !draft.trim()}
          >
            {pending ? (
              <span className="composer__spin" aria-hidden="true" />
            ) : (
              <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M10 15.5V4.5" />
                <path d="M5.5 9 10 4.5 14.5 9" />
              </svg>
            )}
            <span className="composer__send-label">{send}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
