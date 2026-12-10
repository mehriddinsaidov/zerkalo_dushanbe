// Checks for the login and registration forms. Plain module: used by Server Actions,
// tests and Client Components (to point the error at the right field).
import { normalizePhone } from "./phone.ts";

export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 128;
export const MAX_NAME_LENGTH = 80;

export const AUTH_ERRORS = [
  "name_required",
  "name_long",
  "phone_invalid",
  "password_required",
  "password_short",
  "password_long",
  "password_mismatch",
  "wrong_credentials",
  "phone_taken",
  "server",
] as const;
export type AuthError = (typeof AUTH_ERRORS)[number];

export type AuthField = "name" | "phone" | "password" | "confirm";

/** Which input an error belongs to, for aria-invalid and focus. */
export const ERROR_FIELD: Record<AuthError, AuthField | null> = {
  name_required: "name",
  name_long: "name",
  phone_invalid: "phone",
  password_required: "password",
  password_short: "password",
  password_long: "password",
  password_mismatch: "confirm",
  wrong_credentials: null,
  phone_taken: "phone",
  server: null,
};

type Result = { ok: true; phone: string } | { ok: false; error: AuthError };

/** One line, single spaces, trimmed. Shared with the settings form. */
export function cleanName(raw: string): string {
  return raw.replace(/\s+/g, " ").trim();
}

export function checkLogin(rawPhone: string, password: string): Result {
  const phone = normalizePhone(rawPhone);
  if (!phone) return { ok: false, error: "phone_invalid" };
  if (!password) return { ok: false, error: "password_required" };
  if (password.length > MAX_PASSWORD_LENGTH) return { ok: false, error: "wrong_credentials" };
  return { ok: true, phone };
}

export function checkRegistration(
  rawName: string,
  rawPhone: string,
  password: string,
  confirm: string,
): { ok: true; name: string; phone: string } | { ok: false; error: AuthError } {
  const name = cleanName(rawName);
  if (!name) return { ok: false, error: "name_required" };
  if (name.length > MAX_NAME_LENGTH) return { ok: false, error: "name_long" };
  const phone = normalizePhone(rawPhone);
  if (!phone) return { ok: false, error: "phone_invalid" };
  if (!password) return { ok: false, error: "password_required" };
  if (password.length < MIN_PASSWORD_LENGTH) return { ok: false, error: "password_short" };
  if (password.length > MAX_PASSWORD_LENGTH) return { ok: false, error: "password_long" };
  if (password !== confirm) return { ok: false, error: "password_mismatch" };
  return { ok: true, name, phone };
}
