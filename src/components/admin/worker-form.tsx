"use client";

import { useActionState } from "react";
import { createWorker, updatePayRates, type RatesState, type WorkerState } from "@/app/actions/workers";
import type { Dictionary } from "@/i18n/dictionaries/tg";
import {
  MAX_EMAIL_LENGTH,
  MAX_NAME_LENGTH,
  MAX_PASSWORD_LENGTH,
  PAY_TYPES,
  WORKER_ERROR_FIELD,
  WORKER_ROLES,
  type WorkerField,
} from "@/lib/worker-form";
import { Field, FormMessage, inputClass, primaryButtonClass } from "../form-ui";

type Labels = Dictionary["admin"]["workers"];
type Errors = Dictionary["admin"]["workerErrors"];

const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ""));

/** A radio styled as a selectable card. */
function Choice({
  name,
  value,
  label,
  defaultChecked,
}: {
  name: string;
  value: string;
  label: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="relative flex cursor-pointer items-center gap-3 rounded-2xl border border-line bg-white/90 px-4 py-3 text-sm font-medium text-ink transition-all duration-300 hover:border-gold/50 has-[:checked]:border-gold has-[:checked]:bg-gold-soft/40 has-[:checked]:shadow-[0_8px_20px_-14px_rgba(138,116,20,0.8)] has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-gold/20">
      <input
        type="radio"
        id={`${name}-${value}`}
        name={name}
        value={value}
        defaultChecked={defaultChecked}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-line transition-colors peer-checked:border-gold-dark peer-checked:[&>span]:scale-100"
      >
        <span className="h-2.5 w-2.5 scale-0 rounded-full bg-gold-dark transition-transform duration-300" />
      </span>
      {label}
    </label>
  );
}

function Section({ title, index, children }: { title: string; index: number; children: React.ReactNode }) {
  return (
    <fieldset
      className="animate-fade-up rounded-3xl border border-line/80 bg-white/80 p-5 shadow-[0_20px_50px_-35px_rgba(29,42,58,0.35)] backdrop-blur sm:p-7"
      style={{ animationDelay: `${80 + index * 70}ms` }}
    >
      <legend className="sr-only">{title}</legend>
      <h2 aria-hidden="true" className="mb-5 flex items-center gap-3 text-lg font-bold text-ink">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-gold to-gold-dark text-xs font-bold text-white">
          {index + 1}
        </span>
        {title}
      </h2>
      {children}
    </fieldset>
  );
}

