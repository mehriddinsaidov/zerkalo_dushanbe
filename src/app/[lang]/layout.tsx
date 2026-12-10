import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import { LOCALES } from "@/i18n/config";
import { alternates, getDictionary, getLocale } from "@/i18n/dictionaries";
import "../globals.css";

// cyrillic-ext has the Tajik letters (ӣ, ӯ, ҳ, қ, ғ, ҷ).
const manrope = Manrope({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  variable: "--font-manrope",
  display: "swap",
});

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return {
    title: dict.meta.title,
    description: dict.meta.description,
    alternates: await alternates("/"),
  };
}

// Root layout: only <html>, <body> and the font. The public site's header and footer are in
// (site)/layout.tsx; the admin cabinet has its own sidebar layout in admin/layout.tsx.
export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const locale = await getLocale();
  return (
    <html lang={locale} className={`${manrope.variable} h-full scroll-smooth antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
