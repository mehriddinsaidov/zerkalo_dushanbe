import Link from "next/link";
import { localizePath, type Locale } from "@/i18n/config";
import { PageTransition } from "./page-transition";

/** Page frame for My account and Settings, with tabs between them. */
export function AccountShell({
  locale,
  active,
  tabs,
  children,
}: {
  locale: Locale;
  active: "account" | "settings";
  tabs: { account: string; settings: string };
  children: React.ReactNode;
}) {
  const tab = (key: "account" | "settings", path: string) => (
    <Link
      href={localizePath(locale, path)}
      aria-current={active === key ? "page" : undefined}
      className={`rounded-full px-4 py-2 text-sm font-semibold transition-all duration-300 ${
        active === key ? "bg-white text-gold-dark shadow-sm" : "text-steel hover:text-ink"
      }`}
    >
      {tabs[key]}
    </Link>
  );
  return (
    <PageTransition>
      <div className="relative isolate">
        <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-72 bg-gradient-to-b from-gold-soft/60 to-transparent">
          <div className="dot-grid absolute inset-0 opacity-60" />
        </div>
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
          <nav className="mb-8 inline-flex gap-1 rounded-full bg-mist/80 p-1 ring-1 ring-line/60 backdrop-blur">
            {tab("account", "/account")}
            {tab("settings", "/account/settings")}
          </nav>
          {children}
        </div>
      </div>
    </PageTransition>
  );
}

export function AccountSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]" aria-hidden="true">
      <div className="skeleton h-80 rounded-3xl" />
      <div className="skeleton h-80 rounded-3xl" />
    </div>
  );
}

export function Card({
  title,
  text,
  delay = 0,
  children,
}: {
  title: string;
  text?: string;
  /** Entrance delay in ms, to stagger cards. */
  delay?: number;
  children: React.ReactNode;
}) {
  return (
    <section
      style={{ animationDelay: `${delay}ms` }}
      className="animate-fade-up rounded-3xl border border-line bg-white/90 p-6 shadow-[0_20px_50px_-35px_rgba(29,42,58,0.35)] backdrop-blur transition-shadow duration-500 hover:shadow-[0_24px_60px_-30px_rgba(29,42,58,0.35)] sm:p-8"
    >
      <h2 className="text-xl font-bold tracking-tight text-ink">{title}</h2>
      {text && <p className="mt-1.5 text-sm text-steel">{text}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}
