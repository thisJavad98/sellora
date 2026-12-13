"use client";

import { useState, type FormEvent, type InputHTMLAttributes } from "react";
import { pathFor, type SiteCopy } from "@/content/copy";
import { api, type APIError } from "@/lib/api";

type Field = "name" | "email" | "password" | "confirm";
type Errors = Partial<Record<Field, string>>;
type AuthCopy = SiteCopy["auth"];

const minPasswordLength = 8;
const maxPasswordLength = 128;

function passwordStrength(password: string) {
  const characters = [...password];
  if (characters.length < minPasswordLength) return 0;

  const normalized = [...password.trim().toLowerCase()];
  const repeats = [1, 2, 3, 4].some((period) =>
    normalized.every((character, index) => character === normalized[index % period]),
  );
  if (repeats || /^(?:\d+|qwertyuiopasdfghjkl?|abcdefghijklmnopqrstuvwxyz|password\d+|correct horse battery staple)$/i.test(password.trim())) {
    return 1;
  }
  return characters.length >= 20 ? 3 : 2;
}

function formValue(form: FormData, field: Field) {
  return String(form.get(field) ?? "");
}

function FieldError({ field, message }: { field: Field; message?: string }) {
  return message ? <p id={`${field}-error`} className="err" aria-live="polite">{message}</p> : null;
}

