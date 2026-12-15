"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { SiteCopy } from "@/content/copy";
import "@/styles/pwa-install.css";

const DISMISS_KEY = "sellora-pwa-dismiss";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

function isStandalone(): boolean {
  if (typeof window === "undefined") return true;
  const media = window.matchMedia("(display-mode: standalone)").matches;
  const ios = "standalone" in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
  return media || ios;
}

function isIos(): boolean {
  if (typeof window === "undefined") return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

export function PwaInstall({ copy }: { copy: SiteCopy }) {
  const [open, setOpen] = useState(false);
  const [ios, setIos] = useState(false);
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const t = copy.pwa;

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);

  useEffect(() => {
    if (isStandalone()) return;
    try {
      if (window.localStorage.getItem(DISMISS_KEY) === "1") return;
    } catch {
      /* ignore */
    }

    const iosDevice = isIos();
    setIos(iosDevice);
    let canInstall = false;

    const onPrompt = (event: Event) => {
      event.preventDefault();
      canInstall = true;
      setDeferred(event as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);

    const timer = window.setTimeout(() => {
      if (iosDevice || canInstall) setOpen(true);
    }, 12000);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("beforeinstallprompt", onPrompt);
    };
  }, []);

  function dismiss() {
    try {
      window.localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* ignore */
    }
    setOpen(false);
  }

  async function install() {
    if (!deferred) return;
    await deferred.prompt();
    const choice = await deferred.userChoice;
    setDeferred(null);
    if (choice.outcome === "accepted") dismiss();
  }

  if (!open) return null;

  return (
    <div className="pwa-install" role="dialog" aria-modal="true" aria-labelledby="pwa-install-title">
      <div className="pwa-install__panel">
        <div className="pwa-install__mark" aria-hidden="true">
          <Image src="/icons/icon-192.png" alt="" width={56} height={56} unoptimized />
        </div>
        <p className="pwa-install__eyebrow">{t.eyebrow}</p>
        <h2 id="pwa-install-title" className="pwa-install__title">
          {t.title}
        </h2>
        <p className="pwa-install__lede">{t.lede}</p>

        {ios ? (
          <ol className="pwa-install__steps">
            <li>
              <b>1</b>
              <span>
                {t.iosStep1Before}
                <span className="pwa-install__share" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M10 2.5v9.5M6.5 6 10 2.5 13.5 6" />
                    <path d="M4 11.5V15a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-3.5" />
                  </svg>
                </span>
                {t.iosStep1After}
              </span>
            </li>
            <li>
              <b>2</b>
              <span>{t.iosStep2}</span>
            </li>
            <li>
              <b>3</b>
              <span>{t.iosStep3}</span>
            </li>
          </ol>
        ) : deferred ? null : (
          <ol className="pwa-install__steps">
            <li>
              <b>1</b>
              <span>{t.androidStep1}</span>
            </li>
            <li>
              <b>2</b>
              <span>{t.androidStep2}</span>
            </li>
          </ol>
        )}

        <div className="pwa-install__actions">
          {!ios && deferred ? (
            <button type="button" className="pwa-install__primary" onClick={() => void install()}>
              {t.install}
            </button>
          ) : null}
          <button type="button" className={ios || !deferred ? "pwa-install__primary" : "pwa-install__secondary"} onClick={dismiss}>
            {ios || !deferred ? t.gotIt : t.later}
          </button>
          {ios || !deferred ? (
            <button type="button" className="pwa-install__secondary" onClick={dismiss}>
              {t.later}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
