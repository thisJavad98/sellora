"use client";

import { useState } from "react";
import type { SiteCopy } from "@/content/copy";

export function ContactForm({ copy }: { copy: SiteCopy }) {
  const t = copy.contact;
  const [fields, setFields] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const next: Record<string, string> = {};
    if (String(data.get("name") || "").trim().length < 2) next.name = t.nameError;
    if (!String(data.get("email") || "").includes("@")) next.email = t.emailError;
    if (String(data.get("message") || "").trim().length < 4) next.message = t.messageError;
    setFields(next);
    setNotice(Object.keys(next).length ? "" : t.disconnected);
  }

  return (
    <form className="auth-form" onSubmit={onSubmit} noValidate>
      <p className="form-note">{t.disconnected}</p>
      <div className="field">
        <label htmlFor="name">{t.name}</label>
        <input id="name" name="name" type="text" autoComplete="name" aria-invalid={fields.name ? true : undefined} />
        {fields.name ? <p className="err" role="alert">{fields.name}</p> : null}
      </div>
      <div className="field">
        <label htmlFor="email">{t.email}</label>
        <input id="email" name="email" type="email" autoComplete="email" inputMode="email" aria-invalid={fields.email ? true : undefined} />
        {fields.email ? <p className="err" role="alert">{fields.email}</p> : null}
      </div>
      <div className="field">
        <label htmlFor="message">{t.message}</label>
        <textarea id="message" name="message" aria-invalid={fields.message ? true : undefined} />
        {fields.message ? <p className="err" role="alert">{fields.message}</p> : null}
      </div>
      <div className="auth-actions">
        <button className="btn btn--primary" type="submit">{t.submit}</button>
      </div>
      {notice ? <p className="form-note" role="status">{notice}</p> : null}
    </form>
  );
}
