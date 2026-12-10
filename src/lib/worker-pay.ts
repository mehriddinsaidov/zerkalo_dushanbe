import type { Dictionary } from "@/i18n/dictionaries/tg";
import { formatSomoni } from "./money";
import type { CurrentPayRates } from "./pay-rates";
import { percentInputValue } from "./worker-form";

export const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ""));

type Pay = { commissionType: "fixed" | "percent" | "per_m2" | null; commissionValue: number | null };

/** "150 сомонӣ барои заказ", "30% аз заказ"; percent and per m2 use the worker's own value or the rate from Settings. */
export function payText(w: Pay, rates: CurrentPayRates, dict: Dictionary): string {
  const t = dict.admin.workers.payShort;
  const money = (diram: number) => formatSomoni(diram, dict.account.currency);
  if (w.commissionType === "fixed" && w.commissionValue !== null) return fill(t.fixed, { amount: money(w.commissionValue) });
  if (w.commissionType === "percent") {
    const value = w.commissionValue ?? rates.percent;
    return value === null ? dict.admin.workers.payTypes.percent : fill(t.percent, { value: `${percentInputValue(value)}%` });
  }
  if (w.commissionType === "per_m2") {
    const value = w.commissionValue ?? rates.perM2;
    return value === null ? dict.admin.workers.payTypes.per_m2 : fill(t.per_m2, { amount: money(value) });
  }
  return t.none;
}
