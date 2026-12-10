"use server";

import { refresh } from "next/cache";
import { sql } from "drizzle-orm";
import { getDb } from "@/db";
import { ADMIN_ROLES, requireRole } from "@/lib/auth";
import { hashPassword } from "@/lib/password";
import { savePayRates } from "@/lib/pay-rates";
import { checkPayRates, checkWorker, type WorkerError } from "@/lib/worker-form";

// Errors are codes; the forms show them in the page language.
export type WorkerState =
  | {
      error?: WorkerError;
      ok?: boolean;
      /** Full name of the user just created. */
      created?: string;
      createdRole?: string;
      // Sent back on an error, because React clears the form after every submit. Never the password.
      values?: Record<string, string>;
    }
  | undefined;

const text = (formData: FormData, key: string) => String(formData.get(key) ?? "");

const FIELDS = ["firstName", "lastName", "phone", "email", "status", "role", "payType", "fixedAmount"] as const;

/** Admin adds a staff member (or a client) with a first password they hand over. */
export async function createWorker(_prev: WorkerState, formData: FormData): Promise<WorkerState> {
  await requireRole(ADMIN_ROLES);
  const values = Object.fromEntries(FIELDS.map((key) => [key, text(formData, key)])) as Record<
    (typeof FIELDS)[number],
    string
  >;
  const checked = checkWorker({ ...values, password: text(formData, "password") });
  if (!checked.ok) return { error: checked.error, values };
  const w = checked.worker;

  const db = getDb();
  const taken = await db.execute<{ phone: boolean; email: boolean }>(sql`
    SELECT EXISTS (SELECT 1 FROM users WHERE phone = ${w.phone}) AS phone,
           EXISTS (SELECT 1 FROM users WHERE lower(email) = ${w.email}) AS email`);
  if (taken.rows[0]?.phone) return { error: "phone_taken", values };
  if (taken.rows[0]?.email) return { error: "email_taken", values };

  // checkWorker without passwordOptional always returns a password.
  const passwordHash = await hashPassword(w.password!);
  const fullName = `${w.firstName} ${w.lastName}`;

  // One statement: create the user; a client also gets a client card (the oldest unlinked one
  // with this phone, or a new one), the same way as self-registration.
  let id: number | undefined;
  try {
    const result = await db.execute<{ id: number }>(sql`
      WITH u AS (
        INSERT INTO users (name, last_name, phone, email, password_hash, role, active, commission_type, commission_value)
        VALUES (${w.firstName}, ${w.lastName}, ${w.phone}, ${w.email}, ${passwordHash}, ${w.role}::user_role,
                ${w.active}, ${w.commissionType}::commission_type, ${w.commissionValue})
        ON CONFLICT (phone) DO NOTHING
        RETURNING id, phone, role
      ), card AS (
        SELECT c.id FROM clients c, u
        WHERE u.role = 'client' AND c.phone = u.phone AND c.user_id IS NULL
        ORDER BY c.id LIMIT 1
      ), linked AS (
        UPDATE clients SET user_id = u.id FROM u, card
        WHERE clients.id = card.id
        RETURNING clients.id
      ), created AS (
        INSERT INTO clients (user_id, name, phone)
        SELECT u.id, ${fullName}, u.phone FROM u
        WHERE u.role = 'client' AND NOT EXISTS (SELECT 1 FROM card)
        RETURNING id
      )
      SELECT u.id, (SELECT count(*) FROM linked) + (SELECT count(*) FROM created) AS cards FROM u`);
    id = result.rows[0]?.id;
  } catch (error) {
    // Two admins saving the same e-mail at once: the unique index stops the second.
    if (String((error as { cause?: unknown })?.cause ?? error).includes("users_email_idx")) {
      return { error: "email_taken", values };
    }
    console.error("createWorker failed", error);
    return { error: "server", values };
  }
  if (!id) return { error: "phone_taken", values };

  refresh();
  return { ok: true, created: fullName, createdRole: w.role };
}

