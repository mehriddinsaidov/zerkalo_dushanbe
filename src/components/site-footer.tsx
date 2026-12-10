import Link from "next/link";
import { localizePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/tg";

const LINKS = [
  { path: "/", key: "home" },
  { path: "/mirrors", key: "mirrors" },
  { path: "/works", key: "works" },
] as const;

export function SiteFooter({ locale, nav, tagline }: { locale: Locale; nav: Dictionary["nav"]; tagline: string }) {
  return (
    <footer className="relative mt-auto border-t border-line bg-mist/40">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-light to-transparent"
      />
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="text-sm font-extrabold uppercase tracking-wide text-gold">Zerkalo Dushanbe</p>
          <p className="mt-1 text-xs uppercase tracking-[0.12em] text-steel">{tagline}</p>
        </div>
        <nav aria-label={nav.mainMenu}>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {LINKS.map((link) => (
              <li key={link.path}>
                <Link
                  href={localizePath(locale, link.path)}
                  className="text-steel transition-colors hover:text-gold-dark"
                >
                  {nav[link.key]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <p className="border-t border-line/70 py-4 text-center text-xs text-steel/80">© Zerkalo Dushanbe</p>
    </footer>
  );
}
