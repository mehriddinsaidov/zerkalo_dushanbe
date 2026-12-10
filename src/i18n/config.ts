// Plain module: used by the proxy, Server Components and Client Components.
export const LOCALES = ["tg", "ru", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "tg";
export const LOCALE_COOKIE = "lang";

export const LOCALE_LABELS: Record<Locale, { short: string; name: string }> = {
  tg: { short: "TJ", name: "Тоҷикӣ" },
  ru: { short: "RU", name: "Русский" },
  en: { short: "EN", name: "English" },
};

export function hasLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

/** Picks the first supported language from an Accept-Language header. */
export function localeFromAcceptLanguage(header: string | null): Locale | null {
  if (!header) return null;
  const ranked = header
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.find((p) => p.trim().startsWith("q="));
      return { lang: tag.split("-")[0].toLowerCase(), q: q ? Number(q.trim().slice(2)) : 1 };
    })
    .filter((item) => item.lang && !Number.isNaN(item.q) && item.q > 0)
    .sort((a, b) => b.q - a.q);
  for (const { lang } of ranked) {
    if (lang === "tj") return "tg";
    if (hasLocale(lang)) return lang;
  }
  return null;
}

/** "/ru/works" -> "/works"; "/ru" -> "/". */
export function stripLocale(pathname: string): string {
  const [, first, ...rest] = pathname.split("/");
  if (first && hasLocale(first)) return "/" + rest.join("/");
  return pathname;
}

export function localizePath(locale: Locale, path: string): string {
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}
