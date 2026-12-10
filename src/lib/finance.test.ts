import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateOrderMoney } from "./finance.ts";

test("percent commission: same numbers as the order_finance view check", () => {
  // 1000 somoni received, 2 m2 mirror at 150 somoni, 50 somoni taxi, master 30%
  const r = calculateOrderMoney({
    received: 100000,
    materials: [{ qty: 2, unitCost: 15000 }],
    otherExpenses: 5000,
    totalM2: 2,
    commission: { type: "percent", value: 3000 },
  });
  assert.deepEqual(r, {
    materialCost: 30000,
    totalCost: 35000,
    grossProfit: 65000,
    masterShare: 19500,
    netProfit: 45500,
  });
});

test("per_m2 commission", () => {
  const r = calculateOrderMoney({
    received: 100000,
    materials: [{ qty: 2.5, unitCost: 15000 }],
    otherExpenses: 0,
    totalM2: 2.5,
    commission: { type: "per_m2", value: 4000 },
  });
  assert.equal(r.materialCost, 37500);
  assert.equal(r.masterShare, 10000);
  assert.equal(r.netProfit, 52500);
});

test("loss-making order gives the master nothing on percent", () => {
  const r = calculateOrderMoney({
    received: 20000,
    materials: [{ qty: 2, unitCost: 15000 }],
    otherExpenses: 0,
    totalM2: 2,
    commission: { type: "percent", value: 3000 },
  });
  assert.equal(r.grossProfit, -10000);
  assert.equal(r.masterShare, 0);
  assert.equal(r.netProfit, -10000);
});

test("fixed commission: the same amount whatever the profit", () => {
  const r = calculateOrderMoney({
    received: 100000,
    materials: [{ qty: 2, unitCost: 15000 }],
    otherExpenses: 5000,
    totalM2: 2,
    commission: { type: "fixed", value: 20000 },
  });
  assert.deepEqual(r, {
    materialCost: 30000,
    totalCost: 35000,
    grossProfit: 65000,
    masterShare: 20000,
    netProfit: 45000,
  });
});
