"use client";

import { useActionState, useState } from "react";
import { updateWorker, type WorkerState } from "@/app/actions/workers";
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
import { FormMessage, inputClass } from "../form-ui";

type Labels = Dictionary["admin"]["workers"];
type Roles = Dictionary["admin"]["roles"];

/** What the page shows, already formatted on the server. */
export type WorkerView = {
  id: number;
  name: string;
  lastName: string;
  phone: string;
  email: string;
  role: keyof Roles;
  active: boolean;
  /** "150 сомонӣ барои заказ", or "—" when the worker is not paid. */
  payText: string;
  /** Pay type and where the rate comes from, or the "not set" warning. */
  payNote: string | null;
  payWarning: boolean;
  addedAt: string;
  /** The form's starting values (fixed amount as "150,50"). */
  initial: Record<string, string>;
};

const editButtonClass =
  "btn-shine inline-flex items-center gap-2 rounded-full bg-gradient-to-br from-gold to-gold-dark px-5 py-2.5 text-sm font-semibold text-white " +
  "shadow-[0_10px_24px_-12px_rgba(138,116,20,0.85)] transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 " +
  "disabled:pointer-events-none disabled:opacity-60";
const cancelButtonClass =
  "inline-flex items-center rounded-full border border-line bg-white px-5 py-2.5 text-sm font-semibold text-ink transition-all duration-300 hover:border-steel/40 hover:bg-mist/60";
const cardClass = "rounded-2xl border border-line/70 bg-white/80 px-4 py-3.5 transition-all duration-300";
const editCardClass = `${cardClass} border-gold/30 bg-white focus-within:border-gold focus-within:ring-4 focus-within:ring-gold/15`;
const smallInputClass = `${inputClass} mt-1.5 !rounded-xl !px-3 !py-2`;

function PencilIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14.5 6.5l3 3M4 20l1-4L15.5 5.5a2.1 2.1 0 0 1 3 3L8 19z" />
    </svg>
  );
}

function StatusBadge({ active, labels }: { active: boolean; labels: Labels }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${active ? "bg-emerald-50 text-emerald-700" : "bg-mist text-steel"}`}>
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${active ? "bg-emerald-500" : "bg-steel/60"}`} />
      {labels.statuses[active ? "active" : "inactive"]}
    </span>
  );
}

function ViewField({ label, children, index }: { label: string; children: React.ReactNode; index: number }) {
  return (
    <div style={{ animationDelay: `${60 + index * 40}ms` }} className={`animate-fade-up ${cardClass}`}>
      <dt className="text-xs font-medium text-steel">{label}</dt>
      <dd className="mt-1 break-words font-semibold text-ink">{children}</dd>
    </div>
  );
}

/** The worker's details; "Edit" turns the same cards into form fields, on this page. */
export function WorkerProfile({
  worker,
  canEdit,
  isSelf,
  labels,
  roles,
  errors,
  percentHint,
  perM2Hint,
}: {
  worker: WorkerView;
  /** False for the owner, who is managed only with `npm run create-user`. */
  canEdit: boolean;
  /** The signed-in admin: their own role and status cannot change. */
  isSelf: boolean;
  labels: Labels;
  roles: Roles;
  errors: Dictionary["admin"]["workerErrors"];
  percentHint: string;
  perM2Hint: string;
}) {
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const fullName = [worker.name, worker.lastName].filter(Boolean).join(" ");

  const header = (actions: React.ReactNode) => (
    <div className="flex flex-wrap items-center gap-4 bg-gradient-to-br from-gold-soft/60 via-white to-white p-5 sm:p-6">
      <span aria-hidden="true" className="flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-gold to-gold-dark text-2xl font-bold text-white shadow-[0_12px_28px_-14px_rgba(138,116,20,0.9)]">
        {worker.name.slice(0, 1).toUpperCase()}
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="truncate text-xl font-extrabold text-ink sm:text-2xl">{fullName}</h2>
        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm">
          <span className="font-semibold text-gold-dark">{roles[worker.role]}</span>
          <StatusBadge active={worker.active} labels={labels} />
        </div>
      </div>
      {actions}
    </div>
  );

  return (
    <div>
      <section className="animate-fade-up overflow-hidden rounded-3xl border border-line/80 bg-white/85 shadow-[0_20px_50px_-35px_rgba(29,42,58,0.35)] backdrop-blur">
        {editing ? (
          <EditFields
            worker={worker}
            isSelf={isSelf}
            labels={labels}
            roles={roles}
            errors={errors}
            percentHint={percentHint}
            perM2Hint={perM2Hint}
            header={header}
            onCancel={() => setEditing(false)}
            onSaved={() => {
              setEditing(false);
              setSaved(true);
            }}
          />
        ) : (
          <>
            {header(
              canEdit && (
                <button
                  type="button"
                  onClick={() => {
                    setSaved(false);
                    setEditing(true);
                  }}
                  className={editButtonClass}
                >
                  <PencilIcon />
                  {labels.edit}
                </button>
              ),
            )}
            {saved && (
              <div className="px-5 pt-5 sm:px-6">
                <FormMessage kind="ok">{labels.saved}</FormMessage>
              </div>
            )}
            <dl className="grid gap-3 p-5 sm:grid-cols-2 sm:p-6">
              <ViewField label={labels.firstName} index={0}>{worker.name}</ViewField>
              <ViewField label={labels.lastName} index={1}>{worker.lastName || "—"}</ViewField>
              <ViewField label={labels.phone} index={2}>
                <a href={`tel:${worker.phone}`} dir="ltr" className="text-gold-dark underline-offset-4 hover:underline">{worker.phone}</a>
              </ViewField>
              <ViewField label={labels.email} index={3}>
                {worker.email ? (
                  <a href={`mailto:${worker.email}`} className="text-gold-dark underline-offset-4 hover:underline">{worker.email}</a>
                ) : (
                  <span className="font-normal text-steel">{labels.noEmail}</span>
                )}
              </ViewField>
              <ViewField label={labels.role} index={4}>{roles[worker.role]}</ViewField>
              <ViewField label={labels.status} index={5}>{labels.statuses[worker.active ? "active" : "inactive"]}</ViewField>
              <ViewField label={labels.pay} index={6}>
                <span className="block">{worker.payText}</span>
                {worker.payNote && (
                  <span className={`mt-0.5 block text-xs font-normal ${worker.payWarning ? "text-amber-700" : "text-steel"}`}>{worker.payNote}</span>
                )}
              </ViewField>
              <ViewField label={labels.addedAt} index={7}>{worker.addedAt}</ViewField>
            </dl>
          </>
        )}
      </section>
      {!canEdit && <p className="mt-4 text-sm text-steel">{labels.ownerNote}</p>}
    </div>
  );
}

