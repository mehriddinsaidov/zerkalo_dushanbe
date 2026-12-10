// Reads for the admin cabinet. Callers must have passed requireRole(["owner", "admin"]).
import "server-only";
import { sql } from "drizzle-orm";
import { getDb } from "@/db";
import type { OrderSource, OrderStatus, PaymentMethod } from "@/lib/orders";

export type BoardCard = {
  id: number;
  number: number;
  status: OrderStatus;
  clientName: string;
  address: string | null;
  masterName: string | null;
  scheduledAt: Date | null;
  priceFinal: number | null;
};

const toDate = (value: string | Date | null) => (value === null ? null : new Date(value));
const toMoney = (value: string | number | null) => (value === null ? null : Number(value));

type CardRow = {
  id: number;
  number: number;
  status: OrderStatus;
  client_name: string;
  address: string | null;
  master_name: string | null;
  scheduled_at: string | null;
  price_final: string | null;
};

const cardFromRow = (r: CardRow): BoardCard => ({
  id: r.id,
  number: r.number,
  status: r.status,
  clientName: r.client_name,
  address: r.address,
  masterName: r.master_name,
  scheduledAt: toDate(r.scheduled_at),
  priceFinal: toMoney(r.price_final),
});

// Open orders on the board, plus the latest closed ones.
export async function getBoard(closedLimit = 10) {
  const { rows } = await getDb().execute<CardRow & { closed: boolean }>(sql`
    WITH cards AS (
      SELECT o.id, o.number, o.status, c.name AS client_name,
             COALESCE(o.address, c.address) AS address, m.name AS master_name,
             o.scheduled_at, o.price_final, o.updated_at,
             o.status IN ('completed', 'cancelled') AS closed,
             row_number() OVER (PARTITION BY o.status ORDER BY o.updated_at DESC) AS n
      FROM orders o
      JOIN clients c ON c.id = o.client_id
      LEFT JOIN users m ON m.id = o.master_id
    )
    SELECT * FROM cards
    WHERE NOT closed OR n <= ${closedLimit}
    ORDER BY scheduled_at NULLS LAST, number DESC`);
  return rows.map(cardFromRow);
}

export type OrderDetail = BoardCard & {
  clientId: number;
  clientPhone: string;
  source: OrderSource;
  designNote: string | null;
  priceQuoted: number | null;
  masterId: number | null;
  cancelReason: string | null;
  createdAt: Date;
  payments: { id: number; type: string; method: PaymentMethod; amount: number; createdAt: Date }[];
};

export async function getOrder(id: number): Promise<OrderDetail | null> {
  const db = getDb();
  const [orderResult, paymentResult] = await Promise.all([
    db.execute<
      CardRow & {
        client_id: number;
        client_phone: string;
        source: OrderSource;
        design_note: string | null;
        price_quoted: string | null;
        master_id: number | null;
        cancel_reason: string | null;
        created_at: string;
      }
    >(sql`
      SELECT o.id, o.number, o.status, o.client_id, c.name AS client_name, c.phone AS client_phone,
             COALESCE(o.address, c.address) AS address, o.source, o.design_note,
             o.price_quoted, o.price_final, o.master_id, m.name AS master_name,
             o.scheduled_at, o.cancel_reason, o.created_at
      FROM orders o
      JOIN clients c ON c.id = o.client_id
      LEFT JOIN users m ON m.id = o.master_id
      WHERE o.id = ${id}`),
    // Master payouts are the owner's business; the admin sees money from the client only.
    db.execute<{ id: number; type: string; method: PaymentMethod; amount: string; created_at: string }>(sql`
      SELECT id, type, method, amount, created_at FROM payments
      WHERE order_id = ${id} AND type IN ('prepayment', 'full')
      ORDER BY created_at`),
  ]);

  const r = orderResult.rows[0];
  if (!r) return null;
  return {
    ...cardFromRow(r),
    clientId: r.client_id,
    clientPhone: r.client_phone,
    source: r.source,
    designNote: r.design_note,
    priceQuoted: toMoney(r.price_quoted),
    masterId: r.master_id,
    cancelReason: r.cancel_reason,
    createdAt: new Date(r.created_at),
    payments: paymentResult.rows.map((p) => ({
      id: p.id,
      type: p.type,
      method: p.method,
      amount: Number(p.amount),
      createdAt: new Date(p.created_at),
    })),
  };
}

