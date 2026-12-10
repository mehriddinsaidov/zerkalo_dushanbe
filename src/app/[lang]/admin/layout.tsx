import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminSidebar, AdminSidebarFallback } from "@/components/admin/admin-sidebar";
import { AdminUser, AdminUserFallback } from "@/components/admin/admin-user";
import { getDictionary, getLocale } from "@/i18n/dictionaries";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return { title: { template: `%s — ${dict.admin.title}`, default: dict.admin.title }, robots: { index: false } };
}

/** Admin cabinet: sidebar on the left, section on the right. Pages check the role themselves. */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const dict = await getDictionary();
  const labels = { ...dict.admin, language: dict.nav.language, tagline: dict.brand.tagline, homeLink: dict.brand.homeLink };

  return (
    <div className="relative isolate min-h-dvh bg-mist/50 lg:pl-72">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-80 bg-gradient-to-b from-gold-soft/60 to-transparent">
        <div className="dot-grid absolute inset-0 opacity-60" />
      </div>
      <Suspense fallback={<AdminSidebarFallback />}>
        <AdminSidebar
          locale={locale}
          labels={labels}
          user={
            <Suspense fallback={<AdminUserFallback />}>
              <AdminUser locale={locale} dict={dict} />
            </Suspense>
          }
        />
      </Suspense>
      <main>{children}</main>
    </div>
  );
}
