import { test } from "node:test";
import assert from "node:assert/strict";
import { checkPayRates, checkWorker, parsePercent, percentInputValue, type WorkerInput } from "./worker-form.ts";

// Made-up test data, not a real person.
const base: WorkerInput = {
  firstName: "  Усто ",
  lastName: "Санҷишӣ",
  phone: "90 000 00 01",
  email: " Test@Example.com ",
  status: "active",
  role: "master",
  payType: "fixed",
  fixedAmount: "150,50",
  password: "password1",
};

test("a master paid a fixed amount per order", () => {
  assert.deepEqual(checkWorker(base), {
    ok: true,
    worker: {
      firstName: "Усто",
      lastName: "Санҷишӣ",
      phone: "+992900000001",
      email: "test@example.com",
      active: true,
      role: "master",
      commissionType: "fixed",
      commissionValue: 15050,
      password: "password1",
    },
  });
});

test("percent and per m2 keep no value: the rate comes from Settings", () => {
  for (const payType of ["percent", "per_m2"]) {
    const r = checkWorker({ ...base, payType, fixedAmount: "" });
    assert.ok(r.ok);
    assert.equal(r.worker.commissionType, payType);
    assert.equal(r.worker.commissionValue, null);
  }
});

test("a client gets no pay and may have no e-mail", () => {
  const r = checkWorker({ ...base, role: "client", payType: "", email: "", status: "inactive" });
  assert.ok(r.ok);
  assert.equal(r.worker.commissionType, null);
  assert.equal(r.worker.email, null);
  assert.equal(r.worker.active, false);
});

test("errors, in the order of the form", () => {
  const err = (patch: Partial<WorkerInput>) => {
    const r = checkWorker({ ...base, ...patch });
    return r.ok ? null : r.error;
  };
  assert.equal(err({ firstName: " " }), "first_name_required");
  assert.equal(err({ lastName: "x".repeat(81) }), "last_name_long");
  assert.equal(err({ phone: "123" }), "phone_invalid");
  assert.equal(err({ email: "not-an-email" }), "email_invalid");
  assert.equal(err({ status: "maybe" }), "status_invalid");
  assert.equal(err({ role: "owner" }), "role_invalid");
  assert.equal(err({ payType: "" }), "pay_required");
  assert.equal(err({ fixedAmount: "0" }), "fixed_invalid");
  assert.equal(err({ fixedAmount: "abc" }), "fixed_invalid");
  assert.equal(err({ password: "short" }), "password_short");
});

test("percent is stored in basis points", () => {
  assert.equal(parsePercent("30"), 3000);
  assert.equal(parsePercent("12,5"), 1250);
  assert.equal(parsePercent("7.25 %"), 725);
  assert.equal(parsePercent("100"), 10000);
  assert.equal(parsePercent("100,01"), null);
  assert.equal(parsePercent("-5"), null);
  assert.equal(percentInputValue(1250), "12,5");
  assert.equal(percentInputValue(725), "7,25");
  assert.equal(percentInputValue(3000), "30");
});

test("pay rates from Settings", () => {
  assert.deepEqual(checkPayRates("30", "15"), { ok: true, rates: { percent: 3000, perM2: 1500 } });
  assert.deepEqual(checkPayRates("150", "15"), { ok: false, error: "percent_invalid" });
  assert.deepEqual(checkPayRates("30", "x"), { ok: false, error: "per_m2_invalid" });
});

test("editing: an empty password keeps the current one, a short one is still refused", () => {
  const keep = checkWorker({ ...base, password: "" }, { passwordOptional: true });
  assert.ok(keep.ok);
  assert.equal(keep.worker.password, null);
  assert.deepEqual(checkWorker({ ...base, password: "" }), { ok: false, error: "password_short" });
  assert.deepEqual(checkWorker({ ...base, password: "short" }, { passwordOptional: true }), { ok: false, error: "password_short" });
});
