import { Cabinet, ComingSoon } from "@/components/cabinet";

export default function MasterPage() {
  return (
    <Cabinet title="Кабинети усто" allow={["master"]}>
      {(user) => (
        <>
          <h1 className="text-2xl font-bold">Салом, {user.name}!</h1>
          <ComingSoon
            items={[
              "Заказҳои имрӯза",
              "Размер ва сурат",
              "Сарфи мавод ва пули гирифташуда",
              "Ҳаққи ман",
            ]}
          />
        </>
      )}
    </Cabinet>
  );
}
