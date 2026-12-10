import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { hasLocale, LOCALES, localizePath, type Locale } from "./config";
import type { Dictionary } from "./dictionaries/tg";

const dictionaries: Record<Locale, () => Promise<Dictionary>> = {
  tg: () => import("./dictionaries/tg").then((m) => m.default),
  ru: () => import("./dictionaries/ru").then((m) => m.default),
  en: () => import("./dictionaries/en").then((m) => m.default),
};

/** The current page's language, from the `[lang]` URL segment. Unknown values are a 404. */
export async function getLocale(): Promise<Locale> {
  const value = await lang();
  if (!hasLocale(value)) notFound();
  return value;
}

export async function getDictionary(): Promise<Dictionary> {
  return dictionaries[await getLocale()]();
}

/** hreflang links for a path without the language prefix, e.g. "/works". */
export async function alternates(path: string) {
  const locale = await getLocale();
  return {
    canonical: localizePath(locale, path),
    languages: Object.fromEntries(LOCALES.map((l) => [l, localizePath(l, path)])),
  };
}
