import type { Metadata } from "next";
import { AdminPage } from "@/components/admin/admin-page";
import { WorkerForm } from "@/components/admin/worker-form";
import { localizePath } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import type { Dictionary } from "@/i18n/dictionaries/tg";
import { formatSomoni } from "@/lib/money";
import { getPayRates } from "@/lib/pay-rates";
import { percentInputValue } from "@/lib/worker-form";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return { title: dict.admin.workers.addTitle };
}

export default async function Page() {
  const [locale, dict] = await Promise.all([getLocale(), getDictionary()]);
  const t = dict.admin.workers;
  return (
    <AdminPage
      title={t.addTitle}
      intro={t.addIntro}
      back={{ href: localizePath(locale, "/admin/workers"), label: t.back }}
    >
      <NewWorker dict={dict} />
    </AdminPage>
  );
}

const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ""));

// AdminPage has already checked the role; this reads the current rates for the hints.
async function NewWorker({ dict }: { dict: Dictionary }) {
  const rates = await getPayRates();
  const t = dict.admin.workers;
  return (
    <div>
      <WorkerForm
        labels={t}
        roles={dict.admin.roles}
        errors={dict.admin.workerErrors}
        percentHint={rates.percent === null ? t.rateNotSet : fill(t.percentHint, { value: `${percentInputValue(rates.percent)}%` })}
        perM2Hint={rates.perM2 === null ? t.rateNotSet : fill(t.perM2Hint, { value: formatSomoni(rates.perM2, dict.account.currency) })}
      />
    </div>
  );
}
