import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Zerkalo Dushanbe",
  description: "Системаи заказ, анбор ва ҳисоботи насби оина",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="tg" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