function PasswordField({
  field, copy, error, description, ...props
}: {
  field: "password" | "confirm";
  copy: AuthCopy;
  error?: string;
  description?: string;
} & InputHTMLAttributes<HTMLInputElement>) {
  const [visible, setVisible] = useState(false);
  const primary = field === "password";
  const label = primary ? copy.password : copy.confirmPassword;
  const show = primary ? copy.showPassword : copy.showConfirm;
  const hide = primary ? copy.hidePassword : copy.hideConfirm;

  return (
    <div className="field">
      <label htmlFor={field}>{label}</label>
      <div className="account-password">
        <input
          {...props}
          id={field}
          name={field}
          type={visible ? "text" : "password"}
          dir="auto"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          required
          aria-invalid={error ? true : undefined}
          aria-describedby={[description, error && `${field}-error`].filter(Boolean).join(" ") || undefined}
        />
        <button type="button" aria-controls={field} aria-label={visible ? hide : show} onClick={() => setVisible(!visible)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {visible ? (
              <path d="m3 3 18 18M10.6 10.7a2 2 0 0 0 2.7 2.7M7.5 7.5C4.8 9 3 12 3 12s3.3 5.3 9 5.3c1.7 0 3.2-.5 4.5-1.3M10.5 6.9l1.5-.2c5.7 0 9 5.3 9 5.3s-.6 1-1.8 2.1" />
            ) : (
              <>
                <path d="M3 12s3.3-5.3 9-5.3 9 5.3 9 5.3-3.3 5.3-9 5.3S3 12 3 12Z" />
                <circle cx="12" cy="12" r="2" />
              </>
            )}
          </svg>
        </button>
      </div>
      <FieldError field={field} message={error} />
    </div>
  );
}

export function AccountForm({
  copy,
  mode,
  onSuccess,
  onSwitch,
}: {
  copy: SiteCopy;
  mode: "login" | "register";
  onSuccess?: () => void;
  onSwitch?: () => void;
}) {
  const t = copy.auth;
  const registering = mode === "register";
  const [errors, setErrors] = useState<Errors>({});
  const [password, setPassword] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);
  const strength = password ? passwordStrength(password) : undefined;

  function validate(field: Field, form: HTMLFormElement) {
    const input = form.elements.namedItem(field) as HTMLInputElement;
    const value = input.value;

    switch (field) {
      case "name": {
        const length = [...value.trim()].length;
        return length < 2 || length > 80 ? t.nameError : undefined;
      }
      case "email":
        // Login also accepts email identifiers saved under the older validation rules.
        return !value.trim() || (registering && (input.validity.typeMismatch || value.length > 254)) ? t.emailError : undefined;
      case "password": {
        if (!value) return t.passwordRequired;
        if (!registering) return;
        const length = [...value].length;
        if (length < minPasswordLength || length > maxPasswordLength) return t.passwordError;
        return;
      }
      case "confirm":
        if (!value) return t.confirmRequired;
        return value !== (form.elements.namedItem("password") as HTMLInputElement).value ? t.mismatch : undefined;
    }
  }

  function fieldEvents(field: Field) {
    return {
      readOnly: pending,
      onBlur(event: FormEvent<HTMLInputElement>) {
        const { form, value } = event.currentTarget;
        if (!form || pending || !value || errors[field]) return;
        const message = validate(field, form);
        setErrors((previous) => ({ ...previous, [field]: message }));
      },
      onChange(event: FormEvent<HTMLInputElement>) {
        const { form, value } = event.currentTarget;
        if (field === "password" && registering) setPassword(value);
        setNotice("");
        if (!form) return;
        setErrors((previous) => {
          const next = { ...previous };
          if (previous[field]) next[field] = validate(field, form);
          if (field === "password" && registering && (previous.confirm || (form.elements.namedItem("confirm") as HTMLInputElement).value)) {
            next.confirm = validate("confirm", form);
          }
          return next;
        });
      },
    };
  }

  function focusField(form: HTMLFormElement, field: Field) {
    requestAnimationFrame(() => (form.elements.namedItem(field) as HTMLInputElement)?.focus());
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const candidates: Field[] = registering ? ["name", "email", "password", "confirm"] : ["email", "password"];
    const next: Errors = {};
    for (const field of candidates) {
      const error = validate(field, form);
      if (error) next[field] = error;
    }
    const invalid = candidates.find((field) => next[field]);
    setErrors(next);
    setNotice("");
    if (invalid) {
      focusField(form, invalid);
      return;
    }

    setPending(true);
    try {
      const response = await api(`/api/v1/auth/${mode}`, {
        method: "POST",
        body: JSON.stringify({
          email: formValue(data, "email").trim(),
          password: formValue(data, "password"),
          ...(registering ? { name: formValue(data, "name").trim(), locale: copy.locale } : {}),
        }),
      });
      if (response.ok) {
        if (onSuccess) {
          onSuccess();
          return;
        }
        window.location.assign(pathFor(copy.locale, "chat"));
        return;
      }
      const body = await response.json().catch(() => null) as APIError | null;
      const code = body?.error?.code;
      if (registering) {
        const fieldErrors: Record<string, [Field, string]> = {
          invalid_name: ["name", t.nameError],
          invalid_email: ["email", t.emailError],
          email_taken: ["email", t.emailTaken],
          invalid_password: ["password", t.passwordError],
          weak_password: ["password", t.weakPassword],
        };
        const match = code && Object.hasOwn(fieldErrors, code) ? fieldErrors[code] : undefined;
        if (match) {
          const [field, message] = match;
          setErrors({ [field]: message });
          focusField(form, field);
        } else {
          setNotice(response.status === 429 ? t.tooManyRequests : t.disconnected);
        }
      } else {
        setNotice(response.status === 429 ? t.tooManyRequests : response.status === 401 ? t.invalidCredentials : t.disconnected);
      }
    } catch {
      setNotice(t.disconnected);
    }
    setPending(false);
  }

  return (
    <>
      <form className="account-form" method="post" onSubmit={onSubmit} noValidate aria-busy={pending}>
        {registering && (
          <div className="field">
            <label htmlFor="name">{t.name}</label>
            <input id="name" name="name" type="text" dir="auto" autoComplete="name" required
              aria-invalid={errors.name ? true : undefined} aria-describedby={errors.name ? "name-error" : undefined}
              {...fieldEvents("name")} />
            <FieldError field="name" message={errors.name} />
          </div>
        )}
        <div className="field">
          <label htmlFor="email">{t.email}</label>
          <input id="email" name="email" type="email" dir="ltr" autoComplete="username" inputMode="email" autoCapitalize="none" spellCheck={false} required
            aria-invalid={errors.email ? true : undefined} aria-describedby={errors.email ? "email-error" : undefined}
            {...fieldEvents("email")} />
          <FieldError field="email" message={errors.email} />
        </div>
        <div className="account-form__password">
          <PasswordField field="password" copy={t} error={errors.password}
            autoComplete={registering ? "new-password" : "current-password"}
            description={registering ? "password-hint password-strength" : undefined}
            {...fieldEvents("password")} />
          {registering && (
            <div className="account-guidance">
              <div className="account-strength" id="password-strength" aria-live="polite">
                <div className="account-strength__segments" data-strength={strength} aria-hidden="true">
                  <span /><span /><span /><span />
                </div>
                {strength !== undefined && <span>{t.passwordStrength} · {t.strength[strength]}</span>}
              </div>
              <p id="password-hint">{t.passwordHint}</p>
            </div>
          )}
        </div>
        {registering && (
          <PasswordField field="confirm" copy={t} error={errors.confirm} autoComplete="new-password" {...fieldEvents("confirm")} />
        )}
        {notice && <p className="account-form__notice" role="alert">{notice}</p>}
        <button className="btn btn--primary account-form__submit" type="submit" disabled={pending}>
          {pending ? (registering ? t.registering : t.signingIn) : (registering ? t.registerSubmit : t.loginSubmit)}
        </button>
      </form>
      <p className="account-form__switch">
        {registering ? t.haveAccount : t.newHere}{" "}
        {onSwitch ? (
          <button type="button" onClick={onSwitch}>
            {registering ? t.switchLogin : t.switchRegister}
          </button>
        ) : (
          <a href={pathFor(copy.locale, registering ? "login" : "register")}>
            {registering ? t.switchLogin : t.switchRegister}
          </a>
        )}
      </p>
    </>
  );
}
