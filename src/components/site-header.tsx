"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import { LOCALE_COOKIE, LOCALE_LABELS, LOCALES, localizePath, stripLocale, type Locale } from "@/i18n/config";
import { Logo } from "./logo";

export type HeaderLabels = {
  home: string;
  mirrors: string;
  works: string;
  login: string;
  mainMenu: string;
  openMenu: string;
  closeMenu: string;
  language: string;
  tagline: string;
  homeLink: string;
};

type Props = { locale: Locale; labels: HeaderLabels };
// Server-rendered parts that depend on the signed-in user (login button or user menu).
type AccountSlots = { account: ReactNode; mobileAccount: ReactNode };

const NAV = [
  { path: "/", key: "home" },
  { path: "/mirrors", key: "mirrors" },
  { path: "/works", key: "works" },
] as const;

function isActive(current: string, path: string) {
  return path === "/" ? current === "/" : current === path || current.startsWith(path + "/");
}

// The bar turns into a floating pill once the page is scrolled past this many pixels.
const PILL_AFTER = 24;

function subscribeScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

/** True when the page is scrolled down; false on the server. Re-renders only when it changes. */
function useScrolled() {
  return useSyncExternalStore(
    subscribeScroll,
    () => window.scrollY > PILL_AFTER,
    () => false,
  );
}

// Full-width bar at the top of the page; its content lines up with the page's max-w-6xl column.
const BAR_BASE =
  "pointer-events-auto mx-auto flex items-center justify-between gap-4 border backdrop-blur-xl " +
  "transition-[width,max-width,height,margin,padding,border-radius,border-color,background-color,box-shadow] duration-500 ease-out-expo";
const BAR_TOP =
  "h-16 w-full max-w-full rounded-[0px] border-x-transparent border-t-transparent border-b-line bg-white/85 " +
  "px-4 sm:px-[max(1.5rem,calc((100%_-_72rem)/2_+_1.5rem))]";
const BAR_PILL =
  "mt-3 h-14 w-[calc(100%_-_1.5rem)] max-w-5xl rounded-[2rem] border-line/80 bg-white pl-3 pr-2 sm:pl-4 " +
  "shadow-[0_18px_40px_-20px_rgba(29,42,58,0.35)]";

function rememberLocale(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
}

export function LanguageSwitcher({
  locale,
  path,
  label,
  className = "",
}: {
  locale: Locale;
  path: string;
  label: string;
  className?: string;
}) {
  return (
    <ul aria-label={label} className={`flex items-center rounded-full bg-mist/80 p-0.5 ring-1 ring-line/60 ${className}`}>
      {LOCALES.map((l) => (
        <li key={l}>
          <Link
            href={localizePath(l, path)}
            hrefLang={l}
            lang={l}
            title={LOCALE_LABELS[l].name}
            aria-current={l === locale ? "true" : undefined}
            onClick={() => rememberLocale(l)}
            className={`block rounded-full px-2.5 py-1 text-xs font-semibold transition-all duration-300 ${
              l === locale ? "bg-white text-gold-dark shadow-sm" : "text-steel hover:text-ink"
            }`}
          >
            {LOCALE_LABELS[l].short}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function SiteHeader({ locale, labels, account, mobileAccount }: Props & AccountSlots) {
  const pathname = usePathname();
  const path = stripLocale(pathname);
  const [open, setOpen] = useState(false);
  const [openedAt, setOpenedAt] = useState(pathname);
  const pill = useScrolled();
  // Close the mobile menu after navigating to another page.
  if (open && openedAt !== pathname) {
    setOpen(false);
  }

  const bar = "absolute left-0 block h-0.5 w-5 rounded-full bg-current transition-all duration-300 ease-out";

  return (
    // Fixed height: the pill changes only inside it, so the page below never jumps.
    <header className="pointer-events-none sticky top-0 z-40 h-16" style={{ viewTransitionName: "site-header" }}>
      <div className={`${BAR_BASE} ${pill ? BAR_PILL : BAR_TOP}`}>
        <Logo href={localizePath(locale, "/")} tagline={labels.tagline} label={labels.homeLink} />

        <nav aria-label={labels.mainMenu} className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV.map((item) => {
              const active = isActive(path, item.path);
              return (
                <li key={item.path}>
                  <Link
                    href={localizePath(locale, item.path)}
                    aria-current={active ? "page" : undefined}
                    className={`block whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-colors duration-300 ${
                      active ? "bg-gold-soft text-gold-dark" : "text-steel hover:bg-mist/70 hover:text-ink"
                    }`}
                  >
                    {labels[item.key]}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <LanguageSwitcher locale={locale} path={path} label={labels.language} className="hidden sm:flex" />
          {account}
          <button
            type="button"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink transition-colors hover:bg-mist lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? labels.closeMenu : labels.openMenu}
            onClick={() => {
              setOpenedAt(pathname);
              setOpen(!open);
            }}
          >
            <span aria-hidden="true" className="relative block h-3.5 w-5">
              <span className={`${bar} ${open ? "top-1/2 -translate-y-1/2 rotate-45" : "top-0"}`} />
              <span className={`${bar} top-1/2 -translate-y-1/2 ${open ? "scale-x-0 opacity-0" : ""}`} />
              <span className={`${bar} ${open ? "top-1/2 -translate-y-1/2 -rotate-45" : "top-full -translate-y-full"}`} />
            </span>
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-menu"
          aria-label={labels.mainMenu}
          className={`pointer-events-auto absolute inset-x-0 mx-auto animate-slide-down border bg-white lg:hidden ${
            pill
              ? "top-[4.75rem] w-[calc(100%_-_1.5rem)] max-w-5xl rounded-3xl border-line/80 shadow-[0_24px_50px_-24px_rgba(29,42,58,0.4)]"
              : "top-16 border-x-transparent border-t-transparent border-b-line shadow-[0_24px_40px_-30px_rgba(29,42,58,0.4)]"
          }`}
        >
          <ul className="mx-auto max-w-6xl px-4 py-2">
            {NAV.map((item, i) => {
              const active = isActive(path, item.path);
              return (
                <li key={item.path} className="animate-fade-up" style={{ animationDelay: `${60 + i * 50}ms` }}>
                  <Link
                    href={localizePath(locale, item.path)}
                    aria-current={active ? "page" : undefined}
                    className={`block rounded-xl px-3 py-3 text-base font-semibold transition-colors ${
                      active ? "bg-gold-soft text-gold-dark" : "text-steel hover:bg-mist/70"
                    }`}
                  >
                    {labels[item.key]}
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 pb-4 sm:hidden">
            <LanguageSwitcher locale={locale} path={path} label={labels.language} className="self-start" />
            {mobileAccount}
          </div>
        </nav>
      )}
    </header>
  );
}

/** Shown while the pathname is not known yet (prerender of dynamic routes). */
export function SiteHeaderFallback({ locale, labels }: Props) {
  return (
    <header className="pointer-events-none sticky top-0 z-40 h-16" style={{ viewTransitionName: "site-header" }}>
      <div className={`${BAR_BASE} ${BAR_TOP}`}>
        <Logo href={localizePath(locale, "/")} tagline={labels.tagline} label={labels.homeLink} />
      </div>
    </header>
  );
}
