import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = { title: "404 — Zerkalo Dushanbe" };

export default function GlobalNotFound() {
  return (
    <html lang="tg">
      <body className="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
        <p className="text-5xl font-extrabold text-gold">404</p>
        <p className="text-ink">Саҳифа ёфт нашуд · Страница не найдена · Page not found</p>
        <Link href="/" className="mt-2 rounded-full bg-gold px-5 py-2 text-sm font-semibold text-white hover:bg-gold-dark">
          Zerkalo Dushanbe
        </Link>
      </body>
    </html>
  );
}
