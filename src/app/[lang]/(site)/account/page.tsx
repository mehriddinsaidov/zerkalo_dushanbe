import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AccountShell, AccountSkeleton, Card } from "@/components/account-shell";
import { OrderForm } from "@/components/account-forms";
import type { Locale } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import type { Dictionary } from "@/i18n/dictionaries/tg";
import { getMyOrders, type MyOrder } from "@/lib/account-data";
import { ACCOUNT_ROLES, homeForRoleIn, requireRole } from "@/lib/auth";
import { formatSomoni } from "@/lib/money";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return { title: `${dict.account.title} — Zerkalo Dushanbe`, robots: { index: false } };
}

export default async function AccountPage() {
  const [locale, dict] = await Promise.all([getLocale(), getDictionary()]);
  return (
    <AccountShell locale={locale} active="account" tabs={dict.userMenu}>
      <Suspense fallback={<AccountSkeleton />}>
        <AccountContent locale={locale} dict={dict} />
      </Suspense>
    </AccountShell>
  );
}

const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ""));

async function AccountContent({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const user = await requireRole(ACCOUNT_ROLES);
  const t = dict.account;

  const heading = (
    <div className="mb-8 animate-fade-up">
      <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{fill(t.greeting, { name: user.name })}</h1>
      <p className="mt-1 text-sm text-steel">
        {t.phone}: <span dir="ltr">{user.phone}</span>
      </p>
    </div>
  );

  if (user.role !== "client") {
    return (
      <>
        {heading}
        <Card title={t.staffTitle} text={t.staffText} delay={80}>
          <Link href={homeForRoleIn(user.role, locale)} className="group inline-flex items-center gap-1 font-semibold text-gold-dark underline-offset-4 hover:underline">
            {t.staffLink} <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
          </Link>
        </Card>
      </>
    );
  }

  const orders = await getMyOrders(user.id);
  return (
    <>
      {heading}
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_1.2fr]">
        <Card title={t.newOrderTitle} text={t.newOrderText} delay={60}>
          <OrderForm labels={t} errors={dict.accountErrors} />
        </Card>
        <Card title={t.ordersTitle} delay={120}>
          {orders.length === 0 ? (
            <p className="rounded-2xl bg-mist/70 px-4 py-6 text-center text-sm text-steel">{t.noOrders}</p>
          ) : (
            <ul className="space-y-3">
              {orders.map((order, i) => (
                <OrderItem key={order.id} order={order} locale={locale} t={t} index={i} />
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}

const STATUS_STYLE: Record<MyOrder["status"], string> = {
  new: "bg-mist text-ink",
  measuring: "bg-gold-soft text-gold-dark",
  confirmed: "bg-gold-soft text-gold-dark",
  production: "bg-gold-soft text-gold-dark",
  installation: "bg-gold-soft text-gold-dark",
  completed: "bg-emerald-50 text-emerald-800",
  cancelled: "bg-red-50 text-red-700",
};

function formatDate(date: Date, locale: Locale, withTime = false) {
  return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "ru-RU", {
    timeZone: "Asia/Dushanbe",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  }).format(date);
}

function OrderItem({ order, locale, t, index }: { order: MyOrder; locale: Locale; t: Dictionary["account"]; index: number }) {
  const price = order.priceFinal ?? order.priceQuoted;
  return (
    <li
      style={{ animationDelay: `${200 + Math.min(index, 8) * 60}ms` }}
      className="animate-fade-up rounded-2xl border border-line bg-white p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-gold/30 hover:shadow-[0_14px_30px_-20px_rgba(29,42,58,0.35)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold text-ink">{fill(t.orderNumber, { number: order.number })}</p>
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLE[order.status]}`}>
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
          {t.statuses[order.status]}
        </span>
      </div>
      {order.address && <p className="mt-2 text-sm text-ink">{order.address}</p>}
      {order.note && <p className="mt-1 line-clamp-2 whitespace-pre-line text-sm text-steel">{order.note}</p>}
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
        <dt className="text-steel">{t.createdAt}</dt>
        <dd className="text-ink">{formatDate(order.createdAt, locale)}</dd>
        {order.scheduledAt && (
          <>
            <dt className="text-steel">{t.scheduledAt}</dt>
            <dd className="text-ink">{formatDate(order.scheduledAt, locale, true)}</dd>
          </>
        )}
        {price !== null && (
          <>
            <dt className="text-steel">{order.priceFinal !== null ? t.price : t.priceQuoted}</dt>
            <dd className="text-ink">{formatSomoni(price, t.currency)}</dd>
          </>
        )}
        {order.status === "cancelled" && order.cancelReason && (
          <>
            <dt className="text-steel">{t.cancelReason}</dt>
            <dd className="text-ink">{order.cancelReason}</dd>
          </>
        )}
      </dl>
    </li>
  );
}
