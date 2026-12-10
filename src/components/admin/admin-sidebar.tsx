"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { localizePath, stripLocale, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/tg";
import { LanguageSwitcher } from "../site-header";
import { Logo } from "../logo";

type Labels = Dictionary["admin"] & { language: string; tagline: string; homeLink: string };
export type AdminSection = keyof Dictionary["admin"]["nav"];

export const ADMIN_SECTIONS: { key: AdminSection; path: string }[] = [
  { key: "workers", path: "/admin/workers" },
  { key: "clients", path: "/admin/clients" },
  { key: "orders", path: "/admin/orders" },
  { key: "settings", path: "/admin/settings" },
];

const ICONS: Record<AdminSection, ReactNode> = {
  // people
  workers: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18.5 14.8c1.6.8 2.6 2.5 3 5.2" />
    </>
  ),
  // address card
  clients: (
    <>
      <rect x="3" y="4.5" width="18" height="15" rx="3" />
      <circle cx="9" cy="11" r="2.3" />
      <path d="M5.8 16.5c.6-1.6 1.8-2.5 3.2-2.5s2.6.9 3.2 2.5M14.5 10h3.5M14.5 13.5h3.5" />
    </>
  ),
  // clipboard
  orders: (
    <>
      <rect x="4.5" y="4" width="15" height="17" rx="3" />
      <path d="M9 4V3h6v1M8.5 10h7M8.5 13.5h7M8.5 17h4" />
    </>
  ),
  // sliders
  settings: <path d="M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5" />,
};

function Icon({ section, className }: { section: AdminSection; className: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[section]}
    </svg>
  );
}

/**
 * Left sidebar of the admin cabinet. Always open on large screens;
 * on phones it slides in from the left with the ☰ button in the top bar.
 */
export function AdminSidebar({ locale, labels, user }: { locale: Locale; labels: Labels; user: ReactNode }) {
  const pathname = usePathname();
  const path = stripLocale(pathname);
  const [open, setOpen] = useState(false);
  const [openedAt, setOpenedAt] = useState(pathname);
  // Close the drawer after navigating to another section.
  if (open && openedAt !== pathname) setOpen(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const home = localizePath(locale, "/");

  return (
    <>
      {/* Phone top bar */}
      <div className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-white/90 px-4 backdrop-blur-xl lg:hidden">
        <button
          type="button"
          onClick={() => {
            setOpenedAt(pathname);
            setOpen(true);
          }}
          aria-expanded={open}
          aria-controls="admin-sidebar"
          aria-label={labels.openMenu}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink transition-colors hover:bg-mist"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M4 7h16M4 12h10M4 17h16" />
          </svg>
        </button>
        <Logo href={home} tagline={labels.title} label={labels.homeLink} />
      </div>

      {/* Backdrop behind the open drawer (phones) */}
      <button
        type="button"
        tabIndex={-1}
        aria-label={labels.closeMenu}
        onClick={() => setOpen(false)}
        className={`fixed inset-0 z-40 bg-ink/30 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        id="admin-sidebar"
        aria-label={labels.menu}
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-line bg-white transition-[transform,visibility] duration-500 ease-out-expo lg:visible lg:translate-x-0 ${
          open ? "visible translate-x-0 shadow-[24px_0_60px_-30px_rgba(29,42,58,0.45)]" : "invisible -translate-x-full"
        }`}
      >
        <div className="flex h-20 shrink-0 items-center justify-between gap-2 px-5">
          <Logo href={home} tagline={labels.title} label={labels.homeLink} />
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={labels.closeMenu}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-steel transition-colors hover:bg-mist hover:text-ink lg:hidden"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <nav aria-label={labels.menu} className="flex-1 overflow-y-auto px-3 py-2">
          <ul className="space-y-1">
            {ADMIN_SECTIONS.map((item, i) => {
              const active = path === item.path || path.startsWith(item.path + "/");
              return (
                <li key={item.key} className="animate-fade-up" style={{ animationDelay: `${80 + i * 60}ms` }}>
                  <Link
                    href={localizePath(locale, item.path)}
                    aria-current={active ? "page" : undefined}
                    className={`group relative flex items-center gap-3 rounded-2xl px-4 py-3 text-[15px] font-semibold transition-all duration-300 ${
                      active
                        ? "bg-gradient-to-r from-gold-soft to-gold-soft/40 text-gold-dark"
                        : "text-steel hover:translate-x-1 hover:bg-mist/70 hover:text-ink"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-gradient-to-b from-gold to-gold-light transition-all duration-500 ${
                        active ? "opacity-100" : "scale-y-0 opacity-0"
                      }`}
                    />
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-xl transition-all duration-300 ${
                        active ? "bg-white text-gold-dark shadow-sm" : "bg-mist/70 text-steel group-hover:bg-white group-hover:text-ink"
                      }`}
                    >
                      <Icon section={item.key} className="h-5 w-5" />
                    </span>
                    {labels.nav[item.key]}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="shrink-0 space-y-3 border-t border-line p-4">
          <div className="flex items-center justify-between gap-2">
            <LanguageSwitcher locale={locale} path={path} label={labels.language} />
            <Link href={home} className="group inline-flex items-center gap-1 text-sm font-semibold text-steel transition-colors hover:text-gold-dark">
              {labels.toSite}
              <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-0.5">
                ↗
              </span>
            </Link>
          </div>
          {user}
        </div>
      </aside>
    </>
  );
}

/** While the pathname is not known yet: the same frame without links. */
export function AdminSidebarFallback() {
  return (
    <>
      <div className="sticky top-0 z-30 h-16 border-b border-line bg-white lg:hidden" />
      <aside aria-hidden="true" className="fixed inset-y-0 left-0 z-50 hidden w-72 flex-col gap-2 border-r border-line bg-white p-5 lg:flex">
        <div className="skeleton h-10 w-44 rounded-xl" />
        <div className="mt-6 space-y-2">
          {ADMIN_SECTIONS.map((item) => (
            <div key={item.key} className="skeleton h-12 rounded-2xl" />
          ))}
        </div>
      </aside>
    </>
  );
}
