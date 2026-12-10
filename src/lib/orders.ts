// Order statuses, labels and which admin steps are allowed in which status.
// The SQL in src/app/admin/actions.ts checks the same rules in its WHERE clauses.

export const ORDER_STATUSES = [
  "new",
  "measuring",
  "confirmed",
  "production",
  "installation",
  "completed",
  "cancelled",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_SOURCES = ["instagram", "whatsapp", "phone", "website", "referral"] as const;
export type OrderSource = (typeof ORDER_SOURCES)[number];

export const PAYMENT_METHODS = ["cash", "card", "wallet"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const statusLabel: Record<OrderStatus, string> = {
  new: "Нав",
  measuring: "Ченкунӣ",
  confirmed: "Тасдиқшуда",
  production: "Истеҳсол",
  installation: "Насб",
  completed: "Анҷомёфта",
  cancelled: "Бекоршуда",
};

export const sourceLabel: Record<OrderSource, string> = {
  instagram: "Instagram",
  whatsapp: "WhatsApp",
  phone: "Занг",
  website: "Сайт",
  referral: "Тавсия",
};

export const paymentMethodLabel: Record<PaymentMethod, string> = {
  cash: "Нақд",
  card: "Корт",
  wallet: "Ҳамён",
};

// Statuses shown as Kanban columns, in order.
export const BOARD_STATUSES = [
  "new",
  "measuring",
  "confirmed",
  "production",
  "installation",
] as const satisfies readonly OrderStatus[];

export const ASSIGNABLE_STATUSES = [
  "new",
  "measuring",
  "confirmed",
] as const satisfies readonly OrderStatus[];
export const CONFIRMABLE_STATUSES = ["new", "measuring"] as const satisfies readonly OrderStatus[];
export const CANCELLABLE_STATUSES = [
  "new",
  "measuring",
  "confirmed",
  "production",
  "installation",
] as const satisfies readonly OrderStatus[];

const has = (list: readonly OrderStatus[], status: OrderStatus) => list.includes(status);

// Admin assigns or changes the master before work starts.
export const canAssignMaster = (status: OrderStatus) => has(ASSIGNABLE_STATUSES, status);
// Admin confirms price and date; a master must already be assigned.
export const canConfirm = (status: OrderStatus, hasMaster: boolean) =>
  hasMaster && has(CONFIRMABLE_STATUSES, status);
// Any open order can be cancelled, always with a reason.
export const canCancel = (status: OrderStatus) => has(CANCELLABLE_STATUSES, status);

export function isOrderSource(value: string): value is OrderSource {
  return (ORDER_SOURCES as readonly string[]).includes(value);
}

export function isPaymentMethod(value: string): value is PaymentMethod {
  return (PAYMENT_METHODS as readonly string[]).includes(value);
}

// <input type="datetime-local"> value, read as Dushanbe time (UTC+5, no DST).
export function parseDushanbeDateTime(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const date = new Date(`${value}:00+05:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

const dateTimeFormat = new Intl.DateTimeFormat("ru-RU", {
  timeZone: "Asia/Dushanbe",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export function formatDushanbe(date: Date): string {
  return dateTimeFormat.format(date);
}
