import { Suspense } from "react";
import { AccountSlot, AccountSlotFallback, MobileAccountSlot } from "@/components/account-slot";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader, SiteHeaderFallback } from "@/components/site-header";
import { getDictionary, getLocale } from "@/i18n/dictionaries";

/** Public site and client pages: header, page, footer. The admin cabinet has its own layout. */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const dict = await getDictionary();
  const labels = { ...dict.nav, ...dict.brand };

  return (
    <>
      <Suspense fallback={<SiteHeaderFallback locale={locale} labels={labels} />}>
        <SiteHeader
          locale={locale}
          labels={labels}
          account={
            <Suspense fallback={<AccountSlotFallback />}>
              <AccountSlot locale={locale} loginLabel={dict.nav.login} labels={dict.userMenu} />
            </Suspense>
          }
          mobileAccount={
            <Suspense fallback={null}>
              <MobileAccountSlot locale={locale} loginLabel={dict.nav.login} labels={dict.userMenu} />
            </Suspense>
          }
        />
      </Suspense>
      <main className="flex-1">{children}</main>
      <SiteFooter locale={locale} nav={dict.nav} tagline={dict.brand.tagline} />
    </>
  );
}
