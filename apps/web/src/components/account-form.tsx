"use client";

import { useState } from "react";
import { pathFor, type SiteCopy } from "@/content/copy";
import { api, readError } from "@/lib/api";

export function AccountForm({ copy, mode }: { copy: SiteCopy; mode: "login" | "register" }) {
  const t = copy.auth;
  const [fields, setFields] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const next: Record<string, string> = {};
    const email = String(data.get("email") || "");
    const password = String(data.get("password") || "");
    const name = String(data.get("name") || "").trim();
    if (mode === "register" && name.length < 2) next.name = t.nameError;
    if (!email.includes("@")) next.email = t.emailError;
    if (password.length < 8) next.password = t.passwordError;
    setFields(next);
    if (Object.keys(next).length) {
      setNotice("");
      return;
    }
    setPending(true);
    setNotice("");
    try {
      const response = await api(mode === "login" ? "/api/v1/auth/login" : "/api/v1/auth/register", {
        method: "POST",
        body: JSON.stringify({ email, password, name, locale: copy.locale }),
      });
      if (!response.ok) {
        setNotice(await readError(response, t.disconnected));
        return;
      }
      window.location.assign(pathFor(copy.locale, "chat"));
    } catch {
      setNotice(t.disconnected);
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={onSubmit} noValidate>
      {mode === "register" ? (
        <div className="field">
          <label htmlFor="name">{t.name}</label>
          <input id="name" name="name" type="text" autoComplete="name" aria-invalid={fields.name ? true : undefined} />
          {fields.name ? <p className="err" role="alert">{fields.name}</p> : null}
        </div>
      ) : null}
      <div className="field">
        <label htmlFor="email">{t.email}</label>
        <input id="email" name="email" type="email" autoComplete="email" inputMode="email" aria-invalid={fields.email ? true : undefined} />
        {fields.email ? <p className="err" role="alert">{fields.email}</p> : null}
      </div>
      <div className="field">
        <label htmlFor="password">{t.password}</label>
        <input id="password" name="password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} aria-invalid={fields.password ? true : undefined} />
        {fields.password ? <p className="err" role="alert">{fields.password}</p> : null}
      </div>
      <div className="auth-actions">
        <button className="btn btn--primary" type="submit" disabled={pending}>{mode === "login" ? t.loginSubmit : t.registerSubmit}</button>
        <a className="link" href={pathFor(copy.locale, mode === "login" ? "register" : "login")}>
          {mode === "login" ? t.switchRegister : t.switchLogin}
        </a>
      </div>
      {notice ? <p className="form-note" role="alert">{notice}</p> : null}
    </form>
  );
}