export async function getMasters() {
  const { rows } = await getDb().execute<{ id: number; name: string; phone: string }>(sql`
    SELECT id, name, phone FROM users WHERE role = 'master' AND active ORDER BY name`);
  return rows;
}

export type ClientRow = {
  id: number;
  name: string;
  phone: string;
  address: string | null;
  orders: number;
  openOrders: number;
};

export async function getClients(search: string, limit = 100): Promise<ClientRow[]> {
  const pattern = `%${search.replace(/[\\%_]/g, (ch) => "\\" + ch)}%`;
  const digits = search.replace(/\D/g, "");
  const { rows } = await getDb().execute<{
    id: number;
    name: string;
    phone: string;
    address: string | null;
    orders: number;
    open_orders: number;
  }>(sql`
    SELECT c.id, c.name, c.phone, c.address,
           count(o.id)::int AS orders,
           (count(o.id) FILTER (WHERE o.status NOT IN ('completed', 'cancelled')))::int AS open_orders
    FROM clients c
    LEFT JOIN orders o ON o.client_id = c.id
    WHERE ${search === ""}
       OR c.name ILIKE ${pattern}
       OR c.address ILIKE ${pattern}
       OR (${digits.length >= 3} AND c.phone LIKE ${"%" + digits + "%"})
    GROUP BY c.id
    ORDER BY max(o.created_at) DESC NULLS LAST, c.id DESC
    LIMIT ${limit}`);
  return rows.map((r) => ({ ...r, openOrders: r.open_orders }));
}

export type WorkerRow = {
  id: number;
  name: string;
  lastName: string | null;
  phone: string;
  email: string | null;
  role: "owner" | "admin" | "master";
  active: boolean;
  commissionType: "fixed" | "percent" | "per_m2" | null;
  commissionValue: number | null;
};

/** Staff (owner, admin, master), newest first. Clients are listed in the Clients section. */
export async function getWorkers(): Promise<WorkerRow[]> {
  const { rows } = await getDb().execute<{
    id: number;
    name: string;
    last_name: string | null;
    phone: string;
    email: string | null;
    role: WorkerRow["role"];
    active: boolean;
    commission_type: WorkerRow["commissionType"];
    commission_value: number | null;
  }>(sql`
    SELECT id, name, last_name, phone, email, role, active, commission_type, commission_value
    FROM users WHERE role IN ('owner', 'admin', 'master')
    ORDER BY active DESC, created_at DESC, id DESC`);
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    lastName: r.last_name,
    phone: r.phone,
    email: r.email,
    role: r.role,
    active: r.active,
    commissionType: r.commission_type,
    commissionValue: r.commission_value,
  }));
}

export type WorkerDetails = Omit<WorkerRow, "role"> & { role: "owner" | "admin" | "master" | "client"; createdAt: Date };

/** One user for the details page and the edit form, or null. */
export async function getWorker(id: number): Promise<WorkerDetails | null> {
  const { rows } = await getDb().execute<{
    id: number;
    name: string;
    last_name: string | null;
    phone: string;
    email: string | null;
    role: WorkerDetails["role"];
    active: boolean;
    commission_type: WorkerRow["commissionType"];
    commission_value: number | null;
    created_at: string | Date;
  }>(sql`
    SELECT id, name, last_name, phone, email, role, active, commission_type, commission_value, created_at
    FROM users WHERE id = ${id}`);
  const r = rows[0];
  if (!r) return null;
  return {
    id: r.id,
    name: r.name,
    lastName: r.last_name,
    phone: r.phone,
    email: r.email,
    role: r.role,
    active: r.active,
    commissionType: r.commission_type,
    commissionValue: r.commission_value,
    createdAt: new Date(r.created_at),
  };
}
