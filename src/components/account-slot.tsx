import Link from "next/link";
import { getCurrentUser, isAdminRole, type CurrentUser } from "@/lib/auth";
import { localizePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/tg";
import { LogoutForm, UserIcon, UserMenu, type MenuLink } from "./user-menu";

type Props = { locale: Locale; loginLabel: string; labels: Dictionary["userMenu"] };

/** Owner and admin get only their cabinet; other roles get My account and Settings. */
function menuLinks(user: CurrentUser, locale: Locale, labels: Dictionary["userMenu"]): MenuLink[] {
  if (isAdminRole(user.role)) return [{ href: localizePath(locale, "/admin"), label: labels.adminPanel }];
  return [
    { href: localizePath(locale, "/account"), label: labels.account },
    { href: localizePath(locale, "/account/settings"), label: labels.settings },
  ];
}

// Reads the session cookie, so it must render inside <Suspense>.

/** Header bar, tablet and desktop: login button, or the user menu when signed in. */
export async function AccountSlot({ locale, loginLabel, labels }: Props) {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <Link
        href={localizePath(locale, "/login")}
        className="btn-shine hidden shrink-0 whitespace-nowrap rounded-full bg-gradient-to-br from-gold to-gold-dark px-5 py-2 text-sm font-semibold text-white shadow-[0_8px_20px_-10px_rgba(138,116,20,0.8)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_24px_-10px_rgba(138,116,20,0.9)] active:translate-y-0 sm:block"
      >
        {loginLabel}
      </Link>
    );
  }
  return (
    <div className="hidden sm:block">
      <UserMenu name={user.name} locale={locale} labels={labels} links={menuLinks(user, locale, labels)} />
    </div>
  );
}

/** Mobile menu: login button, or the account links when signed in. */
export async function MobileAccountSlot({ locale, loginLabel, labels }: Props) {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <Link
        href={localizePath(locale, "/login")}
        className="btn-shine block rounded-full bg-gradient-to-br from-gold to-gold-dark px-5 py-3 text-center text-base font-semibold text-white shadow-[0_8px_20px_-10px_rgba(138,116,20,0.8)]"
      >
        {loginLabel}
      </Link>
    );
  }
  const base = "block w-full rounded-xl px-3 py-3 text-left text-base font-medium transition-colors hover:bg-mist";
  const item = `${base} text-steel`;
  return (
    <div className="rounded-2xl border border-line bg-white p-1.5">
      <p className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-ink">
        <UserIcon className="h-4 w-4 text-gold-dark" />
        <span className="truncate">{user.name}</span>
      </p>
      {menuLinks(user, locale, labels).map((link) => (
        <Link key={link.href} href={link.href} className={item}>
          {link.label}
        </Link>
      ))}
      <LogoutForm locale={locale} label={labels.logout} className={`${base} text-red-700`} />
    </div>
  );
}

export function AccountSlotFallback() {
  return <span aria-hidden="true" className="skeleton hidden h-9 w-28 rounded-full sm:block" />;
}
