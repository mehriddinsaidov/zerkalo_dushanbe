import type { Metadata } from "next";
import { PageTransition } from "@/components/page-transition";
import { alternates, getDictionary } from "@/i18n/dictionaries";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return { title: `${dict.mirrors.title} — Zerkalo Dushanbe`, alternates: await alternates("/mirrors") };
}

export default async function Page() {
  const dict = await getDictionary();
  return (
    <PageTransition>
      <section className="relative isolate overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-gold-soft/70 to-white">
          <div className="dot-grid absolute inset-0" />
          <div className="absolute -right-24 -top-24 h-80 w-80 animate-blob rounded-full bg-gold-light/30 blur-3xl" />
        </div>
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <span aria-hidden="true" className="block h-1 w-12 animate-fade-up rounded-full bg-gradient-to-r from-gold to-gold-light" />
          <h1 className="mt-4 animate-fade-up text-4xl font-extrabold tracking-tight text-ink [animation-delay:80ms] sm:text-5xl">
            {dict.mirrors.title}
          </h1>
        </div>
      </section>
    </PageTransition>
  );
}
