import { Suspense, type ReactNode } from "react";
import { logout } from "@/app/actions/auth";
import { requireRole, type CurrentUser, type Role } from "@/lib/auth";

const roleLabel: Record<Role, string> = {
  owner: "Соҳибкор",
  admin: "Админ",
  master: "Усто",
  client: "Мизоҷ",
};

// Shell for a role-protected cabinet. The role check runs on every request,
// behind Suspense, because it reads the session cookie.
export function Cabinet({
  title,
  allow,
  children,
}: {
  title: string;
  allow: readonly Role[];
  children: (user: CurrentUser) => ReactNode;
}) {
  return (
    <div className="flex flex-1 flex-col">
      <Suspense fallback={<p className="p-6 text-sm text-gray-500">Боркунӣ…</p>}>
        <Guarded title={title} allow={allow}>
          {children}
        </Guarded>
      </Suspense>
    </div>
  );
}

async function Guarded({
  title,
  allow,
  children,
}: {
  title: string;
  allow: readonly Role[];
  children: (user: CurrentUser) => ReactNode;
}) {
  const user = await requireRole(allow);
  return (
    <>
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3">
          <div>
            <div className="font-bold">{title}</div>
            <div className="text-xs text-gray-500">
              {user.name} · {roleLabel[user.role]}
            </div>
          </div>
          <form action={logout}>
            <button type="submit" className="rounded-md border border-gray-300 px-3 py-2 text-sm">
              Баромадан
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-8">{children(user)}</main>
    </>
  );
}

export function ComingSoon({ items }: { items: string[] }) {
  return (
    <div className="rounded-lg border border-dashed border-gray-300 p-5">
      <p className="text-sm text-gray-600">Ин қисм дар ҳафтаҳои оянда сохта мешавад:</p>
      <ul className="mt-3 list-disc pl-5 text-sm">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
