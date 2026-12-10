// Checks for the "My account" and settings forms. Plain module: used by Server Actions and tests.
import { cleanName, MAX_NAME_LENGTH, MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "./auth-form.ts";

export { MAX_NAME_LENGTH };
export const MAX_ADDRESS_LENGTH = 300;
export const MAX_NOTE_LENGTH = 2000;

export const ACCOUNT_ERRORS = [
  "address_required",
  "address_long",
  "note_required",
  "note_long",
  "name_required",
  "name_long",
  "current_password_wrong",
  "password_short",
  "password_long",
  "password_mismatch",
  "password_same",
  "server",
] as const;
export type AccountError = (typeof ACCOUNT_ERRORS)[number];

type Checked<T> = ({ ok: true } & T) | { ok: false; error: AccountError };

/** Collapses runs of spaces and trims; keeps line breaks in the description. */
const clean = (value: string) => value.replace(/[^\S\n]+/g, " ").trim();

export function checkOrder(rawAddress: string, rawNote: string): Checked<{ address: string; note: string }> {
  const address = clean(rawAddress);
  const note = clean(rawNote);
  if (!address) return { ok: false, error: "address_required" };
  if (address.length > MAX_ADDRESS_LENGTH) return { ok: false, error: "address_long" };
  if (!note) return { ok: false, error: "note_required" };
  if (note.length > MAX_NOTE_LENGTH) return { ok: false, error: "note_long" };
  return { ok: true, address, note };
}

export function checkName(rawName: string): Checked<{ name: string }> {
  const name = cleanName(rawName);
  if (!name) return { ok: false, error: "name_required" };
  if (name.length > MAX_NAME_LENGTH) return { ok: false, error: "name_long" };
  return { ok: true, name };
}

export function checkNewPassword(current: string, next: string, confirm: string): Checked<object> {
  if (next.length < MIN_PASSWORD_LENGTH) return { ok: false, error: "password_short" };
  if (next.length > MAX_PASSWORD_LENGTH) return { ok: false, error: "password_long" };
  if (next !== confirm) return { ok: false, error: "password_mismatch" };
  if (next === current) return { ok: false, error: "password_same" };
  return { ok: true };
}