export function WorkerForm({
  labels,
  roles,
  errors,
  percentHint,
  perM2Hint,
}: {
  labels: Labels;
  roles: Dictionary["admin"]["roles"];
  errors: Errors;
  /** Hints with the current rates from Settings, already filled in on the server. */
  percentHint: string;
  perM2Hint: string;
}) {
  const [state, action, pending] = useActionState<WorkerState, FormData>(createWorker, undefined);
  const v = state?.values ?? {};
  const errorField = state?.error ? WORKER_ERROR_FIELD[state.error] : null;
  const invalid = (field: WorkerField) => errorField === field || undefined;
  const describedBy = (field: WorkerField, hint?: boolean) =>
    [invalid(field) ? "worker-message" : null, hint ? `${field}-hint` : null].filter(Boolean).join(" ") || undefined;
  const role = v.role || "master";
  const status = v.status || "active";

  return (
    // group/form: the pay fields show and hide with CSS (:has), so they stay right after a form reset.
    <form action={action} noValidate className="group/form space-y-6">
      <Section title={labels.sectionPerson} index={0}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="firstName" label={labels.firstName}>
            <input id="firstName" name="firstName" autoComplete="off" maxLength={MAX_NAME_LENGTH} defaultValue={v.firstName ?? ""} aria-invalid={invalid("firstName")} aria-describedby={describedBy("firstName")} className={inputClass} />
          </Field>
          <Field id="lastName" label={labels.lastName}>
            <input id="lastName" name="lastName" autoComplete="off" maxLength={MAX_NAME_LENGTH} defaultValue={v.lastName ?? ""} aria-invalid={invalid("lastName")} aria-describedby={describedBy("lastName")} className={inputClass} />
          </Field>
          <Field id="phone" label={labels.phone}>
            <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="off" placeholder="+992 XX XXX XX XX" defaultValue={v.phone ?? ""} aria-invalid={invalid("phone")} aria-describedby={describedBy("phone")} className={inputClass} />
          </Field>
          <Field id="email" label={labels.email} hint={labels.emailHint}>
            <input id="email" name="email" type="email" inputMode="email" autoComplete="off" maxLength={MAX_EMAIL_LENGTH} defaultValue={v.email ?? ""} aria-invalid={invalid("email")} aria-describedby={describedBy("email", true)} className={inputClass} />
          </Field>
        </div>
      </Section>

      <Section title={labels.sectionWork} index={1}>
        <div className="space-y-6">
          <div role="radiogroup" aria-labelledby="role-label" aria-invalid={invalid("role")} className="space-y-2">
            <p id="role-label" className="text-sm font-medium text-ink">{labels.role}</p>
            <div className="grid gap-2 sm:grid-cols-3">
              {WORKER_ROLES.map((r) => (
                <Choice key={`${r}-${role}`} name="role" value={r} label={roles[r]} defaultChecked={role === r} />
              ))}
            </div>
          </div>

          <div role="radiogroup" aria-labelledby="status-label" aria-invalid={invalid("status")} aria-describedby="status-hint" className="space-y-2">
            <p id="status-label" className="text-sm font-medium text-ink">{labels.status}</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {(["active", "inactive"] as const).map((s) => (
                <Choice key={`${s}-${status}`} name="status" value={s} label={labels.statuses[s]} defaultChecked={status === s} />
              ))}
            </div>
            <p id="status-hint" className="text-xs text-steel">{labels.statusHint}</p>
          </div>

          {/* A client is not paid: this block hides while "client" is chosen. */}
          <div className="space-y-3 group-has-[#role-client:checked]/form:hidden">
            <div role="radiogroup" aria-labelledby="pay-label" aria-invalid={invalid("payType")} className="space-y-2">
              <p id="pay-label" className="text-sm font-medium text-ink">{labels.pay}</p>
              <div className="grid gap-2 lg:grid-cols-3">
                {PAY_TYPES.map((p) => (
                  <Choice key={`${p}-${v.payType ?? ""}`} name="payType" value={p} label={labels.payTypes[p]} defaultChecked={v.payType === p} />
                ))}
              </div>
            </div>
            <div className="hidden animate-pop-in group-has-[#payType-fixed:checked]/form:block">
              <Field id="fixedAmount" label={labels.fixedAmount}>
                <input id="fixedAmount" name="fixedAmount" inputMode="decimal" autoComplete="off" placeholder="150" defaultValue={v.fixedAmount ?? ""} aria-invalid={invalid("fixedAmount")} aria-describedby={describedBy("fixedAmount")} className={`${inputClass} sm:max-w-xs`} />
              </Field>
            </div>
            <p className="hidden animate-pop-in rounded-2xl bg-mist/70 px-4 py-3 text-sm text-steel group-has-[#payType-percent:checked]/form:block">{percentHint}</p>
            <p className="hidden animate-pop-in rounded-2xl bg-mist/70 px-4 py-3 text-sm text-steel group-has-[#payType-per_m2:checked]/form:block">{perM2Hint}</p>
          </div>
          <p className="hidden rounded-2xl bg-mist/70 px-4 py-3 text-sm text-steel group-has-[#role-client:checked]/form:block">{labels.noPay}</p>
        </div>
      </Section>

      <Section title={labels.sectionLogin} index={2}>
        <Field id="password" label={labels.password} hint={labels.passwordHint}>
          <input id="password" name="password" type="password" autoComplete="new-password" maxLength={MAX_PASSWORD_LENGTH} aria-invalid={invalid("password")} aria-describedby={describedBy("password", true)} className={`${inputClass} sm:max-w-md`} />
        </Field>
      </Section>

      <div className="space-y-4">
        {state?.error && <FormMessage id="worker-message" kind="error">{errors[state.error]}</FormMessage>}
        {state?.ok && state.created && (
          <FormMessage kind="ok">
            {fill(state.createdRole === "client" ? labels.createdClient : labels.created, { name: state.created })}
          </FormMessage>
        )}
        <button type="submit" disabled={pending} className={`${primaryButtonClass} w-full sm:w-auto`}>
          {pending ? labels.pending : labels.submit}
        </button>
      </div>
    </form>
  );
}

/** Settings: the percent and the amount per m2 for workers paid that way. */
export function PayRatesForm({
  labels,
  errors,
  percent,
  perM2,
}: {
  labels: Dictionary["admin"]["rates"];
  errors: Errors;
  /** Current values as form text ("30", "15,50"), or "" when not set yet. */
  percent: string;
  perM2: string;
}) {
  const [state, action, pending] = useActionState<RatesState, FormData>(updatePayRates, undefined);
  const v = state?.values;
  const errorField = state?.error ? WORKER_ERROR_FIELD[state.error] : null;
  return (
    <form action={action} noValidate className="space-y-4">
      {state?.error && <FormMessage id="rates-message" kind="error">{errors[state.error]}</FormMessage>}
      {state?.ok && <FormMessage kind="ok">{labels.saved}</FormMessage>}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="percent" label={labels.percent}>
          <input id="percent" name="percent" inputMode="decimal" autoComplete="off" placeholder="30" defaultValue={v?.percent ?? percent} aria-invalid={errorField === "percent" || undefined} aria-describedby={errorField === "percent" ? "rates-message" : undefined} className={inputClass} />
        </Field>
        <Field id="perM2" label={labels.perM2}>
          <input id="perM2" name="perM2" inputMode="decimal" autoComplete="off" placeholder="15" defaultValue={v?.perM2 ?? perM2} aria-invalid={errorField === "perM2" || undefined} aria-describedby={errorField === "perM2" ? "rates-message" : undefined} className={inputClass} />
        </Field>
      </div>
      <button type="submit" disabled={pending} className={primaryButtonClass}>
        {pending ? `${labels.save}…` : labels.save}
      </button>
    </form>
  );
}
