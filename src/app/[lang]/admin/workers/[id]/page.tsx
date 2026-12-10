import type { Metadata } from "next";
import { getWorker, type WorkerDetails } from "@/app/admin/data";
import { AdminPage } from "@/components/admin/admin-page";
import { WorkerProfile, type WorkerView } from "@/components/admin/worker-profile";
import { localizePath, type Locale } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import type { Dictionary } from "@/i18n/dictionaries/tg";
import { getCurrentUser } from "@/lib/auth";
import { formatSomoni, somoniInputValue } from "@/lib/money";
import { getPayRates, type CurrentPayRates } from "@/lib/pay-rates";
import { percentInputValue } from "@/lib/worker-form";
import { fill, payText } from "@/lib/worker-pay";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return { title: dict.admin.workers.viewTitle };
}

export default async function Page({ params }: PageProps<"/[lang]/admin/workers/[id]">) {
  const [locale, dict] = await Promise.all([getLocale(), getDictionary()]);
  const t = dict.admin.workers;
  return (
    <AdminPage
      title={t.viewTitle}
      intro={t.viewIntro}
      back={{ href: localizePath(locale, "/admin/workers"), label: t.back }}
    >
      <Worker params={params} dict={dict} locale={locale} />
    </AdminPage>
  );
}

function Notice({ text }: { text: string }) {
  return <p className="animate-fade-up rounded-3xl border border-dashed border-line bg-white/70 px-6 py-12 text-center text-steel">{text}</p>;
}

// Shown in Dushanbe time, like every date in the cabinet.
function formatDate(date: Date, locale: Locale) {
  return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "ru-RU", {
    timeZone: "Asia/Dushanbe",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

/** The pay line under the amount: type and rate source, or a warning that the rate in Settings is not set. */
function payNote(worker: WorkerDetails, rates: CurrentPayRates, t: Dictionary["admin"]["workers"]) {
  const type = worker.commissionType;
  if (worker.role === "client" || type === null) return { note: null, warning: false };
  if (type === "fixed") return { note: t.payTypes.fixed, warning: false };
  const rate = worker.commissionValue ?? (type === "percent" ? rates.percent : rates.perM2);
  if (rate === null) return { note: t.rateNotSet, warning: true };
  return { note: `${t.payTypes[type]} · ${worker.commissionValue === null ? t.fromSettings : t.ownRate}`, warning: false };
}

// AdminPage has already checked the role; the id is read here, inside its <Suspense>.
async function Worker({ params, dict, locale }: { params: Promise<{ id: string }>; dict: Dictionary; locale: Locale }) {
  const t = dict.admin.workers;
  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) return <Notice text={t.notFound} />;

  const [worker, rates, me] = await Promise.all([getWorker(id), getPayRates(), getCurrentUser()]);
  if (!worker) return <Notice text={t.notFound} />;

  const paid = worker.role !== "client" && worker.commissionType !== null;
  const { note, warning } = payNote(worker, rates, t);
  const view: WorkerView = {
    id: worker.id,
    name: worker.name,
    lastName: worker.lastName ?? "",
    phone: worker.phone,
    email: worker.email ?? "",
    role: worker.role,
    active: worker.active,
    payText: paid ? payText(worker, rates, dict) : t.payShort.none,
    payNote: note,
    payWarning: warning,
    addedAt: formatDate(worker.createdAt, locale),
    initial: {
      firstName: worker.name,
      lastName: worker.lastName ?? "",
      phone: worker.phone,
      email: worker.email ?? "",
      status: worker.active ? "active" : "inactive",
      role: worker.role,
      payType: worker.commissionType ?? "",
      fixedAmount: worker.commissionType === "fixed" && worker.commissionValue !== null ? somoniInputValue(worker.commissionValue) : "",
    },
  };

  return (
    <WorkerProfile
      worker={view}
      // The owner is managed only with `npm run create-user`.
      canEdit={worker.role !== "owner"}
      isSelf={me?.id === worker.id}
      labels={t}
      roles={dict.admin.roles}
      errors={dict.admin.workerErrors}
      percentHint={rates.percent === null ? t.rateNotSet : fill(t.percentHint, { value: `${percentInputValue(rates.percent)}%` })}
      perM2Hint={rates.perM2 === null ? t.rateNotSet : fill(t.perM2Hint, { value: formatSomoni(rates.perM2, dict.account.currency) })}
    />
  );
}
