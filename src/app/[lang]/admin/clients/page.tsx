import type { Metadata } from "next";
import { AdminPage, ComingSoon } from "@/components/admin/admin-page";
import { getDictionary } from "@/i18n/dictionaries";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return { title: dict.admin.nav.clients };
}

export default async function Page() {
  const dict = await getDictionary();
  const t = dict.admin;
  return (
    <AdminPage title={t.nav.clients} intro={t.intro.clients}>
      <ComingSoon title={t.soonTitle} text={t.soonText} />
    </AdminPage>
  );
}
