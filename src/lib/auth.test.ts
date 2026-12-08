import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizePhone } from "./phone.ts";
import { hashPassword, verifyPassword, DUMMY_HASH } from "./password.ts";

test("normalizePhone accepts common Tajik formats", () => {
  for (const input of ["+992 92 123 45 67", "992921234567", "92-123-45-67", "00992921234567"]) {
    assert.equal(normalizePhone(input), "+992921234567", input);
  }
});

test("normalizePhone rejects other numbers", () => {
  for (const input of ["", "12345", "+7 912 345 67 89", "+9929212345678"]) {
    assert.equal(normalizePhone(input), null, input);
  }
});

test("password hash verifies only the right password", async () => {
  const hash = await hashPassword("Oina2026!");
  assert.match(hash, /^scrypt\$16384\$8\$1\$/);
  assert.equal(await verifyPassword("Oina2026!", hash), true);
  assert.equal(await verifyPassword("oina2026!", hash), false);
});

test("two hashes of the same password differ (random salt)", async () => {
  assert.notEqual(await hashPassword("same-password"), await hashPassword("same-password"));
});

test("dummy and malformed hashes never verify", async () => {
  assert.equal(await verifyPassword("anything", DUMMY_HASH), false);
  assert.equal(await verifyPassword("anything", "not-a-hash"), false);
});
