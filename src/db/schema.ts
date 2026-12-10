// Drizzle schema that mirrors the Neon database (see db/schema.sql).
// All money columns are integers in diram (1 somoni = 100 diram).
import {
  pgTable,
  pgEnum,
  pgView,
  pgSequence,
  integer,
  bigint,
  text,
  boolean,
  timestamp,
  numeric,
  jsonb,
  index,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const userRole = pgEnum("user_role", ["owner", "admin", "master", "client"]);
export const commissionType = pgEnum("commission_type", ["percent", "per_m2", "fixed"]);
export const orderSource = pgEnum("order_source", [
  "instagram",
  "whatsapp",
  "phone",
  "website",
  "referral",
]);
export const orderStatus = pgEnum("order_status", [
  "new",
  "measuring",
  "confirmed",
  "production",
  "installation",
  "completed",
  "cancelled",
]);
export const clientType = pgEnum("client_type", ["home", "office", "cafe", "other"]);
export const productType = pgEnum("product_type", ["mirror", "material"]);
export const productUnit = pgEnum("product_unit", ["m2", "piece", "m"]);
export const stockMovementType = pgEnum("stock_movement_type", ["in", "consume", "waste"]);
export const paymentType = pgEnum("payment_type", ["prepayment", "full", "master_payout"]);
export const paymentMethod = pgEnum("payment_method", ["cash", "card", "wallet"]);

export const orderNumberSeq = pgSequence("order_number_seq", { startWith: 1001 });

const money = (name: string) => bigint(name, { mode: "number" });
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

export const users = pgTable("users", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  lastName: text("last_name"),
  phone: text("phone").notNull().unique(),
  email: text("email"),
  passwordHash: text("password_hash"),
  role: userRole("role").notNull(),
  commissionType: commissionType("commission_type"),
  // fixed: diram per order; percent: basis points (3000 = 30%); per_m2: diram per m2.
  // NULL with percent or per_m2: the rate from settings (commission_percent, commission_per_m2).
  commissionValue: integer("commission_value"),
  telegramId: bigint("telegram_id", { mode: "number" }),
  active: boolean("active").notNull().default(true),
  createdAt: createdAt(),
});

export const clients = pgTable(
  "clients",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    userId: integer("user_id")
      .unique()
      .references(() => users.id, { onDelete: "set null" }),
    name: text("name").notNull(),
    phone: text("phone").notNull(),
    address: text("address"),
    city: text("city"),
    clientType: clientType("client_type"),
    source: orderSource("source"),
    createdAt: createdAt(),
  },
  (t) => [index("clients_phone_idx").on(t.phone)],
);

export const products = pgTable("products", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  type: productType("type").notNull(),
  color: text("color"),
  thicknessMm: numeric("thickness_mm", { precision: 4, scale: 1 }),
  unit: productUnit("unit").notNull(),
  buyPrice: money("buy_price").notNull().default(0),
  sellPrice: money("sell_price").notNull().default(0),
  lowStockThreshold: numeric("low_stock_threshold", { precision: 12, scale: 3 }),
  active: boolean("active").notNull().default(true),
  createdAt: createdAt(),
});

export const orders = pgTable(
  "orders",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    number: integer("number")
      .notNull()
      .unique()
      .default(sql`nextval('order_number_seq')`),
    clientId: integer("client_id")
      .notNull()
      .references(() => clients.id),
    masterId: integer("master_id").references(() => users.id),
    source: orderSource("source").notNull(),
    status: orderStatus("status").notNull().default("new"),
    address: text("address"),
    designNote: text("design_note"),
    priceQuoted: money("price_quoted"),
    priceFinal: money("price_final"),
    // Snapshot of the master's commission when assigned, so old orders keep their numbers.
    masterCommissionType: commissionType("master_commission_type"),
    masterCommissionValue: integer("master_commission_value"),
    scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    cancelReason: text("cancel_reason"),
    createdBy: integer("created_by").references(() => users.id),
    createdAt: createdAt(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("orders_status_idx").on(t.status),
    index("orders_master_idx").on(t.masterId, t.scheduledAt),
    index("orders_client_idx").on(t.clientId),
  ],
);

export const orderItems = pgTable(
  "order_items",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    orderId: integer("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    productId: integer("product_id").references(() => products.id),
    widthCm: numeric("width_cm", { precision: 8, scale: 1 }),
    heightCm: numeric("height_cm", { precision: 8, scale: 1 }),
    areaM2: numeric("area_m2", { precision: 10, scale: 3 }),
    qty: integer("qty").notNull().default(1),
    unitPrice: money("unit_price"),
  },
  (t) => [index("order_items_order_idx").on(t.orderId)],
);

export const measurements = pgTable(
  "measurements",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    orderId: integer("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    masterId: integer("master_id").references(() => users.id),
    data: jsonb("data").notNull().default({}),
    photos: text("photos").array().notNull().default(sql`'{}'`),
    createdAt: createdAt(),
  },
  (t) => [index("measurements_order_idx").on(t.orderId)],
);

export const stockMovements = pgTable(
  "stock_movements",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id),
    orderId: integer("order_id").references(() => orders.id),
    type: stockMovementType("type").notNull(),
    qty: numeric("qty", { precision: 12, scale: 3 }).notNull(),
    unitCost: money("unit_cost").notNull().default(0),
    createdBy: integer("created_by").references(() => users.id),
    createdAt: createdAt(),
  },
  (t) => [
    index("stock_movements_product_idx").on(t.productId),
    index("stock_movements_order_idx").on(t.orderId),
  ],
);

export const expenses = pgTable(
  "expenses",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    orderId: integer("order_id").references(() => orders.id),
    category: text("category").notNull(),
    amount: money("amount").notNull(),
    note: text("note"),
    createdBy: integer("created_by").references(() => users.id),
    createdAt: createdAt(),
  },
  (t) => [index("expenses_order_idx").on(t.orderId)],
);

export const payments = pgTable(
  "payments",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    orderId: integer("order_id")
      .notNull()
      .references(() => orders.id),
    type: paymentType("type").notNull(),
    method: paymentMethod("method").notNull(),
    amount: money("amount").notNull(),
    receivedBy: integer("received_by").references(() => users.id),
    createdAt: createdAt(),
  },
  (t) => [index("payments_order_idx").on(t.orderId)],
);

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// Views are defined in db/schema.sql; Drizzle only reads them.
export const stockBalance = pgView("stock_balance", {
  productId: integer("product_id"),
  name: text("name"),
  unit: productUnit("unit"),
  lowStockThreshold: numeric("low_stock_threshold"),
  balance: numeric("balance"),
}).existing();

export const orderFinance = pgView("order_finance", {
  orderId: integer("order_id"),
  number: integer("number"),
  status: orderStatus("status"),
  masterId: integer("master_id"),
  masterCommissionType: commissionType("master_commission_type"),
  masterCommissionValue: integer("master_commission_value"),
  received: numeric("received"),
  materialCost: numeric("material_cost"),
  otherExpenses: numeric("other_expenses"),
  totalM2: numeric("total_m2"),
  paidToMaster: numeric("paid_to_master"),
  totalCost: numeric("total_cost"),
  grossProfit: numeric("gross_profit"),
  masterShare: numeric("master_share"),
  netProfit: numeric("net_profit"),
}).existing();
