import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Ворид шудан · Zerkalo Dushanbe" };

export default function LoginPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-5 py-12">
      <Link href="/" className="text-sm text-gray-500">
        ← Zerkalo Dushanbe
      </Link>
      <h1 className="mt-4 text-2xl font-bold">Ворид шудан</h1>
      <p className="mt-1 text-sm text-gray-600">Барои админ, усто ва мизоҷ</p>
      <LoginForm />
    </main>
  );
}
