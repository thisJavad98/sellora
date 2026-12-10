"use client";

import { useState } from "react";
import type { SiteCopy } from "@/content/copy";

export function SettingsForm({ copy }: { copy: SiteCopy }) {
  const s = copy.shell;
  const [notice, setNotice] = useState("");
  const [nameError, setNameError] = useState("");

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get("name") || "").trim();
    if (name.length < 2) {
      setNameError(copy.auth.nameError);
      setNotice("");
      return;
    }
    setNameError("");
    setNotice(s.settingsDisconnected);
  }

  return (
    <form className="auth-form" onSubmit={onSubmit} noValidate>
      <div className="field">
        <label htmlFor="display-name">{s.settingsName}</label>
        <input id="display-name" name="name" type="text" autoComplete="name" aria-invalid={nameError ? true : undefined} />
        {nameError ? <p className="err" role="alert">{nameError}</p> : null}
      </div>
      <div className="field">
        <label htmlFor="language">{s.settingsLang}</label>
        <select id="language" name="language" defaultValue={copy.locale}>
          <option value="en">English</option>
          <option value="fa">فارسی</option>
        </select>
      </div>
      <div className="auth-actions">
        <button className="btn btn--primary" type="submit">{s.settingsSave}</button>
      </div>
      {notice ? <p className="form-note" role="alert">{notice}</p> : null}
    </form>
  );
}
