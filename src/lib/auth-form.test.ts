import { test } from "node:test";
import assert from "node:assert/strict";
import { checkLogin, checkRegistration } from "./auth-form.ts";

test("registration needs a name, a valid phone, 8+ characters and a matching confirmation", () => {
  assert.deepEqual(checkRegistration("  Алӣ   Валиев ", "92 111 22 33", "secret123", "secret123"), { ok: true, name: "Алӣ Валиев", phone: "+992921112233" });
  assert.deepEqual(checkRegistration(" ", "921112233", "secret123", "secret123"), { ok: false, error: "name_required" });
  assert.deepEqual(checkRegistration("x".repeat(81), "921112233", "secret123", "secret123"), { ok: false, error: "name_long" });
  assert.deepEqual(checkRegistration("Алӣ", "123", "secret123", "secret123"), { ok: false, error: "phone_invalid" });
  assert.deepEqual(checkRegistration("Алӣ", "921112233", "", ""), { ok: false, error: "password_required" });
  assert.deepEqual(checkRegistration("Алӣ", "921112233", "short", "short"), { ok: false, error: "password_short" });
  assert.deepEqual(checkRegistration("Алӣ", "921112233", "x".repeat(129), "x".repeat(129)), { ok: false, error: "password_long" });
  assert.deepEqual(checkRegistration("Алӣ", "921112233", "secret123", "secret124"), { ok: false, error: "password_mismatch" });
});

test("login checks only the format, never the password length rule", () => {
  assert.deepEqual(checkLogin("+992 92 111 22 33", "old"), { ok: true, phone: "+992921112233" });
  assert.deepEqual(checkLogin("abc", "x"), { ok: false, error: "phone_invalid" });
  assert.deepEqual(checkLogin("921112233", ""), { ok: false, error: "password_required" });
});