/** Edit mode: mounted only while editing, so Cancel also clears old errors. */
function EditFields({
  worker,
  isSelf,
  labels,
  roles,
  errors,
  percentHint,
  perM2Hint,
  header,
  onCancel,
  onSaved,
}: {
  worker: WorkerView;
  isSelf: boolean;
  labels: Labels;
  roles: Roles;
  errors: Dictionary["admin"]["workerErrors"];
  percentHint: string;
  perM2Hint: string;
  header: (actions: React.ReactNode) => React.ReactNode;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const [state, action, pending] = useActionState<WorkerState, FormData>(async (prev, formData) => {
    const result = await updateWorker(prev, formData);
    // The action calls refresh(), so the page comes back with the saved values.
    if (result?.ok) onSaved();
    return result;
  }, undefined);

  const v = state?.values ?? worker.initial;
  const [role, setRole] = useState(v.role || worker.role);
  const [payType, setPayType] = useState(v.payType ?? "");
  const errorField = state?.error ? WORKER_ERROR_FIELD[state.error] : null;
  const invalid = (field: WorkerField) => errorField === field || undefined;
  const describedBy = (field: WorkerField) => (invalid(field) ? "worker-message" : undefined);
  const paid = role !== "client";
  const status = v.status || (worker.active ? "active" : "inactive");

  return (
    <form action={action} noValidate>
      <input type="hidden" name="id" value={worker.id} />
      {header(
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onCancel} disabled={pending} className={cancelButtonClass}>
            {labels.cancel}
          </button>
          <button type="submit" disabled={pending} className={editButtonClass}>
            {pending ? labels.pending : labels.save}
          </button>
        </div>,
      )}

      {state?.error && (
        <div className="px-5 pt-5 sm:px-6">
          <FormMessage id="worker-message" kind="error">{errors[state.error]}</FormMessage>
        </div>
      )}

      <div className="grid gap-3 p-5 sm:grid-cols-2 sm:p-6">
        <div className={editCardClass}>
          <label htmlFor="firstName" className="text-xs font-medium text-steel">{labels.firstName}</label>
          <input id="firstName" name="firstName" autoFocus autoComplete="off" maxLength={MAX_NAME_LENGTH} defaultValue={v.firstName ?? ""} aria-invalid={invalid("firstName")} aria-describedby={describedBy("firstName")} className={smallInputClass} />
        </div>
        <div className={editCardClass}>
          <label htmlFor="lastName" className="text-xs font-medium text-steel">{labels.lastName}</label>
          <input id="lastName" name="lastName" autoComplete="off" maxLength={MAX_NAME_LENGTH} defaultValue={v.lastName ?? ""} aria-invalid={invalid("lastName")} aria-describedby={describedBy("lastName")} className={smallInputClass} />
        </div>
        <div className={editCardClass}>
          <label htmlFor="phone" className="text-xs font-medium text-steel">{labels.phone}</label>
          <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="off" placeholder="+992 XX XXX XX XX" defaultValue={v.phone ?? ""} aria-invalid={invalid("phone")} aria-describedby={describedBy("phone")} className={smallInputClass} />
        </div>
        <div className={editCardClass}>
          <label htmlFor="email" className="text-xs font-medium text-steel">
            {labels.email} <span className="font-normal">· {labels.emailHint}</span>
          </label>
          <input id="email" name="email" type="email" inputMode="email" autoComplete="off" maxLength={MAX_EMAIL_LENGTH} defaultValue={v.email ?? ""} aria-invalid={invalid("email")} aria-describedby={describedBy("email")} className={smallInputClass} />
        </div>

        {isSelf ? (
          <>
            <input type="hidden" name="role" value={role} />
            <input type="hidden" name="status" value={status} />
            <div className={`${cardClass} bg-mist/40`}>
              <p className="text-xs font-medium text-steel">{labels.role}</p>
              <p className="mt-1 font-semibold text-ink">{roles[role as keyof Roles]}</p>
            </div>
            <div className={`${cardClass} bg-mist/40`}>
              <p className="text-xs font-medium text-steel">{labels.status}</p>
              <p className="mt-1 font-semibold text-ink">{labels.statuses[status === "inactive" ? "inactive" : "active"]}</p>
            </div>
            <p className="rounded-2xl bg-gold-soft/40 px-4 py-3 text-sm text-gold-dark sm:col-span-2">{labels.selfNote}</p>
          </>
        ) : (
          <>
            <div className={editCardClass}>
              <label htmlFor="role" className="text-xs font-medium text-steel">{labels.role}</label>
              <select id="role" name="role" value={role} onChange={(e) => setRole(e.target.value)} aria-invalid={invalid("role")} aria-describedby={describedBy("role")} className={smallInputClass}>
                {WORKER_ROLES.map((r) => (
                  <option key={r} value={r}>{roles[r]}</option>
                ))}
              </select>
            </div>
            <div className={editCardClass}>
              <label htmlFor="status" className="text-xs font-medium text-steel">{labels.status}</label>
              <select id="status" name="status" key={status} defaultValue={status} aria-invalid={invalid("status")} aria-describedby="status-hint" className={smallInputClass}>
                <option value="active">{labels.statuses.active}</option>
                <option value="inactive">{labels.statuses.inactive}</option>
              </select>
              <p id="status-hint" className="mt-1.5 text-xs text-steel">{labels.statusHint}</p>
            </div>
          </>
        )}

        <div className={paid ? editCardClass : `${cardClass} bg-mist/40`}>
          {paid ? (
            <>
              <label htmlFor="payType" className="text-xs font-medium text-steel">{labels.pay}</label>
              <select id="payType" name="payType" value={payType} onChange={(e) => setPayType(e.target.value)} aria-invalid={invalid("payType")} aria-describedby={describedBy("payType")} className={smallInputClass}>
                <option value="" disabled>—</option>
                {PAY_TYPES.map((p) => (
                  <option key={p} value={p}>{labels.payTypes[p]}</option>
                ))}
              </select>
              {payType === "fixed" && (
                <div className="mt-3 animate-pop-in">
                  <label htmlFor="fixedAmount" className="text-xs font-medium text-steel">{labels.fixedAmount}</label>
                  <input id="fixedAmount" name="fixedAmount" inputMode="decimal" autoComplete="off" placeholder="150" defaultValue={v.fixedAmount ?? ""} aria-invalid={invalid("fixedAmount")} aria-describedby={describedBy("fixedAmount")} className={smallInputClass} />
                </div>
              )}
              {payType === "percent" && <p className="mt-2 animate-pop-in text-xs text-steel">{percentHint}</p>}
              {payType === "per_m2" && <p className="mt-2 animate-pop-in text-xs text-steel">{perM2Hint}</p>}
            </>
          ) : (
            <>
              <p className="text-xs font-medium text-steel">{labels.pay}</p>
              <p className="mt-1 text-sm text-steel">{labels.noPay}</p>
            </>
          )}
        </div>

        <div className={`${cardClass} bg-mist/40`}>
          <p className="text-xs font-medium text-steel">{labels.addedAt}</p>
          <p className="mt-1 font-semibold text-ink">{worker.addedAt}</p>
        </div>

        <div className={`${editCardClass} sm:col-span-2`}>
          <label htmlFor="password" className="text-xs font-medium text-steel">{labels.newPassword}</label>
          <input id="password" name="password" type="password" autoComplete="new-password" maxLength={MAX_PASSWORD_LENGTH} aria-invalid={invalid("password")} aria-describedby={invalid("password") ? "worker-message password-hint" : "password-hint"} className={`${smallInputClass} sm:max-w-md`} />
          <p id="password-hint" className="mt-1.5 text-xs text-steel">{labels.newPasswordHint}</p>
        </div>
      </div>
    </form>
  );
}
