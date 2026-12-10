"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { logout } from "@/app/actions/auth";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/tg";

type Labels = Dictionary["userMenu"];

export function UserIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5" />
    </svg>
  );
}

export function LogoutForm({
  locale,
  label,
  className,
}: {
  locale: Locale;
  label: string;
  className: string;
}) {
  return (
    <form action={logout}>
      <input type="hidden" name="lang" value={locale} />
      <button type="submit" className={className}>
        {label}
      </button>
    </form>
  );
}

export type MenuLink = { href: string; label: string };

/** Desktop: a button with the user's name that opens the given links and Log out. */
export function UserMenu({
  name,
  locale,
  labels,
  links,
}: {
  name: string;
  locale: Locale;
  labels: Labels;
  links: MenuLink[];
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const base = "block w-full rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors hover:bg-mist";
  const item = `${base} text-ink`;

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={labels.open}
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-full border border-line bg-white/80 py-1.5 pl-1.5 pr-3 text-sm font-semibold text-ink shadow-sm transition-all duration-300 hover:border-gold/50 hover:shadow-md"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-gold-soft to-gold-light/50 text-gold-dark">
          <UserIcon className="h-4 w-4" />
        </span>
        <span className="max-w-[10rem] truncate">{name}</span>
        <svg
          viewBox="0 0 20 20"
          className={`h-4 w-4 text-steel transition-transform duration-300 ${open ? "rotate-180" : ""}`}
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4z" />
        </svg>
      </button>

      <div
        id={menuId}
        hidden={!open}
        className="absolute right-0 mt-2 w-56 origin-top-right animate-pop-in rounded-2xl border border-line bg-white/95 p-1.5 shadow-[0_20px_50px_-20px_rgba(29,42,58,0.35)] backdrop-blur-xl"
      >
        {links.map((link) => (
          <Link key={link.href} href={link.href} className={item} onClick={() => setOpen(false)}>
            {link.label}
          </Link>
        ))}
        <div className="my-1 border-t border-line" />
        <LogoutForm
          locale={locale}
          label={labels.logout}
          className={`${base} text-red-700`}
        />
      </div>
    </div>
  );
}
