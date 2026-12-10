import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { PageTransition } from "@/components/page-transition";
import { localizePath } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import mark from "../../../../public/logo-mark.jpg";

const SERVICE_ICONS = [
  // mirror
  <path key="m" d="M12 3c3.9 0 7 3.6 7 8.5S15.9 21 12 21s-7-4.6-7-9.5S8.1 3 12 3zM9.5 9l3-2.5M9.5 13l5-4" />,
  // glass pane
  <path key="g" d="M4 5h16v14H4zM8 9l3-2M8 13l6-4" />,
  // ruler + tool
  <path key="r" d="M3 17 17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2" />,
];

/** Index for the staggered scroll reveal (see `.reveal` in globals.css). */
const stagger = (i: number) => ({ "--i": i }) as CSSProperties;

function Arrow() {
  return (
    <svg
      viewBox="0 0 20 20"
      className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 10h12M11 5l5 5-5 5" />
    </svg>
  );
}

const primaryCta =
  "btn-shine group inline-flex items-center gap-2 rounded-full bg-gradient-to-br from-gold to-gold-dark px-7 py-3.5 text-base font-semibold text-white " +
  "shadow-[0_14px_30px_-12px_rgba(138,116,20,0.8)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-12px_rgba(138,116,20,0.9)] active:translate-y-0";

