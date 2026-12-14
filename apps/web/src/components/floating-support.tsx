"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ChatPanel } from "@/components/chat-panel";
import type { SiteCopy } from "@/content/copy";
import "@/styles/account.css";

export function FloatingSupport({ copy }: { copy: SiteCopy }) {
  const pathname = usePathname();
  if (pathname?.endsWith("/chat") || pathname?.endsWith("/login") || pathname?.endsWith("/register")) {
    return null;
  }
  return <SupportDock key={pathname} copy={copy} />;
}

function SupportDock({ copy }: { copy: SiteCopy }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDialogElement>(null);
  const isFa = copy.locale === "fa";
  const closeLabel = isFa ? "بستن گفت‌وگو" : "Close chat";

  useEffect(() => {
    const dialog = panel.current;
    if (!open || !dialog) return;

    const mobile = window.matchMedia("(max-width: 640px), (max-width: 960px) and (pointer: coarse)");
    const syncPresentation = () => {
      if (dialog.open && dialog.matches(":modal") === mobile.matches) return;
      const focused = document.activeElement;
      dialog.close();
      if (mobile.matches) dialog.showModal();
      else dialog.show();
      if (focused instanceof HTMLElement && dialog.contains(focused)) {
        focused.focus({ preventScroll: true });
      }
    };
    syncPresentation();
    mobile.addEventListener("change", syncPresentation);
    return () => mobile.removeEventListener("change", syncPresentation);
  }, [open]);

  function closeChat() {
    panel.current?.close();
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  return (
    <div
      className="support-dock"
      dir={copy.dir}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open && !panel.current?.matches(":modal")) {
          event.preventDefault();
          closeChat();
        }
      }}
    >
      <button
        ref={trigger}
        className="support-launcher"
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? "support-panel" : undefined}
        aria-label={open ? closeLabel : undefined}
        onClick={() => open ? closeChat() : setOpen(true)}
      >
        <span className="support-launcher__icon" aria-hidden="true">
          {open ? "×" : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M4 5.5h16v11H9l-5 3v-14Z" strokeLinejoin="round"/><path d="M8 10h8M8 13.5h5" strokeLinecap="round"/></svg>
          )}
        </span>
        <span>{open ? (isFa ? "بستن" : "Close") : (isFa ? "گفت‌وگو" : "Chat")}</span>
        {!open ? <i aria-hidden="true" /> : null}
      </button>
      {open ? (
        <dialog
          id="support-panel"
          className="support-panel"
          ref={panel}
          aria-labelledby="support-title"
          onCancel={(event) => {
            event.preventDefault();
            closeChat();
          }}
        >
          <header className="support-panel__head">
            <span className="support-panel__avatar"><span className="mark" data-mark="arc" aria-hidden="true" /></span>
            <span className="support-panel__heading"><strong id="support-title">{isFa ? "دستیار خرید سلورا" : "Sellora shopping assistant"}</strong><span>{isFa ? "پاسخ‌گوی هوشمند" : "AI shopping chat"}</span></span>
            <button type="button" className="support-panel__close" aria-label={closeLabel} onClick={closeChat}>×</button>
          </header>
          <ChatPanel copy={copy} compact fresh />
        </dialog>
      ) : null}
    </div>
  );
}
