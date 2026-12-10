import type { Metadata } from "next";
import { Suspense } from "react";
import { NameForm, PasswordForm } from "@/components/account-forms";
import { Card } from "@/components/account-shell";
import { AdminPage } from "@/components/admin/admin-page";
import { PayRatesForm } from "@/components/admin/worker-form";
import { getDictionary } from "@/i18n/dictionaries";
import type { Dictionary } from "@/i18n/dictionaries/tg";
import { getCurrentUser } from "@/lib/auth";
import { somoniInputValue } from "@/lib/money";
import { getPayRates } from "@/lib/pay-rates";
import { percentInputValue } from "@/lib/worker-form";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return { title: dict.admin.nav.settings };
}

export default async function Page() {
  const dict = await getDictionary();
  return (
    <AdminPage title={dict.admin.nav.settings} intro={dict.admin.intro.settings}>
      <Suspense>
        <SettingsForms dict={dict} />
      </Suspense>
    </AdminPage>
  );
}

// AdminPage has already checked the role; this reads the current name and the pay rates.
async function SettingsForms({ dict }: { dict: Dictionary }) {
  const [user, rates] = await Promise.all([getCurrentUser(), getPayRates()]);
  if (!user) return null;
  const t = dict.settings;
  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <Card title={t.nameTitle} text={t.nameText} delay={60}>
        <NameForm name={user.name} labels={t} errors={dict.accountErrors} />
      </Card>
      <Card title={t.passwordTitle} delay={140}>
        <PasswordForm labels={t} errors={dict.accountErrors} />
      </Card>
      <div className="lg:col-span-2">
        <Card title={dict.admin.rates.title} text={dict.admin.rates.text} delay={220}>
          <PayRatesForm
            labels={dict.admin.rates}
            errors={dict.admin.workerErrors}
            percent={rates.percent === null ? "" : percentInputValue(rates.percent)}
            perM2={rates.perM2 === null ? "" : somoniInputValue(rates.perM2)}
          />
        </Card>
      </div>
    </div>
  );
}
