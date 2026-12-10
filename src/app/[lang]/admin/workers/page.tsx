import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { getWorkers } from "@/app/admin/data";
import { AdminPage } from "@/components/admin/admin-page";
import { localizePath, type Locale } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import type { Dictionary } from "@/i18n/dictionaries/tg";
import { getPayRates } from "@/lib/pay-rates";
import { payText } from "@/lib/worker-pay";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return { title: dict.admin.nav.workers };
}

export default async function Page() {
  const [locale, dict] = await Promise.all([getLocale(), getDictionary()]);
  const t = dict.admin;
  return (
    <AdminPage
      title={t.nav.workers}
      intro={t.intro.workers}
      action={
        <Link
          href={localizePath(locale, "/admin/workers/new")}
          className="btn-shine inline-flex items-center gap-2 rounded-full bg-gradient-to-br from-gold to-gold-dark px-5 py-2.5 text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgba(138,116,20,0.85)] transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0"
        >
          <span aria-hidden="true" className="text-lg leading-none">+</span>
          {t.workers.add}
        </Link>
      }
    >
      <WorkerList dict={dict} locale={locale} />
    </AdminPage>
  );
}

// AdminPage has already checked the role.
async function WorkerList({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  const [workers, rates] = await Promise.all([getWorkers(), getPayRates()]);
  const t = dict.admin.workers;

  if (workers.length === 0) {
    return <p className="animate-fade-up rounded-3xl border border-dashed border-line bg-white/70 px-6 py-12 text-center text-steel">{t.empty}</p>;
  }

  return (
    <>
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {workers.map((w, i) => {
          const fullName = [w.name, w.lastName].filter(Boolean).join(" ");
          return (
            <li key={w.id} style={{ animationDelay: `${Math.min(i, 12) * 50}ms` } as CSSProperties} className="animate-fade-up">
              <Link
                href={localizePath(locale, `/admin/workers/${w.id}`)}
                className={`group relative block h-full rounded-3xl border border-line/80 bg-white/85 p-5 shadow-[0_20px_50px_-35px_rgba(29,42,58,0.35)] backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:border-gold/40 hover:shadow-[0_24px_50px_-30px_rgba(138,116,20,0.45)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold/25 ${w.active ? "" : "opacity-70"}`}
              >
                <div className="flex items-start gap-3">
                  <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-soft to-gold-light/50 text-lg font-bold text-gold-dark">
                    {w.name.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold text-ink">{fullName}</p>
                    <p className="truncate text-sm text-steel" dir="ltr">{w.phone}</p>
                    {w.email && <p className="truncate text-sm text-steel">{w.email}</p>}
                  </div>
                  <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${w.active ? "bg-emerald-50 text-emerald-700" : "bg-mist text-steel"}`}>
                    <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${w.active ? "bg-emerald-500" : "bg-steel/60"}`} />
                    {t.statuses[w.active ? "active" : "inactive"]}
                  </span>
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-line/70 pt-4 text-sm">
                  <div>
                    <dt className="text-xs text-steel">{t.columns.role}</dt>
                    <dd className="mt-0.5 font-semibold text-ink">{dict.admin.roles[w.role]}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-steel">{t.columns.pay}</dt>
                    <dd className="mt-0.5 font-semibold text-ink">{payText(w, rates, dict)}</dd>
                  </div>
                </dl>
                <span aria-hidden="true" className="absolute bottom-5 right-5 text-lg leading-none text-gold-dark opacity-40 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100">→</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="mt-6 text-sm text-steel">{t.listNote}</p>
    </>
  );
}
