// Data Access Layer for the signed-in user. Every page and Server Action that
// needs a user must go through these functions, never trust the client.
import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { localizePath, type Locale } from "@/i18n/config";
import { readSession } from "./session";

export type Role = (typeof schema.userRole.enumValues)[number];

export type CurrentUser = { id: number; name: string; phone: string; role: Role };

export const ALL_ROLES = schema.userRole.enumValues;
// Who may open the admin cabinet (/{lang}/admin).
export const ADMIN_ROLES = ["owner", "admin"] as const satisfies readonly Role[];

/** Roles that use My account and Settings on the public site; owner and admin use the admin cabinet instead. */
export const ACCOUNT_ROLES = ["master", "client"] as const satisfies readonly Role[];

export function isAdminRole(role: Role): boolean {
  return (ADMIN_ROLES as readonly Role[]).includes(role);
}

export function homeForRole(role: Role): string {
  switch (role) {
    case "owner":
    case "admin":
      return "/admin";
    case "master":
      return "/master";
    case "client":
      return "/account";
  }
}

/** The role's home in the given language. The master cabinet is not translated yet. */
export function homeForRoleIn(role: Role, locale: Locale): string {
  const home = homeForRole(role);
  return home === "/master" ? home : localizePath(locale, home);
}

// Cached per request: the header and the page may both ask.
export const getCurrentUser = cache(async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await readSession();
  if (!session) return null;

  const [user] = await getDb()
    .select({
      id: schema.users.id,
      name: schema.users.name,
      phone: schema.users.phone,
      role: schema.users.role,
      active: schema.users.active,
    })
    .from(schema.users)
    .where(eq(schema.users.id, session.uid))
    .limit(1);

  if (!user || !user.active) return null;
  return { id: user.id, name: user.name, phone: user.phone, role: user.role };
});

// Redirects to /login when signed out, or to the user's own cabinet when the role is wrong.
export async function requireRole(allowed: readonly Role[]): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!allowed.includes(user.role)) redirect(homeForRole(user.role));
  return user;
}
