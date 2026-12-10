"use client";

import { useEffect, useRef, useState } from "react";
import { pathFor, type SiteCopy } from "@/content/copy";
import { api, readError } from "@/lib/api";

type Turn = { id: string; role: string; body: string };

export function ChatPanel({ copy }: { copy: SiteCopy }) {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [conversationID, setConversationID] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const fallback = copy.locale === "fa" ? "سرور جواب نداد." : "The server did not answer.";
  const label = copy.locale === "fa" ? "آنچه می‌خواهید" : "What you want";
  const send = copy.locale === "fa" ? "فرستادن" : "Send";
  const placeholder = copy.locale === "fa"
    ? "محصول مورد نظرتان را توصیف کنید..."
    : "Describe what you are looking for...";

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
          const message = await readError(me, fallback);
          if (!gone) setNotice(message);
          return;
        }
        const listed = await api("/api/v1/conversations");
        if (gone) return;
        if (!listed.ok) {
          if (!gone) {
            setSignedIn(true);
            setNotice(await readError(listed, fallback));
          }
          return;
        }
        const payload = (await listed.json()) as { conversations: { id: string }[] };
        if (gone) return;
        let id = payload.conversations?.[0]?.id ?? "";
        if (!id) {
          const created = await api("/api/v1/conversations", { method: "POST", body: JSON.stringify({ title: "" }) });
          if (!created.ok) {
            if (!gone) {
              setSignedIn(true);
              setNotice(await readError(created, fallback));
            }
            return;
          }
          id = ((await created.json()) as { id: string }).id;
        }
        const messages = await api(`/api/v1/conversations/${id}/messages`);
        const body = messages.ok ? ((await messages.json()) as { messages: Turn[] }) : { messages: [] };
        if (!gone) {
          setSignedIn(true);
          setConversationID(id);
          setTurns(body.messages ?? []);
        }
      } catch {
        if (!gone) setNotice(fallback);
      }
    })();
    return () => {
      gone = true;
    };
  }, [fallback]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [turns.length, pending]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = draft.trim();
    if (!conversationID || body.length < 1 || pending) return;
    setPending(true);
    setNotice("");
    try {
      const posted = await api(`/api/v1/conversations/${conversationID}/messages`, {
        method: "POST",
        body: JSON.stringify({ body }),
      });
      if (!posted.ok) {
        setNotice(await readError(posted, fallback));
        return;
      }
      const saved = (await posted.json()) as Turn;
      setDraft((current) => current.trim() === body ? "" : current);
      setTurns((current) => [...current, saved]);
      const run = await api(`/api/v1/conversations/${conversationID}/runs`, { method: "POST" });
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

  if (signedIn === false) {
    return (
      <div className="shell-card">
        <p className="shell__note">{copy.auth.loginLede}</p>
        <div className="auth-actions">
          <a className="btn btn--primary" href={pathFor(copy.locale, "login")}>{copy.signIn}</a>
          <a className="btn btn--secondary" href={pathFor(copy.locale, "register")}>{copy.primary}</a>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-stage">
      <div className="transcript" aria-live="polite">
        {turns.length === 0 ? (
          <div className="chat-empty">
            <span className="mark" data-mark="arc" aria-hidden="true" />
            <p className="shell__note">{copy.shell.emptyChat}</p>
          </div>
        ) : null}
        {turns.map((turn) => (
          <div key={turn.id} className={turn.role === "user" ? "bubble bubble--me" : "bubble"} dir="auto">
            {turn.body}
          </div>
        ))}
        {pending ? (
          <div className="bubble bubble--typing" aria-label={copy.shell.loading}>
            <span />
            <span />
            <span />
          </div>
        ) : null}
        <div ref={endRef} />
      </div>
      {notice ? <p className="form-note" role="alert">{notice}</p> : null}
      <form className="composer" onSubmit={onSubmit} aria-busy={pending}>
        <div className="field">
          <label className="sr-only" htmlFor="ask">{label}</label>
          <input
            id="ask"
            name="ask"
            value={draft}
            placeholder={placeholder}
            onChange={(event) => setDraft(event.target.value)}
            autoComplete="off"
            dir="auto"
          />
        </div>
        <button className="btn btn--primary" type="submit" disabled={pending || !conversationID || !draft.trim()}>
          {send}
        </button>
      </form>
    </div>
  );
}
