"use client";

import { useEffect } from "react";

function applyAppHeight() {
  const height = window.visualViewport?.height ?? window.innerHeight;
  document.documentElement.style.setProperty("--app-height", `${Math.round(height)}px`);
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
