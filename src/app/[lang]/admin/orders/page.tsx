import type { Metadata } from "next";
import { AdminPage, ComingSoon } from "@/components/admin/admin-page";
import { getDictionary } from "@/i18n/dictionaries";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return { title: dict.admin.nav.orders };
}

export default async function Page() {
  const dict = await getDictionary();
  const t = dict.admin;
  return (
    <AdminPage title={t.nav.orders} intro={t.intro.orders}>
      <ComingSoon title={t.soonTitle} text={t.soonText} />
    </AdminPage>
  );
}
