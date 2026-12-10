import type { Metadata } from "next";
import { AuthCard } from "@/components/auth-card";
import { AuthForm } from "@/components/auth-form";
import { localizePath } from "@/i18n/config";
import { alternates, getDictionary, getLocale } from "@/i18n/dictionaries";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return {
    title: `${dict.auth.loginTitle} — Zerkalo Dushanbe`,
    alternates: await alternates("/login"),
    robots: { index: false },
  };
}

export default async function LoginPage() {
  const [locale, dict] = await Promise.all([getLocale(), getDictionary()]);
  return (
    <AuthCard
      title={dict.auth.loginTitle}
      subtitle={dict.auth.loginSubtitle}
      footer={{ text: dict.auth.noAccount, link: dict.auth.registerLink, href: localizePath(locale, "/register") }}
    >
      <AuthForm mode="login" labels={dict.auth} locale={locale} />
    </AuthCard>
  );
}
