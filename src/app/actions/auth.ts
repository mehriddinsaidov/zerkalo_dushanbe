"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { normalizePhone } from "@/lib/phone";
import { verifyPassword, DUMMY_HASH } from "@/lib/password";
import { createSession, deleteSession } from "@/lib/session";
import { homeForRole } from "@/lib/auth";

export type LoginState = { error?: string; phone?: string } | undefined;

const WRONG_CREDENTIALS = "Рақами телефон ё парол нодуруст аст.";

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const rawPhone = String(formData.get("phone") ?? "");
  const password = String(formData.get("password") ?? "");

  const phone = normalizePhone(rawPhone);
  if (!phone) {
    return { error: "Рақамро дар шакли +992 XX XXX XX XX нависед.", phone: rawPhone };
  }
  if (!password) {
    return { error: "Паролро нависед.", phone: rawPhone };
  }

  const [user] = await getDb()
    .select({
      id: schema.users.id,
      role: schema.users.role,
      active: schema.users.active,
      passwordHash: schema.users.passwordHash,
    })
    .from(schema.users)
    .where(eq(schema.users.phone, phone))
    .limit(1);

  // Always run the hash check so unknown phones take as long as wrong passwords.
  const ok = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !user.passwordHash || !ok || !user.active) {
    return { error: WRONG_CREDENTIALS, phone: rawPhone };
  }

  await createSession(user.id);
  redirect(homeForRole(user.role));
}

export async function logout() {
  await deleteSession();
  redirect("/login");
}
