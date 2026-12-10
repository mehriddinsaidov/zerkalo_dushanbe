import { test } from "node:test";
import assert from "node:assert/strict";
import { checkName, checkNewPassword, checkOrder } from "./account-form.ts";

test("order needs an address and a description, both trimmed", () => {
  assert.deepEqual(checkOrder("  Душанбе,   Рӯдакӣ 10 ", " оина\n80×120 "), { ok: true, address: "Душанбе, Рӯдакӣ 10", note: "оина\n80×120" });
  assert.deepEqual(checkOrder("   ", "x"), { ok: false, error: "address_required" });
  assert.deepEqual(checkOrder("a".repeat(301), "x"), { ok: false, error: "address_long" });
  assert.deepEqual(checkOrder("Душанбе", ""), { ok: false, error: "note_required" });
  assert.deepEqual(checkOrder("Душанбе", "x".repeat(2001)), { ok: false, error: "note_long" });
});

test("name is one trimmed line up to 80 characters", () => {
  assert.deepEqual(checkName("  Алӣ \n Валиев "), { ok: true, name: "Алӣ Валиев" });
  assert.deepEqual(checkName(" "), { ok: false, error: "name_required" });
  assert.deepEqual(checkName("x".repeat(81)), { ok: false, error: "name_long" });
});

test("new password rules", () => {
  assert.deepEqual(checkNewPassword("old-pass1", "new-pass1", "new-pass1"), { ok: true });
  assert.deepEqual(checkNewPassword("old-pass1", "short", "short"), { ok: false, error: "password_short" });
  assert.deepEqual(checkNewPassword("old-pass1", "new-pass1", "new-pass2"), { ok: false, error: "password_mismatch" });
  assert.deepEqual(checkNewPassword("same-pass", "same-pass", "same-pass"), { ok: false, error: "password_same" });
});
