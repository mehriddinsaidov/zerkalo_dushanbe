import { getCurrentUser } from "@/lib/auth";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/tg";
import { LogoutForm } from "../user-menu";

// Reads the session cookie, so it must render inside <Suspense>. Shows only who is signed in;
// access to the pages is checked by each page with requireRole.
export async function AdminUser({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const user = await getCurrentUser();
  if (!user) return null;
  const role = user.role === "owner" || user.role === "admin" ? dict.admin.roles[user.role] : user.role;
  const initial = user.name.trim().charAt(0).toUpperCase() || "?";

  return (
    <div className="flex items-center gap-3 rounded-2xl bg-mist/60 p-2.5 ring-1 ring-line/60">
      <span
        aria-hidden="true"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-gold to-gold-dark text-base font-bold text-white shadow-[0_6px_16px_-8px_rgba(138,116,20,0.9)]"
      >
        {initial}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-ink">{user.name}</p>
        <p className="truncate text-xs text-steel">{role}</p>
      </div>
      <LogoutForm
        locale={locale}
        label={dict.userMenu.logout}
        className="shrink-0 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50"
      />
    </div>
  );
}

export function AdminUserFallback() {
  return <div aria-hidden="true" className="skeleton h-[3.75rem] rounded-2xl" />;
}
