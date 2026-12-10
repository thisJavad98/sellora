"use client";

import { useState } from "react";
import type { SiteCopy } from "@/content/copy";

export function StateFrame({
  copy,
  initial = "empty",
  example,
  empty,
  error,
}: {
  copy: SiteCopy;
  initial?: "example" | "empty";
  example?: React.ReactNode;
  empty: React.ReactNode;
  error: React.ReactNode;
}) {
  const [state, setState] = useState<"example" | "loading" | "empty" | "error">(example ? initial : "empty");
  const s = copy.shell;
  const options = [
    ...(example ? [["example", s.showTranscript] as const] : []),
    ["loading", s.showLoading] as const,
    ["empty", s.showEmpty] as const,
    ["error", s.showError] as const,
  ];
  return (
    <div>
      <div className="shell__switch" role="group" aria-label={s.showEmpty}>
        {options.map(([key, label]) => (
          <button key={key} type="button" aria-pressed={state === key} onClick={() => setState(key)}>
            {label}
          </button>
        ))}
      </div>
      {state === "loading" ? <p className="shell__note" role="status" aria-busy="true">{example ? s.loading : s.loadingGeneric}</p> : null}
      {state === "empty" ? <p className="shell__note">{empty}</p> : null}
      {state === "error" ? <p className="shell__note" role="alert">{error}</p> : null}
      {state === "example" ? example : null}
    </div>
  );
}
