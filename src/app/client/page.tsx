import { Cabinet, ComingSoon } from "@/components/cabinet";

export default function ClientPage() {
  return (
    <Cabinet title="Кабинети мизоҷ" allow={["client"]}>
      {(user) => (
        <>
          <h1 className="text-2xl font-bold">Салом, {user.name}!</h1>
          <ComingSoon items={["Фармоиши нав", "Статуси заказҳо", "Таърихи заказҳо"]} />
        </>
      )}
    </Cabinet>
  );
}
