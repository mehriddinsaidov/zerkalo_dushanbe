"use server";

import { refresh } from "next/cache";
import { eq, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { ALL_ROLES, requireRole } from "@/lib/auth";
import { checkName, checkNewPassword, checkOrder, type AccountError } from "@/lib/account-form";
import { hashPassword, verifyPassword } from "@/lib/password";

// Errors are codes; the forms show them in the page language.
export type AccountState =
  | {
      error?: AccountError;
      ok?: boolean;
      orderNumber?: number;
      // Sent back on an error, because React clears the form after every submit.
      values?: Record<string, string>;
    }
  | undefined;

const text = (formData: FormData, key: string) => String(formData.get(key) ?? "");

// A client asks for a new order from the website. Status starts at `new`; the admin takes it from there.
export async function createMyOrder(_prev: AccountState, formData: FormData): Promise<AccountState> {
  const user = await requireRole(["client"]);
  const address = text(formData, "address");
  const note = text(formData, "note");
  const checked = checkOrder(address, note);
  if (!checked.ok) return { error: checked.error, values: { address, note } };

  // One statement: use the client's card (or create it), then add the order.
  const result = await getDb().execute<{ number: number }>(sql`
    WITH existing AS (
      SELECT id FROM clients WHERE user_id = ${user.id}
    ), created AS (
      INSERT INTO clients (user_id, name, phone, address, source)
      SELECT ${user.id}, ${user.name}, ${user.phone}, ${checked.address}, 'website'
      WHERE NOT EXISTS (SELECT 1 FROM existing)
      RETURNING id
    ), client AS (
      SELECT id FROM existing UNION ALL SELECT id FROM created
    )
    INSERT INTO orders (client_id, source, address, design_note, created_by)
    SELECT id, 'website', ${checked.address}, ${checked.note}, ${user.id} FROM client
    RETURNING number`);

  const orderNumber = result.rows[0]?.number;
  if (!orderNumber) return { error: "server", values: { address, note } };
  refresh();
  return { ok: true, orderNumber };
}

export async function updateName(_prev: AccountState, formData: FormData): Promise<AccountState> {
  const user = await requireRole(ALL_ROLES);
  const raw = text(formData, "name");
  const checked = checkName(raw);
  if (!checked.ok) return { error: checked.error, values: { name: raw } };

  await getDb().update(schema.users).set({ name: checked.name }).where(eq(schema.users.id, user.id));
  refresh();
  return { ok: true };
}

export async function changePassword(_prev: AccountState, formData: FormData): Promise<AccountState> {
  const user = await requireRole(ALL_ROLES);
  const current = text(formData, "current");
  const next = text(formData, "password");
  const confirm = text(formData, "confirm");

  const [row] = await getDb()
    .select({ passwordHash: schema.users.passwordHash })
    .from(schema.users)
    .where(eq(schema.users.id, user.id))
    .limit(1);
  if (!row?.passwordHash || !(await verifyPassword(current, row.passwordHash))) {
    return { error: "current_password_wrong" };
  }

  const checked = checkNewPassword(current, next, confirm);
  if (!checked.ok) return { error: checked.error };

  await getDb()
    .update(schema.users)
    .set({ passwordHash: await hashPassword(next) })
    .where(eq(schema.users.id, user.id));
  return { ok: true };
}