export default async function HomePage() {
  const [locale, dict] = await Promise.all([getLocale(), getDictionary()]);
  const t = dict.home;
  const orderHref = localizePath(locale, "/account");
  const ticker = [...t.services.map((s) => s.title), ...t.steps.map((s) => s.title)];

  return (
    <PageTransition>
      <div className="overflow-x-clip">
        {/* Hero */}
        <section className="relative isolate">
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-gold-soft/80 via-white to-white">
            <div className="dot-grid absolute inset-0" />
            <div className="absolute -left-32 -top-20 h-[28rem] w-[28rem] animate-blob rounded-full bg-gold-light/30 blur-3xl" />
            <div className="absolute -right-24 top-24 h-[26rem] w-[26rem] animate-blob rounded-full bg-sky-200/40 blur-3xl [animation-delay:-8s]" />
            <div className="absolute bottom-0 left-1/3 h-72 w-72 animate-blob rounded-full bg-gold-soft blur-3xl [animation-delay:-14s]" />
          </div>

          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-12 sm:px-6 sm:pb-24 sm:pt-20 lg:grid-cols-[1.2fr_1fr] lg:pb-28">
            <div>
              <p className="inline-flex animate-fade-up items-center gap-2.5 rounded-full border border-gold/20 bg-white/70 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-gold-dark shadow-sm backdrop-blur sm:text-xs">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold/60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-gold" />
                </span>
                {t.eyebrow}
              </p>
              <h1 className="mt-6 animate-fade-up text-balance text-4xl font-extrabold leading-[1.08] tracking-tight [animation-delay:100ms] sm:text-5xl lg:text-[3.6rem]">
                <span className="animate-gradient-x bg-gradient-to-r from-ink via-gold-dark to-ink bg-[length:200%_auto] bg-clip-text text-transparent">
                  {t.heroTitle}
                </span>
              </h1>
              <p className="mt-6 max-w-xl animate-fade-up text-pretty text-base leading-relaxed text-steel [animation-delay:200ms] sm:text-lg">
                {t.heroText}
              </p>
              <div className="mt-9 flex animate-fade-up flex-wrap gap-3 [animation-delay:300ms]">
                <Link href={orderHref} className={primaryCta}>
                  {t.orderButton}
                  <Arrow />
                </Link>
                <Link
                  href={localizePath(locale, "/mirrors")}
                  className="rounded-full border border-line bg-white/70 px-7 py-3.5 text-base font-semibold text-ink backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:border-gold/40 hover:bg-white hover:shadow-[0_14px_30px_-18px_rgba(29,42,58,0.35)]"
                >
                  {t.mirrorsButton}
                </Link>
              </div>
            </div>

            {/* Mirror with a moving reflection */}
            <div className="relative mx-auto hidden w-full max-w-sm animate-fade-up [animation-delay:250ms] sm:block">
              <div
                aria-hidden="true"
                className="absolute -inset-8 animate-spin-slow rounded-full bg-[conic-gradient(from_0deg,transparent,rgba(212,184,90,0.45),transparent_40%,rgba(186,230,253,0.5),transparent_75%)] blur-2xl"
              />
              <div className="animate-float">
                <div className="tilt mirror-shine relative rounded-[2.5rem] border border-white/80 bg-white/85 p-10 shadow-[0_40px_80px_-30px_rgba(138,116,20,0.5)] ring-1 ring-gold/15 backdrop-blur-xl">
                  <Image src={mark} alt="" priority className="mx-auto h-64 w-auto lg:h-72" />
                </div>
              </div>
              <Chip className="-left-6 top-10 [animation-delay:-2s]">{t.services[0].title}</Chip>
              <Chip className="-right-4 bottom-14 [animation-delay:-4.5s]">{t.services[2].title}</Chip>
            </div>
          </div>
        </section>

        {/* Ticker */}
        <div
          aria-hidden="true"
          className="relative border-y border-line bg-white py-4 [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]"
        >
          <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
            {[0, 1].map((copy) => (
              <ul key={copy} className="flex shrink-0 items-center">
                {ticker.map((word, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-8 pr-8 text-sm font-semibold uppercase tracking-[0.18em] text-steel"
                  >
                    {word}
                    <span className="text-gold-light">✦</span>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>

        {/* Services */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <SectionTitle>{t.servicesTitle}</SectionTitle>
          <ul className="mt-10 grid gap-5 sm:grid-cols-3">
            {t.services.map((service, i) => (
              <li
                key={service.title}
                style={stagger(i)}
                className="reveal group relative overflow-hidden rounded-3xl border border-line bg-white p-7 transition-all duration-500 hover:-translate-y-1.5 hover:border-gold/40 hover:shadow-[0_30px_60px_-30px_rgba(138,116,20,0.45)]"
              >
                <div
                  aria-hidden="true"
                  className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gold-soft opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
                />
                <span
                  aria-hidden="true"
                  className="absolute right-6 top-5 text-5xl font-extrabold text-mist transition-colors duration-500 group-hover:text-gold-soft"
                >
                  0{i + 1}
                </span>
                <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-soft to-gold-light/40 text-gold-dark transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-6 w-6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    {SERVICE_ICONS[i]}
                  </svg>
                </span>
                <h3 className="relative mt-5 text-lg font-bold text-ink">{service.title}</h3>
                <p className="relative mt-2 text-sm leading-relaxed text-steel">{service.text}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* How it works */}
        <section className="relative isolate bg-mist/60">
          <div aria-hidden="true" className="dot-grid absolute inset-0 -z-10 opacity-60" />
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
            <SectionTitle>{t.stepsTitle}</SectionTitle>
            <div className="relative mt-10">
              <div
                aria-hidden="true"
                className="draw-line absolute left-[10%] right-[10%] top-[2.6rem] hidden h-0.5 origin-left rounded-full bg-gradient-to-r from-gold-light/0 via-gold-light to-gold-light/0 lg:block"
              />
              <ol className="relative grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
                {t.steps.map((step, i) => (
                  <li
                    key={step.title}
                    style={stagger(i)}
                    className="reveal group relative rounded-3xl border border-white bg-white/80 p-5 backdrop-blur transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_24px_50px_-30px_rgba(29,42,58,0.4)]"
                  >
                    <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-gold to-gold-dark text-sm font-bold text-white shadow-[0_6px_16px_-6px_rgba(138,116,20,0.8)] ring-4 ring-white transition-transform duration-500 group-hover:scale-110">
                      {i + 1}
                    </span>
                    <h3 className="mt-4 font-bold text-ink">{step.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-steel">{step.text}</p>
                  </li>
                ))}
              </ol>
            </div>
            <p className="reveal mt-8 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm text-steel ring-1 ring-line">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-gold" />
              {t.trackNote}
            </p>
          </div>
        </section>

        {/* Call to action */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="reveal glow-border relative overflow-hidden rounded-[2rem] bg-ink px-6 py-12 sm:px-12 sm:py-14">
            <div
              aria-hidden="true"
              className="absolute -right-20 -top-24 h-72 w-72 animate-blob rounded-full bg-gold/40 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-28 left-10 h-64 w-64 animate-blob rounded-full bg-sky-400/15 blur-3xl [animation-delay:-9s]"
            />
            <div className="relative flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-balance text-3xl font-extrabold tracking-tight text-white sm:text-4xl">{t.ctaTitle}</h2>
                <p className="mt-3 max-w-lg text-white/70">{t.ctaText}</p>
              </div>
              <Link href={orderHref} className={`${primaryCta} shrink-0`}>
                {t.orderButton}
                <Arrow />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </PageTransition>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="reveal">
      <span aria-hidden="true" className="block h-1 w-12 rounded-full bg-gradient-to-r from-gold to-gold-light" />
      <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{children}</h2>
    </div>
  );
}

/** Small floating label next to the hero mirror. */
function Chip({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <span
      className={`absolute animate-float whitespace-nowrap rounded-full border border-white/80 bg-white/85 px-4 py-2 text-sm font-semibold text-ink shadow-[0_14px_30px_-14px_rgba(29,42,58,0.4)] backdrop-blur ${className}`}
    >
      <span aria-hidden="true" className="mr-1.5 text-gold">
        ✦
      </span>
      {children}
    </span>
  );
}
