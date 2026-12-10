import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountShell, AccountSkeleton, Card } from "@/components/account-shell";
import { NameForm, PasswordForm } from "@/components/account-forms";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import type { Dictionary } from "@/i18n/dictionaries/tg";
import { ACCOUNT_ROLES, requireRole } from "@/lib/auth";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return { title: `${dict.settings.title} — Zerkalo Dushanbe`, robots: { index: false } };
}

export default async function SettingsPage() {
  const [locale, dict] = await Promise.all([getLocale(), getDictionary()]);
  return (
    <AccountShell locale={locale} active="settings" tabs={dict.userMenu}>
      <h1 className="mb-8 animate-fade-up text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{dict.settings.title}</h1>
      <Suspense fallback={<AccountSkeleton />}>
        <SettingsContent dict={dict} />
      </Suspense>
    </AccountShell>
  );
}

async function SettingsContent({ dict }: { dict: Dictionary }) {
  const user = await requireRole(ACCOUNT_ROLES);
  const t = dict.settings;
  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <Card title={t.nameTitle} text={t.nameText} delay={60}>
        <NameForm name={user.name} labels={t} errors={dict.accountErrors} />
      </Card>
      <Card title={t.passwordTitle} delay={140}>
        <PasswordForm labels={t} errors={dict.accountErrors} />
      </Card>
    </div>
  );
}
