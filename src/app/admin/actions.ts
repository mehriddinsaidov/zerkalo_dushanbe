"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { sql } from "drizzle-orm";
import { getDb } from "@/db";
import { requireRole } from "@/lib/auth";
import { normalizePhone } from "@/lib/phone";
import { parseSomoni } from "@/lib/money";
import { RATE_KEYS } from "@/lib/pay-rates";
import {
  ASSIGNABLE_STATUSES,
  CANCELLABLE_STATUSES,
  CONFIRMABLE_STATUSES,
  isOrderSource,
  isPaymentMethod,
  parseDushanbeDateTime,
} from "@/lib/orders";

export type FormState = { error?: string; ok?: boolean } | undefined;

const STAFF = ["owner", "admin"] as const;

const text = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();
const optional = (value: string) => (value === "" ? null : value);
const statusList = (list: readonly string[]) =>
  sql.join(
    list.map((s) => sql`${s}::order_status`),
    sql`, `,
  );

function orderId(formData: FormData): number | null {
  const id = Number(formData.get("orderId"));
  return Number.isInteger(id) && id > 0 ? id : null;
}

const STALE = "Заказ аллакай тағйир ёфтааст. Саҳифаро нав кунед.";

export async function createOrder(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireRole(STAFF);

  const name = text(formData, "name");
  const phone = normalizePhone(text(formData, "phone"));
  const source = text(formData, "source");
  const address = optional(text(formData, "address"));
  const note = optional(text(formData, "note"));
  const quotedText = text(formData, "priceQuoted");

  if (!phone) return { error: "Телефони мизоҷро дар шакли +992 XX XXX XX XX нависед." };
  if (!name) return { error: "Номи мизоҷро нависед." };
  if (!isOrderSource(source)) return { error: "Манбаи заказро интихоб кунед." };
  const priceQuoted = quotedText === "" ? null : parseSomoni(quotedText);
  if (quotedText !== "" && priceQuoted === null) {
    return { error: "Нархи тахминиро бо рақам нависед, масалан 1500 ё 1500,50." };
  }

  // One statement: reuse the client with this phone, or create one, then add the order.
  const result = await getDb().execute<{ id: number }>(sql`
    WITH existing AS (
      SELECT id FROM clients WHERE phone = ${phone} ORDER BY id LIMIT 1
    ), created AS (
      INSERT INTO clients (name, phone, address, source)
      SELECT ${name}, ${phone}, ${address}, ${source}::order_source
      WHERE NOT EXISTS (SELECT 1 FROM existing)
      RETURNING id
    ), client AS (
      SELECT id FROM existing UNION ALL SELECT id FROM created
    )
    INSERT INTO orders (client_id, source, address, design_note, price_quoted, created_by)
    SELECT id, ${source}::order_source, ${address}, ${note}, ${priceQuoted}, ${user.id} FROM client
    RETURNING id`);

  const id = result.rows[0]?.id;
  if (!id) return { error: "Заказ сохта нашуд. Боз кӯшиш кунед." };
  redirect(`/admin/orders/${id}`);
}

