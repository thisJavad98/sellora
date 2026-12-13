"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ChatPanel } from "@/components/chat-panel";
import type { SiteCopy } from "@/content/copy";
import "@/styles/account.css";

export function FloatingSupport({ copy }: { copy: SiteCopy }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState(0);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const opened = useRef(false);
  const isFa = copy.locale === "fa";
  const skip = pathname?.endsWith("/chat") || pathname?.endsWith("/login") || pathname?.endsWith("/register");

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const first = panel.current?.querySelector<HTMLElement>(".account-form input, .composer input, .support-state button, .support-panel__close");
    first?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, session]);

  function openChat() {
    setSession((value) => value + 1);
    setOpen(true);
  }

  function closeChat() {
    setOpen(false);
  }

  useEffect(() => {
    if (open) {
      opened.current = true;
      return;
    }
    if (opened.current) trigger.current?.focus({ preventScroll: true });
  }, [open]);

  if (skip) return null;
  return (
    <>
      {open ? (
        <section
          id="support-panel"
          className="support-modal support-panel"
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-labelledby="support-title"
          dir={copy.dir}
        >
          <header className="support-panel__head">
            <span className="support-panel__avatar"><span className="mark" data-mark="arc" aria-hidden="true" /></span>
            <span className="support-panel__heading"><strong id="support-title">{isFa ? "دستیار خرید سلورا" : "Sellora shopping assistant"}</strong><span>{isFa ? "پاسخ‌گوی هوشمند" : "AI shopping chat"}</span></span>
            <button type="button" className="support-panel__close" aria-label={isFa ? "بستن گفت‌وگو" : "Close chat"} onClick={closeChat}>×</button>
          </header>
          <ChatPanel key={session} copy={copy} compact fresh />
        </section>
      ) : null}
      <div className="support-dock" dir={copy.dir} hidden={open}>
        <button ref={trigger} className="support-launcher" type="button" aria-expanded={open} aria-controls="support-panel" onClick={openChat}>
          <span className="support-launcher__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M4 5.5h16v11H9l-5 3v-14Z" strokeLinejoin="round"/><path d="M8 10h8M8 13.5h5" strokeLinecap="round"/></svg>
          </span>
          <span>{isFa ? "گفت‌وگو" : "Chat"}</span>
          <i aria-hidden="true" />
        </button>
      </div>
    </>
  );
}
