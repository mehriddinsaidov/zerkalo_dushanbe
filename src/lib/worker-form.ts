// Checks for the admin forms: a new worker, and the pay rates in Settings.
// Plain module: used by Server Actions, tests and Client Components.
import { cleanName, MAX_NAME_LENGTH, MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "./auth-form.ts";
import { parseSomoni } from "./money.ts";
import { normalizePhone } from "./phone.ts";

export { MAX_NAME_LENGTH, MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH };
export const MAX_EMAIL_LENGTH = 254;

/** Roles the admin may give. The owner is made only with `npm run create-user`. */
export const WORKER_ROLES = ["admin", "master", "client"] as const;
export type WorkerRole = (typeof WORKER_ROLES)[number];

/** How a worker is paid for an order. Percent and per m2 use the rates from Settings. */
export const PAY_TYPES = ["fixed", "percent", "per_m2"] as const;
export type PayType = (typeof PAY_TYPES)[number];

/** Roles that get paid per order, so the form asks how. A client is not paid. */
export const PAID_ROLES: readonly WorkerRole[] = ["admin", "master"];

export const WORKER_ERRORS = [
  "first_name_required",
  "first_name_long",
  "last_name_required",
  "last_name_long",
  "phone_invalid",
  "phone_taken",
  "email_invalid",
  "email_taken",
  "status_invalid",
  "role_invalid",
  "pay_required",
  "fixed_invalid",
  "password_short",
  "password_long",
  "percent_invalid",
  "per_m2_invalid",
  "not_found",
  "owner_locked",
  "self_locked",
  "server",
] as const;
export type WorkerError = (typeof WORKER_ERRORS)[number];

export type WorkerField =
  | "firstName"
  | "lastName"
  | "phone"
  | "email"
  | "status"
  | "role"
  | "payType"
  | "fixedAmount"
  | "password"
  | "percent"
  | "perM2";

/** Which input an error belongs to, for aria-invalid. */
export const WORKER_ERROR_FIELD: Record<WorkerError, WorkerField | null> = {
  first_name_required: "firstName",
  first_name_long: "firstName",
  last_name_required: "lastName",
  last_name_long: "lastName",
  phone_invalid: "phone",
  phone_taken: "phone",
  email_invalid: "email",
  email_taken: "email",
  status_invalid: "status",
  role_invalid: "role",
  pay_required: "payType",
  fixed_invalid: "fixedAmount",
  password_short: "password",
  password_long: "password",
  percent_invalid: "percent",
  per_m2_invalid: "perM2",
  not_found: null,
  owner_locked: null,
  self_locked: "role",
  server: null,
};

export type WorkerInput = {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  status: string;
  role: string;
  payType: string;
  fixedAmount: string;
  password: string;
};

export type Worker = {
  firstName: string;
  lastName: string;
  phone: string;
  email: string | null;
  active: boolean;
  role: WorkerRole;
  /** null for a client. */
  commissionType: PayType | null;
  /** fixed: diram per order. null for percent and per m2: those use the rates from Settings. */
  commissionValue: number | null;
  /** null when editing and the password field was left empty: keep the current password. */
  password: string | null;
};

type Checked<T> = ({ ok: true } & T) | { ok: false; error: WorkerError };

const isOneOf = <T extends string>(list: readonly T[], value: string): value is T =>
  (list as readonly string[]).includes(value);

// Simple shape check; the address is not verified.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** `passwordOptional`: editing a worker, where an empty password keeps the current one. */
export function checkWorker(input: WorkerInput, { passwordOptional = false } = {}): Checked<{ worker: Worker }> {
  const firstName = cleanName(input.firstName);
  if (!firstName) return { ok: false, error: "first_name_required" };
  if (firstName.length > MAX_NAME_LENGTH) return { ok: false, error: "first_name_long" };
  const lastName = cleanName(input.lastName);
  if (!lastName) return { ok: false, error: "last_name_required" };
  if (lastName.length > MAX_NAME_LENGTH) return { ok: false, error: "last_name_long" };

  const phone = normalizePhone(input.phone);
  if (!phone) return { ok: false, error: "phone_invalid" };

  const emailText = input.email.trim().toLowerCase();
  if (emailText && (emailText.length > MAX_EMAIL_LENGTH || !EMAIL.test(emailText))) {
    return { ok: false, error: "email_invalid" };
  }

  if (input.status !== "active" && input.status !== "inactive") return { ok: false, error: "status_invalid" };
  if (!isOneOf(WORKER_ROLES, input.role)) return { ok: false, error: "role_invalid" };
  const role = input.role;

  let commissionType: PayType | null = null;
  let commissionValue: number | null = null;
  if (PAID_ROLES.includes(role)) {
    if (!isOneOf(PAY_TYPES, input.payType)) return { ok: false, error: "pay_required" };
    commissionType = input.payType;
    if (commissionType === "fixed") {
      const amount = parseSomoni(input.fixedAmount);
      if (amount === null || amount === 0 || amount > 2_000_000_000) return { ok: false, error: "fixed_invalid" };
      commissionValue = amount;
    }
  }

  const keepPassword = passwordOptional && input.password === "";
  if (!keepPassword) {
    if (input.password.length < MIN_PASSWORD_LENGTH) return { ok: false, error: "password_short" };
    if (input.password.length > MAX_PASSWORD_LENGTH) return { ok: false, error: "password_long" };
  }

  return {
    ok: true,
    worker: {
      firstName,
      lastName,
      phone,
      email: emailText || null,
      active: input.status === "active",
      role,
      commissionType,
      commissionValue,
      password: keepPassword ? null : input.password,
    },
  };
}

/** "30", "12,5", "7.25" -> basis points (3000, 1250, 725). 0 to 100 percent, up to 2 decimals. */
export function parsePercent(input: string): number | null {
  const text = input.replace(/[\s%]/g, "").replace(",", ".");
  const match = /^(\d{1,3})(?:\.(\d{1,2}))?$/.exec(text);
  if (!match) return null;
  const value = Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
  return value <= 10000 ? value : null;
}

/** 3000 -> "30", 1250 -> "12,5", for a form field that parsePercent reads back. */
export function percentInputValue(basisPoints: number): string {
  const rest = basisPoints % 100;
  const fraction = rest === 0 ? "" : "," + String(rest).padStart(2, "0").replace(/0$/, "");
  return `${Math.trunc(basisPoints / 100)}${fraction}`;
}

export type PayRates = { percent: number; perM2: number };

export function checkPayRates(percentText: string, perM2Text: string): Checked<{ rates: PayRates }> {
  const percent = parsePercent(percentText);
  if (percent === null) return { ok: false, error: "percent_invalid" };
  const perM2 = parseSomoni(perM2Text);
  if (perM2 === null || perM2 > 2_000_000_000) return { ok: false, error: "per_m2_invalid" };
  return { ok: true, rates: { percent, perM2 } };
}
