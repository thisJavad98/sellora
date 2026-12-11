"use client";

import { useEffect, useState, type FormEvent } from "react";
import { StateFrame } from "@/components/state-frame";
import { pathFor, type SiteCopy } from "@/content/copy";
import { api } from "@/lib/api";

type Profile = { email: string; name: string; locale: SiteCopy["locale"] };

export function SettingsForm({ copy }: { copy: SiteCopy }) {
  const s = copy.shell;
  const [profile, setProfile] = useState<Profile>();
  const [status, setStatus] = useState<"loading" | "anonymous" | "error" | "ready">("loading");
  const [attempt, setAttempt] = useState(0);
  const [notice, setNotice] = useState<"saved" | "error">();
  const [nameError, setNameError] = useState(false);
  const [name, setName] = useState("");
  const [language, setLanguage] = useState(copy.locale);
  const [pending, setPending] = useState<"save" | "logout">();

  useEffect(() => {
    const controller = new AbortController();
    async function loadProfile() {
      try {
        const response = await api("/api/v1/auth/me", { signal: controller.signal });
        if (controller.signal.aborted) return;
        if (!response.ok) {
          setStatus(response.status === 401 ? "anonymous" : "error");
          return;
        }
        const body = await response.json() as Profile;
        if (controller.signal.aborted) return;
        setProfile(body);
        setName(body.name);
        setLanguage(body.locale);
        setStatus("ready");
      } catch {
        if (!controller.signal.aborted) setStatus("error");
      }
    }
    void loadProfile();
    return () => controller.abort();
  }, [attempt]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const length = [...name.trim()].length;
    if (length < 2 || length > 80) {
      setNameError(true);
      setNotice(undefined);
      const input = event.currentTarget.elements.namedItem("name") as HTMLInputElement;
      input.focus();
      return;
    }
    setPending("save");
    setNotice(undefined);
    try {
      const response = await api("/api/v1/auth/me", {
        method: "PATCH",
        body: JSON.stringify({ name: name.trim(), locale: language }),
      });
      if (response.status === 401) {
        setStatus("anonymous");
      } else if (!response.ok) {
        setNotice("error");
      } else if (language !== copy.locale) {
        window.location.assign(pathFor(language, "settings"));
        return;
      } else {
        const saved = await response.json() as Profile;
        setProfile(saved);
        setName(saved.name);
        setNotice("saved");
      }
    } catch {
      setNotice("error");
    }
    setPending(undefined);
  }

  async function logout() {
    if (pending) return;
    setPending("logout");
    setNotice(undefined);
    try {
      const response = await api("/api/v1/auth/logout", { method: "POST" });
      if (response.ok || response.status === 401) {
        window.location.assign(pathFor(copy.locale, "login"));
        return;
      }
    } catch {
      // The session is unchanged if the server could not be reached.
    }
    setNotice("error");
    setPending(undefined);
  }

  if (status === "loading") return <StateFrame message={s.settingsLoading} status="loading" />;
  if (status === "anonymous") {
    return (
      <StateFrame message={s.settingsDisconnected}>
        <a className="btn btn--primary" href={pathFor(copy.locale, "login")}>{copy.signIn}</a>
      </StateFrame>
    );
  }
  if (status === "error" || !profile) {
    return (
      <StateFrame message={s.errorGeneric} status="error">
        <button className="btn btn--secondary" type="button" onClick={() => {
          setStatus("loading");
          setAttempt((value) => value + 1);
        }}>{s.retry}</button>
      </StateFrame>
    );
  }

  const dirty = name.trim() !== profile.name || language !== profile.locale;
  return (
    <div className="settings-card">
      <div className="settings-card__identity">
        <div className="settings-card__avatar" aria-hidden="true">{Array.from(profile.name)[0]?.toLocaleUpperCase(copy.locale)}</div>
        <div>
          <h2>{s.account}</h2>
          <bdi>{profile.email}</bdi>
        </div>
      </div>
      <form className="settings-card__form" method="post" onSubmit={onSubmit} noValidate aria-busy={pending === "save"}>
        <div className="field">
          <label htmlFor="display-name">{s.settingsName}</label>
          <input id="display-name" name="name" type="text" autoComplete="name" required dir="auto" value={name}
            readOnly={!!pending}
            onChange={(event) => {
              setName(event.target.value);
              setNameError(false);
              setNotice(undefined);
            }}
            aria-invalid={nameError ? true : undefined}
            aria-describedby={nameError ? "display-name-error" : undefined} />
          {nameError && <p className="err" id="display-name-error" role="alert">{copy.auth.nameError}</p>}
        </div>
        <div className="field">
          <label htmlFor="language">{s.settingsLang}</label>
          <select id="language" name="language" value={language} disabled={!!pending} onChange={(event) => {
            setLanguage(event.target.value as Profile["locale"]);
            setNotice(undefined);
          }}>
            <option value="en" lang="en">English</option>
            <option value="fa" lang="fa">فارسی</option>
          </select>
        </div>
        <div className="auth-actions">
          <button className="btn btn--primary" type="submit" disabled={!!pending || !dirty}>
            {pending === "save" ? s.settingsSaving : s.settingsSave}
          </button>
          <button className="btn btn--secondary" type="button" disabled={!!pending} onClick={logout}>
            {pending === "logout" ? s.signingOut : s.signOut}
          </button>
        </div>
        {notice === "saved" && <p className="form-note" role="status">{s.settingsSaved}</p>}
        {notice === "error" && <p className="form-note" role="alert">{copy.auth.disconnected}</p>}
      </form>
    </div>
  );
}