/** Admin changes a worker's details. An empty password keeps the current one. */
export async function updateWorker(_prev: WorkerState, formData: FormData): Promise<WorkerState> {
  const me = await requireRole(ADMIN_ROLES);
  const id = Number(formData.get("id"));
  const values = Object.fromEntries(FIELDS.map((key) => [key, text(formData, key)])) as Record<
    (typeof FIELDS)[number],
    string
  >;
  if (!Number.isInteger(id) || id <= 0) return { error: "not_found", values };
  const checked = checkWorker({ ...values, password: text(formData, "password") }, { passwordOptional: true });
  if (!checked.ok) return { error: checked.error, values };
  const w = checked.worker;

  const db = getDb();
  const found = await db.execute<{ role: string; active: boolean; phone: boolean; email: boolean }>(sql`
    SELECT role, active,
      EXISTS (SELECT 1 FROM users WHERE phone = ${w.phone} AND id <> ${id}) AS phone,
      EXISTS (SELECT 1 FROM users WHERE lower(email) = ${w.email} AND id <> ${id}) AS email
    FROM users WHERE id = ${id}`);
  const current = found.rows[0];
  if (!current) return { error: "not_found", values };
  // The owner is managed only with `npm run create-user`.
  if (current.role === "owner") return { error: "owner_locked", values };
  // An admin cannot lock themselves out.
  if (id === me.id && (w.role !== current.role || !w.active)) return { error: "self_locked", values };
  if (current.phone) return { error: "phone_taken", values };
  if (current.email) return { error: "email_taken", values };

  const passwordHash = w.password === null ? null : await hashPassword(w.password);
  const fullName = `${w.firstName} ${w.lastName}`;

  // One statement: update the user. A client keeps its client card in step (name, phone),
  // or gets one (the oldest unlinked card with this phone, or a new one) if it has none.
  try {
    const result = await db.execute<{ id: number }>(sql`
      WITH u AS (
        UPDATE users SET name = ${w.firstName}, last_name = ${w.lastName}, phone = ${w.phone}, email = ${w.email},
          role = ${w.role}::user_role, active = ${w.active},
          commission_type = ${w.commissionType}::commission_type, commission_value = ${w.commissionValue},
          password_hash = COALESCE(${passwordHash}, password_hash)
        WHERE id = ${id} AND role <> 'owner'
        RETURNING id, phone, role
      ), existing AS (
        SELECT c.id FROM clients c, u WHERE c.user_id = u.id
      ), synced AS (
        UPDATE clients SET name = ${fullName}, phone = u.phone FROM u
        WHERE u.role = 'client' AND clients.user_id = u.id
        RETURNING clients.id
      ), free AS (
        SELECT c.id FROM clients c, u
        WHERE u.role = 'client' AND NOT EXISTS (SELECT 1 FROM existing)
          AND c.phone = u.phone AND c.user_id IS NULL
        ORDER BY c.id LIMIT 1
      ), linked AS (
        UPDATE clients SET user_id = u.id FROM u, free WHERE clients.id = free.id
        RETURNING clients.id
      ), created AS (
        INSERT INTO clients (user_id, name, phone)
        SELECT u.id, ${fullName}, u.phone FROM u
        WHERE u.role = 'client' AND NOT EXISTS (SELECT 1 FROM existing) AND NOT EXISTS (SELECT 1 FROM free)
        RETURNING id
      )
      SELECT u.id, (SELECT count(*) FROM synced) + (SELECT count(*) FROM linked) + (SELECT count(*) FROM created) AS cards
      FROM u`);
    if (!result.rows[0]) return { error: "not_found", values };
  } catch (error) {
    // Another admin saved the same phone or e-mail at the same moment.
    const message = String((error as { cause?: unknown })?.cause ?? error);
    if (message.includes("users_email_idx")) return { error: "email_taken", values };
    if (message.includes("users_phone")) return { error: "phone_taken", values };
    console.error("updateWorker failed", error);
    return { error: "server", values };
  }

  refresh();
  // Values go back on success too, so the form shows what was saved.
  return { ok: true, values };
}

export type RatesState = { error?: WorkerError; ok?: boolean; values?: Record<string, string> } | undefined;

/** Admin sets the percent and the amount per m2 used by workers paid that way. */
export async function updatePayRates(_prev: RatesState, formData: FormData): Promise<RatesState> {
  await requireRole(ADMIN_ROLES);
  const values = { percent: text(formData, "percent"), perM2: text(formData, "perM2") };
  const checked = checkPayRates(values.percent, values.perM2);
  if (!checked.ok) return { error: checked.error, values };
  await savePayRates(checked.rates.percent, checked.rates.perM2);
  refresh();
  return { ok: true };
}
