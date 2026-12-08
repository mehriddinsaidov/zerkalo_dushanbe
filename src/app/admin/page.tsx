import { Cabinet, ComingSoon } from "@/components/cabinet";

export default function AdminPage() {
  return (
    <Cabinet title="Кабинети админ" allow={["owner", "admin"]}>
      {(user) => (
        <>
          <h1 className="text-2xl font-bold">Салом, {user.name}!</h1>
          <ComingSoon
            items={[
              "Заказҳо ва Kanban аз рӯи статус",
              "Мизоҷон",
              "Вобаста кардани усто",
              "Анбор ва ҳисобот",
            ]}
          />
        </>
      )}
    </Cabinet>
  );
}
