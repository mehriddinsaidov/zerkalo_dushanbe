import "server-only";
import { sql } from "drizzle-orm";
import { getDb } from "@/db";
import type { OrderStatus } from "./orders";

export type MyOrder = {
  id: number;
  number: number;
  status: OrderStatus;
  address: string | null;
  note: string | null;
  priceQuoted: number | null;
  priceFinal: number | null;
  scheduledAt: Date | null;
  createdAt: Date;
  cancelReason: string | null;
};

// Only the client's own orders, and only fields a client may see (no master, no commission, no costs).
export async function getMyOrders(userId: number): Promise<MyOrder[]> {
  const result = await getDb().execute<{
    id: number;
    number: number;
    status: OrderStatus;
    address: string | null;
    design_note: string | null;
    price_quoted: string | null;
    price_final: string | null;
    scheduled_at: string | null;
    created_at: string;
    cancel_reason: string | null;
  }>(sql`
    SELECT o.id, o.number, o.status, o.address, o.design_note, o.price_quoted, o.price_final,
           o.scheduled_at, o.created_at, o.cancel_reason
    FROM orders o
    JOIN clients c ON c.id = o.client_id
    WHERE c.user_id = ${userId}
    ORDER BY o.created_at DESC
    LIMIT 50`);

  return result.rows.map((r) => ({
    id: r.id,
    number: r.number,
    status: r.status,
    address: r.address,
    note: r.design_note,
    priceQuoted: r.price_quoted === null ? null : Number(r.price_quoted),
    priceFinal: r.price_final === null ? null : Number(r.price_final),
    scheduledAt: r.scheduled_at ? new Date(r.scheduled_at) : null,
    createdAt: new Date(r.created_at),
    cancelReason: r.cancel_reason,
  }));
}
