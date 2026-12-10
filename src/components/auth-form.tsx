"use client";

import { useActionState, useState } from "react";
import { login, register, type AuthState } from "@/app/actions/auth";
import { ERROR_FIELD, MAX_NAME_LENGTH, MIN_PASSWORD_LENGTH, MAX_PASSWORD_LENGTH, type AuthError, type AuthField } from "@/lib/auth-form";
import type { Dictionary } from "@/i18n/dictionaries/tg";
import type { Locale } from "@/i18n/config";
import { Field, FormMessage, inputClass, primaryButtonClass } from "./form-ui";

type Labels = Dictionary["auth"];

function PasswordInput({
  id,
  name,
  autoComplete,
  invalid,
  describedBy,
  labels,
  minLength,
}: {
  id: string;
  name: string;
  autoComplete: string;
  invalid: boolean;
  describedBy?: string;
  labels: Labels;
  minLength?: number;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        name={name}
        type={visible ? "text" : "password"}
        autoComplete={autoComplete}
        required
        minLength={minLength}
        maxLength={MAX_PASSWORD_LENGTH}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className={`${inputClass} pr-12`}
      />
      <button
        type="button"
        onClick={() => setVisible(!visible)}
        aria-label={visible ? labels.hidePassword : labels.showPassword}
        aria-pressed={visible}
        className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-xl text-steel hover:text-ink"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
          <circle cx="12" cy="12" r="3" />
          {visible && <path d="M4 4l16 16" />}
        </svg>
      </button>
    </div>
  );
}

export function AuthForm({ mode, labels, locale }: { mode: "login" | "register"; labels: Labels; locale: Locale }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(mode === "login" ? login : register, undefined);
  const error: AuthError | undefined = state?.error;
  const errorField: AuthField | null = error ? ERROR_FIELD[error] : null;
  const isRegister = mode === "register";
  const errorId = "auth-error";
  const describe = (field: AuthField, hint?: string) =>
    [hint, errorField === field || (error && errorField === null) ? errorId : undefined].filter(Boolean).join(" ") || undefined;

  return (
    <form action={action} className="space-y-5" noValidate>
      <input type="hidden" name="lang" value={locale} />
      {error && (
        <FormMessage id={errorId} kind="error">
          {labels.errors[error]}
        </FormMessage>
      )}

      {isRegister && (
        <Field id="name" label={labels.name}>
          <input
            id="name"
            name="name"
            autoComplete="name"
            required
            maxLength={MAX_NAME_LENGTH}
            defaultValue={state?.name ?? ""}
            key={`name-${state?.name ?? ""}`}
            placeholder={labels.namePlaceholder}
            aria-invalid={errorField === "name" || undefined}
            aria-describedby={describe("name")}
            className={inputClass}
          />
        </Field>
      )}

      <Field id="phone" label={labels.phone}>
        <input
          id="phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          required
          defaultValue={state?.phone ?? ""}
          key={state?.phone ?? ""}
          placeholder={labels.phonePlaceholder}
          aria-invalid={errorField === "phone" || undefined}
          aria-describedby={describe("phone")}
          className={inputClass}
        />
      </Field>

      <Field id="password" label={isRegister ? labels.newPassword : labels.password} hint={isRegister ? labels.newPasswordHint : undefined}>
        <PasswordInput
          id="password"
          name="password"
          autoComplete={isRegister ? "new-password" : "current-password"}
          minLength={isRegister ? MIN_PASSWORD_LENGTH : undefined}
          invalid={errorField === "password"}
          describedBy={describe("password", isRegister ? "password-hint" : undefined)}
          labels={labels}
        />
      </Field>

      {isRegister && (
        <Field id="confirm" label={labels.confirmPassword}>
          <PasswordInput
            id="confirm"
            name="confirm"
            autoComplete="new-password"
            minLength={MIN_PASSWORD_LENGTH}
            invalid={errorField === "confirm"}
            describedBy={describe("confirm")}
            labels={labels}
          />
        </Field>
      )}

      <button
        type="submit"
        disabled={pending}
        className={`${primaryButtonClass} w-full`}
      >
        {pending ? labels.pending : isRegister ? labels.registerButton : labels.loginButton}
      </button>
    </form>
  );
}
