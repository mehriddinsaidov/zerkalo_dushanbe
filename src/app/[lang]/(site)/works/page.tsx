import type { Metadata } from "next";
import { InstagramGrid } from "@/components/instagram-grid";
import { PageTransition } from "@/components/page-transition";
import { alternates, getDictionary } from "@/i18n/dictionaries";
import { INSTAGRAM_HANDLE, INSTAGRAM_POSTS, INSTAGRAM_URL } from "@/lib/instagram";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return {
    title: `${dict.works.title} — Zerkalo Dushanbe`,
    description: dict.works.intro,
    alternates: await alternates("/works"),
  };
}

function InstagramIcon({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

export default async function WorksPage() {
  const dict = await getDictionary();
  const t = dict.works;

  return (
    <PageTransition>
      <section className="relative isolate overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-gold-soft/70 to-white">
          <div className="dot-grid absolute inset-0" />
          <div className="absolute -right-24 -top-24 h-80 w-80 animate-blob rounded-full bg-gold-light/30 blur-3xl" />
        </div>
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-14 sm:px-6 sm:py-20 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span aria-hidden="true" className="block h-1 w-12 animate-fade-up rounded-full bg-gradient-to-r from-gold to-gold-light" />
            <h1 className="mt-4 animate-fade-up text-4xl font-extrabold tracking-tight text-ink [animation-delay:80ms] sm:text-5xl">
              {t.title}
            </h1>
            <p className="mt-4 max-w-xl animate-fade-up text-pretty text-base leading-relaxed text-steel [animation-delay:160ms] sm:text-lg">
              {t.intro}
            </p>
          </div>
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-shine group inline-flex shrink-0 animate-fade-up items-center gap-2.5 self-start rounded-full bg-gradient-to-br from-gold to-gold-dark px-6 py-3 text-base font-semibold text-white shadow-[0_14px_30px_-12px_rgba(138,116,20,0.8)] transition-all duration-300 [animation-delay:240ms] hover:-translate-y-0.5 lg:self-auto"
          >
            <InstagramIcon className="h-5 w-5" />
            <span>
              {t.follow}
              <span className="ml-1.5 font-normal text-white/75">@{INSTAGRAM_HANDLE}</span>
            </span>
          </a>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 sm:pb-24">
        <InstagramGrid posts={INSTAGRAM_POSTS} title={t.postTitle} />
      </section>
    </PageTransition>
  );
}
