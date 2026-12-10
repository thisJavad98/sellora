"use client";

import { useEffect, useState } from "react";
import { pathFor, type SiteCopy } from "@/content/copy";
import { api, readError } from "@/lib/api";

export function SettingsForm({ copy }: { copy: SiteCopy }) {
  const s = copy.shell;
  const [notice, setNotice] = useState("");
  const [nameError, setNameError] = useState("");
  const [name, setName] = useState("");
  const [language, setLanguage] = useState<string>(copy.locale);
  const [pending, setPending] = useState(false);
  const fallback = copy.locale === "fa" ? "سرور جواب نداد." : "The server did not answer.";
  const saved = copy.locale === "fa" ? "ذخیره شد." : "Saved.";

  useEffect(() => {
    let gone = false;
    (async () => {
      try {
        const response = await api("/api/v1/auth/me");
        if (!response.ok) return;
        const body = (await response.json()) as { name: string; locale: string };
        if (!gone) {
          setName(body.name || "");
          if (body.locale === "en" || body.locale === "fa") setLanguage(body.locale);
        }
      } catch {
        /* the form still works without a loaded name */
      }
    })();
    return () => {
      gone = true;
    };
  }, []);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (name.trim().length < 2) {
      setNameError(copy.auth.nameError);
      setNotice("");
      return;
    }
    setNameError("");
    setPending(true);
    setNotice("");
    try {
      const response = await api("/api/v1/auth/me", {
        method: "PATCH",
        body: JSON.stringify({ name: name.trim(), locale: language }),
      });
      if (!response.ok) {
        setNotice(await readError(response, fallback));
        return;
      }
      if ((language === "en" || language === "fa") && language !== copy.locale) {
        window.location.assign(pathFor(language, "settings"));
        return;
      }
      setNotice(saved);
    } catch {
      setNotice(fallback);
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={onSubmit} noValidate>
      <div className="field">
        <label htmlFor="display-name">{s.settingsName}</label>
        <input id="display-name" name="name" type="text" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} aria-invalid={nameError ? true : undefined} />
        {nameError ? <p className="err" role="alert">{nameError}</p> : null}
      </div>
      <div className="field">
        <label htmlFor="language">{s.settingsLang}</label>
        <select id="language" name="language" value={language} onChange={(event) => setLanguage(event.target.value)}>
          <option value="en">English</option>
          <option value="fa">فارسی</option>
        </select>
      </div>
      <div className="auth-actions">
        <button className="btn btn--primary" type="submit" disabled={pending}>{s.settingsSave}</button>
      </div>
      {notice ? <p className="form-note" role="status">{notice}</p> : null}
    </form>
  );
}
