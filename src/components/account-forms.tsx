"use client";

import { useActionState } from "react";
import { changePassword, createMyOrder, updateName, type AccountState } from "@/app/actions/account";
import { MAX_ADDRESS_LENGTH, MAX_NAME_LENGTH, MAX_NOTE_LENGTH } from "@/lib/account-form";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "@/lib/auth-form";
import type { Dictionary } from "@/i18n/dictionaries/tg";
import { Field, FormMessage, inputClass, primaryButtonClass } from "./form-ui";

type Errors = Dictionary["accountErrors"];

const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ""));

export function OrderForm({ labels, errors }: { labels: Dictionary["account"]; errors: Errors }) {
  const [state, action, pending] = useActionState<AccountState, FormData>(createMyOrder, undefined);
  const error = state?.error;
  const invalid = (field: "address" | "note") =>
    (field === "address" ? error?.startsWith("address") : error?.startsWith("note")) || undefined;

  return (
    <form action={action} className="space-y-4" noValidate>
      {error && <FormMessage id="order-error" kind="error">{errors[error]}</FormMessage>}
      {state?.ok && state.orderNumber && (
        <FormMessage kind="ok">{fill(labels.orderSent, { number: state.orderNumber })}</FormMessage>
      )}
      <Field id="address" label={labels.address}>
        <input
          id="address"
          name="address"
          autoComplete="street-address"
          required
          maxLength={MAX_ADDRESS_LENGTH}
          placeholder={labels.addressPlaceholder}
          defaultValue={state?.values?.address ?? ""}
          key={`a-${state?.values?.address ?? ""}-${state?.orderNumber ?? ""}`}
          aria-invalid={invalid("address")}
          aria-describedby={invalid("address") ? "order-error" : undefined}
          className={inputClass}
        />
      </Field>
      <Field id="note" label={labels.note}>
        <textarea
          id="note"
          name="note"
          rows={4}
          required
          maxLength={MAX_NOTE_LENGTH}
          placeholder={labels.notePlaceholder}
          defaultValue={state?.values?.note ?? ""}
          key={`n-${state?.values?.note ?? ""}-${state?.orderNumber ?? ""}`}
          aria-invalid={invalid("note")}
          aria-describedby={invalid("note") ? "order-error" : undefined}
          className={`${inputClass} resize-y`}
        />
      </Field>
      <button type="submit" disabled={pending} className={`${primaryButtonClass} w-full sm:w-auto`}>
        {pending ? labels.pending : labels.submitOrder}
      </button>
    </form>
  );
}

export function NameForm({ name, labels, errors }: { name: string; labels: Dictionary["settings"]; errors: Errors }) {
  const [state, action, pending] = useActionState<AccountState, FormData>(updateName, undefined);
  const value = state?.values?.name ?? name;
  return (
    <form action={action} className="space-y-4" noValidate>
      {state?.error && <FormMessage id="name-error" kind="error">{errors[state.error]}</FormMessage>}
      {state?.ok && <FormMessage kind="ok">{labels.nameSaved}</FormMessage>}
      <Field id="name" label={labels.name}>
        <input
          id="name"
          name="name"
          autoComplete="name"
          required
          maxLength={MAX_NAME_LENGTH}
          defaultValue={value}
          key={value}
          aria-invalid={Boolean(state?.error) || undefined}
          aria-describedby={state?.error ? "name-error" : undefined}
          className={inputClass}
        />
      </Field>
      <button type="submit" disabled={pending} className={primaryButtonClass}>
        {pending ? labels.pending : labels.saveName}
      </button>
    </form>
  );
}

export function PasswordForm({ labels, errors }: { labels: Dictionary["settings"]; errors: Errors }) {
  const [state, action, pending] = useActionState<AccountState, FormData>(changePassword, undefined);
  const error = state?.error;
  const field =
    error === "current_password_wrong" ? "current" : error === "password_mismatch" ? "confirm" : error ? "password" : null;
  const props = (id: "current" | "password" | "confirm") => ({
    id,
    name: id,
    type: "password",
    required: true,
    maxLength: MAX_PASSWORD_LENGTH,
    autoComplete: id === "current" ? "current-password" : "new-password",
    "aria-invalid": field === id || undefined,
    "aria-describedby": [id === "password" ? "password-hint" : "", field === id ? "password-error" : ""].filter(Boolean).join(" ") || undefined,
    className: inputClass,
  });

  return (
    <form action={action} className="space-y-4" noValidate>
      {error && <FormMessage id="password-error" kind="error">{errors[error]}</FormMessage>}
      {state?.ok && <FormMessage kind="ok">{labels.passwordSaved}</FormMessage>}
      <Field id="current" label={labels.currentPassword}>
        <input {...props("current")} />
      </Field>
      <Field id="password" label={labels.newPassword} hint={labels.newPasswordHint}>
        <input {...props("password")} minLength={MIN_PASSWORD_LENGTH} />
      </Field>
      <Field id="confirm" label={labels.confirmPassword}>
        <input {...props("confirm")} minLength={MIN_PASSWORD_LENGTH} />
      </Field>
      <button type="submit" disabled={pending} className={primaryButtonClass}>
        {pending ? labels.pending : labels.savePassword}
      </button>
    </form>
  );
}
