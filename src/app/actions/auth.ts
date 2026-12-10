"use server";

import { redirect } from "next/navigation";
import { eq, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { checkLogin, checkRegistration, type AuthError } from "@/lib/auth-form";
import { verifyPassword, hashPassword, DUMMY_HASH } from "@/lib/password";
import { createSession, deleteSession } from "@/lib/session";
import { homeForRoleIn } from "@/lib/auth";
import { DEFAULT_LOCALE, hasLocale, localizePath, type Locale } from "@/i18n/config";

// The form sends the page language, so the user lands on a page in the same language.
function formLocale(formData: FormData): Locale {
  const value = String(formData.get("lang") ?? "");
  return hasLocale(value) ? value : DEFAULT_LOCALE;
}

// Translated pages get the language prefix; the cabinets (/admin, /master) have none yet.
function landingFor(role: Parameters<typeof homeForRoleIn>[0], locale: Locale): string {
  return homeForRoleIn(role, locale);
}

// Errors are codes; the form shows them in the page's language.
export type AuthState = { error?: AuthError; phone?: string; name?: string } | undefined;

export async function login(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const rawPhone = String(formData.get("phone") ?? "");
  const password = String(formData.get("password") ?? "");

  const checked = checkLogin(rawPhone, password);
  if (!checked.ok) return { error: checked.error, phone: rawPhone };

  const [user] = await getDb()
    .select({
      id: schema.users.id,
      role: schema.users.role,
      active: schema.users.active,
      passwordHash: schema.users.passwordHash,
    })
    .from(schema.users)
    .where(eq(schema.users.phone, checked.phone))
    .limit(1);

  // Always run the hash check so unknown phones take as long as wrong passwords.
  const ok = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !user.passwordHash || !ok || !user.active) {
    return { error: "wrong_credentials", phone: rawPhone };
  }

  await createSession(user.id);
  redirect(landingFor(user.role, formLocale(formData)));
}

// Self-registration always creates a client. Staff accounts come only from `npm run create-user`.
export async function register(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const rawName = String(formData.get("name") ?? "");
  const rawPhone = String(formData.get("phone") ?? "");
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  const kept = { phone: rawPhone, name: rawName };

  const checked = checkRegistration(rawName, rawPhone, password, confirm);
  if (!checked.ok) return { error: checked.error, ...kept };
  const { name, phone } = checked;
  const passwordHash = await hashPassword(password);

  // One statement: create the user (unless the phone is taken), then link the client card
  // the admin may already have made for this phone, or create one.
  let userId: number | undefined;
  try {
    const result = await getDb().execute<{ id: number }>(sql`
      WITH u AS (
        INSERT INTO users (name, phone, password_hash, role)
        VALUES (${name}, ${phone}, ${passwordHash}, 'client')
        ON CONFLICT (phone) DO NOTHING
        RETURNING id, name, phone
      ), card AS (
        SELECT c.id FROM clients c, u
        WHERE c.phone = u.phone AND c.user_id IS NULL
        ORDER BY c.id LIMIT 1
      ), linked AS (
        UPDATE clients SET user_id = u.id FROM u, card
        WHERE clients.id = card.id
        RETURNING clients.id
      ), created AS (
        INSERT INTO clients (user_id, name, phone)
        SELECT u.id, u.name, u.phone FROM u
        WHERE NOT EXISTS (SELECT 1 FROM card)
        RETURNING id
      )
      SELECT u.id, (SELECT count(*) FROM linked) + (SELECT count(*) FROM created) AS cards FROM u`);
    userId = result.rows[0]?.id;
  } catch (error) {
    console.error("register failed", error);
    return { error: "server", ...kept };
  }

  if (!userId) return { error: "phone_taken", ...kept };

  await createSession(userId);
  redirect(landingFor("client", formLocale(formData)));
}

export async function logout(formData: FormData) {
  await deleteSession();
  redirect(localizePath(formLocale(formData), "/"));
}
