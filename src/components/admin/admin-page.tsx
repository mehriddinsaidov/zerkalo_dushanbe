import Link from "next/link";
import { Suspense } from "react";
import { ADMIN_ROLES, requireRole } from "@/lib/auth";
import { PageTransition } from "../page-transition";

/** Title, short description and content of one admin section. */
export function AdminPage({
  title,
  intro,
  action,
  back,
  children,
}: {
  title: string;
  intro: string;
  /** A link or button shown next to the title, e.g. "New staff member". */
  action?: React.ReactNode;
  /** An icon-only back link shown left of the title; the label is read by screen readers. */
  back?: { href: string; label: string };
  children: React.ReactNode;
}) {
  return (
    <PageTransition>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-10">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="flex items-start gap-4">
            {back && (
              <Link
                href={back.href}
                aria-label={back.label}
                title={back.label}
                className="group mt-5 flex h-11 w-11 shrink-0 animate-fade-up items-center justify-center rounded-full border border-line bg-white/90 text-gold-dark shadow-[0_8px_20px_-14px_rgba(29,42,58,0.5)] transition-all duration-300 hover:border-gold/50 hover:bg-gold-soft/40 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold/25 sm:mt-6"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5 transition-transform duration-300 group-hover:-translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M15 18l-6-6 6-6" />
                </svg>
              </Link>
            )}
            <div>
            <span aria-hidden="true" className="block h-1 w-10 animate-fade-up rounded-full bg-gradient-to-r from-gold to-gold-light" />
            <h1 className="mt-4 animate-fade-up text-3xl font-extrabold tracking-tight text-ink [animation-delay:60ms] sm:text-4xl">{title}</h1>
            <p className="mt-2 animate-fade-up text-steel [animation-delay:120ms]">{intro}</p>
            </div>
          </div>
          {action && <div className="animate-fade-up [animation-delay:160ms]">{action}</div>}
        </header>
        <Suspense fallback={<AdminSkeleton />}>
          <AdminGate>{children}</AdminGate>
        </Suspense>
      </div>
    </PageTransition>
  );
}

// Every admin page checks the role itself (never rely on the hidden menu).
async function AdminGate({ children }: { children: React.ReactNode }) {
  await requireRole(ADMIN_ROLES);
  return children;
}

function AdminSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2" aria-hidden="true">
      <div className="skeleton h-48 rounded-3xl" />
      <div className="skeleton h-48 rounded-3xl" />
    </div>
  );
}

/** Placeholder for a section that is not built yet. */
export function ComingSoon({ title, text }: { title: string; text: string }) {
  return (
    <div className="animate-fade-up rounded-3xl border border-dashed border-gold/30 bg-white/70 px-6 py-16 text-center [animation-delay:180ms]">
      <span className="mx-auto flex h-14 w-14 animate-float items-center justify-center rounded-2xl bg-gradient-to-br from-gold-soft to-gold-light/40 text-gold-dark">
        <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M14.5 6.5l3 3M4 20l1-4L15.5 5.5a2.1 2.1 0 0 1 3 3L8 19z" />
        </svg>
      </span>
      <h2 className="mt-5 text-lg font-bold text-ink">{title}</h2>
      <p className="mt-1.5 text-sm text-steel">{text}</p>
    </div>
  );
}
