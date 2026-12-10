// Order money formula from the roadmap. Must match the order_finance view in db/schema.sql.
// All amounts are integers in diram (1 somoni = 100 diram).

export type Commission =
  | { type: "percent"; value: number } // basis points: 3000 = 30%
  | { type: "per_m2"; value: number } // diram per m2
  | { type: "fixed"; value: number } // diram per order
  | null;

export interface OrderMoneyInput {
  received: number; // prepayment + full payments
  materials: { qty: number; unitCost: number }[]; // consumed + wasted stock
  otherExpenses: number; // taxi, travel, etc.
  totalM2: number;
  commission: Commission;
}

export interface OrderMoney {
  materialCost: number;
  totalCost: number;
  grossProfit: number;
  masterShare: number;
  netProfit: number;
}

export function calculateOrderMoney(input: OrderMoneyInput): OrderMoney {
  const materialCost = Math.round(
    input.materials.reduce((sum, m) => sum + m.qty * m.unitCost, 0),
  );
  const totalCost = materialCost + input.otherExpenses;
  const grossProfit = input.received - totalCost;

  let masterShare = 0;
  if (input.commission?.type === "percent") {
    masterShare = Math.round((Math.max(grossProfit, 0) * input.commission.value) / 10000);
  } else if (input.commission?.type === "per_m2") {
    masterShare = Math.round(input.totalM2 * input.commission.value);
  } else if (input.commission?.type === "fixed") {
    masterShare = input.commission.value;
  }

  return {
    materialCost,
    totalCost,
    grossProfit,
    masterShare,
    netProfit: grossProfit - masterShare,
  };
}

export function formatSomoni(diram: number): string {
  const somoni = diram / 100;
  return `${somoni.toLocaleString("ru-RU", { maximumFractionDigits: 2 })} сомонӣ`;
}
