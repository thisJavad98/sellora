"use client";

import { useEffect } from "react";

function applyAppHeight() {
  const viewport = window.visualViewport;
  const height = viewport?.height ?? window.innerHeight;
  document.documentElement.style.setProperty("--app-height", `${Math.round(height)}px`);
  document.documentElement.style.setProperty("--app-viewport-top", `${viewport?.offsetTop ?? 0}px`);
}

/** Keeps --app-height in sync with the visible viewport (mobile browser chrome + PWA). */
export function ViewportHeight() {
  useEffect(() => {
    applyAppHeight();
    const onResize = () => applyAppHeight();
    window.addEventListener("resize", onResize);
    window.visualViewport?.addEventListener("resize", onResize);
    window.visualViewport?.addEventListener("scroll", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      window.visualViewport?.removeEventListener("resize", onResize);
      window.visualViewport?.removeEventListener("scroll", onResize);
    };
  }, []);

  return null;
}
