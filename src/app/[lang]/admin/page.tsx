import { redirect } from "next/navigation";
import { localizePath } from "@/i18n/config";
import { getLocale } from "@/i18n/dictionaries";

// /{lang}/admin opens the orders section.
export default async function AdminHome() {
  redirect(localizePath(await getLocale(), "/admin/orders"));
}
