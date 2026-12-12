"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ChatPanel } from "@/components/chat-panel";
import type { SiteCopy } from "@/content/copy";

export function FloatingSupport({ copy }: { copy: SiteCopy }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const isFa = copy.locale === "fa";
  const skip = pathname?.endsWith("/chat") || pathname?.endsWith("/login") || pathname?.endsWith("/register");

  useEffect(() => {
    if (!open) return;
    const first = panel.current?.querySelector<HTMLElement>(".support-guest a, .composer input, .support-state button, .support-panel__close");
    first?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  if (skip) return null;
  return (
    <div className={`support-dock${open ? " is-open" : ""}`} dir={copy.dir}>
      {open ? (
        <section id="support-panel" className="support-panel" ref={panel} role="dialog" aria-modal="false" aria-labelledby="support-title">
          <header className="support-panel__head">
            <span className="support-panel__avatar"><span className="mark" data-mark="arc" aria-hidden="true" /></span>
            <span className="support-panel__heading"><strong id="support-title">{isFa ? "دستیار خرید سلورا" : "Sellora shopping assistant"}</strong><span>{isFa ? "پاسخ‌گوی هوشمند" : "AI shopping chat"}</span></span>
            <button type="button" className="support-panel__close" aria-label={isFa ? "بستن گفت‌وگو" : "Close chat"} onClick={() => { setOpen(false); trigger.current?.focus(); }}>×</button>
          </header>
          <ChatPanel copy={copy} compact />
        </section>
      ) : null}
      <button ref={trigger} className="support-launcher" type="button" aria-expanded={open} aria-controls="support-panel" onClick={() => setOpen((value) => !value)}>
        <span className="support-launcher__icon" aria-hidden="true">{open ? "×" : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M4 5.5h16v11H9l-5 3v-14Z" strokeLinejoin="round"/><path d="M8 10h8M8 13.5h5" strokeLinecap="round"/></svg>}</span>
        <span>{open ? (isFa ? "بستن" : "Close") : (isFa ? "گفت‌وگو" : "Chat")}</span>
        {!open ? <i aria-hidden="true" /> : null}
      </button>
    </div>
  );
}
