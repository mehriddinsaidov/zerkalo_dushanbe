import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { sql } from "drizzle-orm";
import { getDb } from "@/db";

const modules = [
  { week: "Ҳафтаи 1", title: "Кабинети админ (CRM)", text: "Заказҳо, мизоҷон, статусҳо, вобаста кардани усто" },
  { week: "Ҳафтаи 2", title: "Кабинети усто ва анбор", text: "Размер, сарфи мавод, пули гирифташуда, бақия" },
  { week: "Ҳафтаи 3", title: "Ҳисобот ва кабинети мизоҷ", text: "Фоида, ҳаққи усто, фармоиши онлайн" },
  { week: "Ҳафтаи 4", title: "Санҷиш ва оғоз", text: "Маълумот аз Excel, таълим, оғози кор" },
];

async function DatabaseStatus() {
  await connection();
  const counts = await getCounts();
  if (!counts) {
    return (
      <p className="text-sm text-red-700">
        База пайваст нест. DATABASE_URL-ро санҷед (тафсилот дар логи сервер).
      </p>
    );
  }
  return (
    <p className="text-sm text-emerald-700">
      База пайваст аст: {counts.orders} заказ, {counts.clients} мизоҷ, {counts.products} мавод.
    </p>
  );
}

async function getCounts() {
  try {
    const rows = await getDb().execute<{ orders: string; products: string; clients: string }>(
      sql`select (select count(*) from orders) as orders,
                 (select count(*) from products) as products,
                 (select count(*) from clients) as clients`,
    );
    return rows.rows[0];
  } catch (error) {
    console.error("Database check failed", error);
    return null;
  }
}

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-12">
      <h1 className="text-3xl font-bold">Zerkalo Dushanbe</h1>
      <p className="mt-2 text-gray-600">Системаи заказ, анбор ва ҳисоботи насби оина</p>
      <Link
        href="/login"
        className="mt-6 inline-block rounded-md bg-teal-700 px-5 py-3 font-semibold text-white"
      >
        Ворид шудан
      </Link>

      <div className="mt-6 rounded-lg border border-gray-200 p-4">
        <Suspense fallback={<p className="text-sm text-gray-500">Санҷиши база…</p>}>
          <DatabaseStatus />
        </Suspense>
      </div>

      <h2 className="mt-10 text-xl font-semibold">Нақшаи кор</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {modules.map((m) => (
          <li key={m.week} className="rounded-lg border border-gray-200 p-4">
            <div className="text-xs font-medium uppercase text-gray-500">{m.week}</div>
            <div className="mt-1 font-semibold">{m.title}</div>
            <div className="mt-1 text-sm text-gray-600">{m.text}</div>
          </li>
        ))}
      </ul>
    </main>
  );
}
