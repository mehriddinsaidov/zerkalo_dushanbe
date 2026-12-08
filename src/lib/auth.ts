// Data Access Layer for the signed-in user. Every page and Server Action that
// needs a user must go through these functions, never trust the client.
import "server-only";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { readSession } from "./session";

export type Role = (typeof schema.userRole.enumValues)[number];

export type CurrentUser = { id: number; name: string; role: Role };

export function homeForRole(role: Role): string {
  switch (role) {
    case "owner":
    case "admin":
      return "/admin";
    case "master":
      return "/master";
    case "client":
      return "/client";
  }
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await readSession();
  if (!session) return null;

  const [user] = await getDb()
    .select({
      id: schema.users.id,
      name: schema.users.name,
      role: schema.users.role,
      active: schema.users.active,
    })
    .from(schema.users)
    .where(eq(schema.users.id, session.uid))
    .limit(1);

  if (!user || !user.active) return null;
  return { id: user.id, name: user.name, role: user.role };
}

// Redirects to /login when signed out, or to the user's own cabinet when the role is wrong.
export async function requireRole(allowed: readonly Role[]): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!allowed.includes(user.role)) redirect(homeForRole(user.role));
  return user;
}