export async function assignMaster(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireRole(STAFF);
  const id = orderId(formData);
  const masterId = Number(formData.get("masterId"));
  if (!id) return { error: "Заказ ёфт нашуд." };
  if (!Number.isInteger(masterId) || masterId <= 0) return { error: "Усторо интихоб кунед." };

  // The master's pay is copied onto the order, so later changes to the master's rate or to
  // the rates in Settings do not change this order's numbers. Fixed: the master's own amount;
  // percent and per m2: the master's own value if set (older accounts), else the rate from Settings.
  // A new order moves to measuring.
  const result = await getDb().execute<{ id: number }>(sql`
    WITH m AS (
      SELECT u.id, u.commission_type,
        CASE WHEN u.commission_type = 'fixed' THEN u.commission_value
             ELSE COALESCE(u.commission_value, (
               SELECT (s.value #>> '{}')::int FROM settings s
               WHERE s.key = CASE u.commission_type WHEN 'percent' THEN ${RATE_KEYS.percent} ELSE ${RATE_KEYS.perM2} END))
        END AS commission_value
      FROM users u
      WHERE u.id = ${masterId} AND u.role = 'master' AND u.active
    )
    UPDATE orders o SET
      master_id = m.id,
      master_commission_type = m.commission_type,
      master_commission_value = m.commission_value,
      status = CASE WHEN o.status = 'new' THEN 'measuring'::order_status ELSE o.status END,
      updated_at = now()
    FROM m
    WHERE o.id = ${id}
      AND o.status IN (${statusList(ASSIGNABLE_STATUSES)})
      AND (m.commission_type IS NULL OR m.commission_value IS NOT NULL)
    RETURNING o.id`);

  if (result.rows.length === 0) {
    const rate = await getDb().execute<{ missing: boolean }>(sql`
      SELECT EXISTS (
        SELECT 1 FROM users u WHERE u.id = ${masterId} AND u.commission_type IN ('percent', 'per_m2')
          AND u.commission_value IS NULL
          AND NOT EXISTS (SELECT 1 FROM settings s WHERE s.key = CASE u.commission_type
            WHEN 'percent' THEN ${RATE_KEYS.percent} ELSE ${RATE_KEYS.perM2} END)
      ) AS missing`);
    if (rate.rows[0]?.missing) return { error: "Нархи музди усторо аввал дар Танзимот муайян кунед." };
  }
  if (result.rows.length === 0) return { error: STALE };
  refresh();
  return { ok: true };
}

export async function confirmOrder(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireRole(STAFF);
  const id = orderId(formData);
  if (!id) return { error: "Заказ ёфт нашуд." };

  const priceFinal = parseSomoni(text(formData, "priceFinal"));
  if (priceFinal === null || priceFinal === 0) return { error: "Нархи ниҳоиро нависед." };
  const scheduledAt = parseDushanbeDateTime(text(formData, "scheduledAt"));
  if (!scheduledAt) return { error: "Сана ва вақти насбро интихоб кунед." };

  const prepayText = text(formData, "prepayment");
  const prepayment = prepayText === "" ? 0 : parseSomoni(prepayText);
  if (prepayment === null) return { error: "Пешпардохтро бо рақам нависед." };
  if (prepayment > priceFinal) return { error: "Пешпардохт аз нархи ниҳоӣ зиёд аст." };
  const method = text(formData, "method");
  if (prepayment > 0 && !isPaymentMethod(method)) return { error: "Тарзи пардохтро интихоб кунед." };

  // Status change and prepayment are saved together or not at all.
  const result = await getDb().execute<{ updated: number }>(sql`
    WITH confirmed AS (
      UPDATE orders SET status = 'confirmed', price_final = ${priceFinal},
        scheduled_at = ${scheduledAt.toISOString()}, updated_at = now()
      WHERE id = ${id} AND master_id IS NOT NULL
        AND status IN (${statusList(CONFIRMABLE_STATUSES)})
      RETURNING id
    ), paid AS (
      INSERT INTO payments (order_id, type, method, amount, received_by)
      SELECT id, 'prepayment', ${prepayment > 0 ? method : "cash"}::payment_method, ${prepayment}, ${user.id}
      FROM confirmed WHERE ${prepayment} > 0
      RETURNING id
    )
    SELECT (SELECT count(*) FROM confirmed)::int AS updated, (SELECT count(*) FROM paid)::int AS paid`);

  if (!result.rows[0]?.updated) return { error: STALE };
  refresh();
  return { ok: true };
}

export async function cancelOrder(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireRole(STAFF);
  const id = orderId(formData);
  const reason = text(formData, "reason");
  if (!id) return { error: "Заказ ёфт нашуд." };
  if (reason.length < 3) return { error: "Сабаби бекор карданро нависед." };

  const result = await getDb().execute<{ id: number }>(sql`
    UPDATE orders SET status = 'cancelled', cancel_reason = ${reason}, updated_at = now()
    WHERE id = ${id} AND status IN (${statusList(CANCELLABLE_STATUSES)})
    RETURNING id`);

  if (result.rows.length === 0) return { error: STALE };
  refresh();
  return { ok: true };
}
