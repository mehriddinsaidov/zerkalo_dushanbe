import type { Metadata } from "next";
import { AuthCard } from "@/components/auth-card";
import { AuthForm } from "@/components/auth-form";
import { localizePath } from "@/i18n/config";
import { alternates, getDictionary, getLocale } from "@/i18n/dictionaries";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return {
    title: `${dict.auth.registerTitle} — Zerkalo Dushanbe`,
    alternates: await alternates("/register"),
    robots: { index: false },
  };
}

export default async function RegisterPage() {
  const [locale, dict] = await Promise.all([getLocale(), getDictionary()]);
  return (
    <AuthCard
      title={dict.auth.registerTitle}
      subtitle={dict.auth.registerSubtitle}
      footer={{ text: dict.auth.haveAccount, link: dict.auth.loginLink, href: localizePath(locale, "/login") }}
    >
      <AuthForm mode="register" labels={dict.auth} locale={locale} />
    </AuthCard>
  );
}
