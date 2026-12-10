import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LOCALE, hasLocale, LOCALE_COOKIE, localeFromAcceptLanguage } from "@/i18n/config";

// Sends public pages without a language prefix to /tg, /ru or /en:
// the language the visitor chose before (cookie), else the browser language, else Tajik.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const first = pathname.split("/")[1] ?? "";
  if (hasLocale(first)) return;

  const saved = request.cookies.get(LOCALE_COOKIE)?.value ?? "";
  const locale = hasLocale(saved)
    ? saved
    : (localeFromAcceptLanguage(request.headers.get("accept-language")) ?? DEFAULT_LOCALE);

  const url = request.nextUrl.clone();
  url.pathname = pathname === "/" ? `/${locale}` : `/${locale}${pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip Next.js internals, files with an extension and the cabinets not translated yet.
  // /login, /register and /admin are translated, so they are redirected like other pages.
  matcher: ["/((?!_next|api|master|client|.*\\..*).*)"],
};
