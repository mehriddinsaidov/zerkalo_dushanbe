import { test } from "node:test";
import assert from "node:assert/strict";
import { parseSomoni, formatSomoni, somoniInputValue } from "./money.ts";
import {
  canAssignMaster,
  canConfirm,
  canCancel,
  parseDushanbeDateTime,
  formatDushanbe,
} from "./orders.ts";

test("parseSomoni turns typed somoni into whole diram", () => {
  assert.equal(parseSomoni("1500"), 150000);
  assert.equal(parseSomoni("1 500"), 150000);
  assert.equal(parseSomoni("1500.5"), 150050);
  assert.equal(parseSomoni("1500,05"), 150005);
  assert.equal(parseSomoni(" 0 "), 0);
});

test("parseSomoni rejects negatives, letters and extra decimals", () => {
  for (const bad of ["", "-5", "12a", "1.234", "1,2,3", "."]) {
    assert.equal(parseSomoni(bad), null, bad);
  }
});

test("formatSomoni groups thousands and hides zero diram", () => {
  assert.equal(formatSomoni(150000), "1 500 сомонӣ");
  assert.equal(formatSomoni(150050), "1 500,50 сомонӣ");
  assert.equal(formatSomoni(5), "0,05 сомонӣ");
  assert.equal(formatSomoni(-2500000), "−25 000 сомонӣ");
});

test("admin steps are allowed only in the right statuses", () => {
  assert.equal(canAssignMaster("new"), true);
  assert.equal(canAssignMaster("production"), false);
  assert.equal(canConfirm("measuring", true), true);
  assert.equal(canConfirm("measuring", false), false);
  assert.equal(canConfirm("confirmed", true), false);
  assert.equal(canCancel("installation"), true);
  assert.equal(canCancel("completed"), false);
  assert.equal(canCancel("cancelled"), false);
});

test("install time is read as Dushanbe time (UTC+5)", () => {
  const date = parseDushanbeDateTime("2026-12-10T14:30");
  assert.equal(date?.toISOString(), "2026-12-10T09:30:00.000Z");
  assert.equal(formatDushanbe(date!), "10.12.2026, 14:30");
  assert.equal(parseDushanbeDateTime("10.12.2026"), null);
});

test("somoniInputValue round-trips through parseSomoni", () => {
  for (const diram of [0, 5, 150000, 150050, 99999999]) {
    assert.equal(parseSomoni(somoniInputValue(diram)), diram);
  }
});
