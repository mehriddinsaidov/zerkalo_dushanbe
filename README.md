# Zerkalo Dushanbe

Системаи заказ, анбор ва ҳисоботи бизнеси насби оина: як сайт бо кабинетҳои админ, усто ва мизоҷ.

Нақшаи пурра: [Roadmap](https://claude.ai/artifact/TnNQRTuPu8ptSqBnvmSqqj)

## Сар кардан

1. Пакетҳоро насб кунед:
   ```bash
   npm install
   ```
2. `.env.example`-ро ба `.env.local` нусха кунед ва connection string-ро аз Neon гузоред:
   https://console.neon.tech/app/projects/flat-hall-29448710 → **Connect**
3. Сайтро оғоз кунед:
   ```bash
   npm run dev
   ```
   Дар http://localhost:3000 бояд «База пайваст аст» нависад.

`.env.local` ба GitHub намеравад (дар `.gitignore` аст). Онро ба касе нафиристед.

## База

- Neon, минтақаи Frankfurt. Ҷадвалҳо аллакай сохта шудаанд: `db/schema.sql`.
- Пул ҳамеша дар **дирам** (адади бутун) нигоҳ дошта мешавад.
- Бақияи анбор: view `stock_balance`. Фоидаи ҳар заказ: view `order_finance`.

## Фармонҳо

| Фармон | Чӣ мекунад |
|---|---|
| `npm run dev` | Сервери маҳаллӣ |
| `npm test` | Санҷиши формулаи пул |
| `npm run build` | Сохтани версияи production |
| `npm run db:studio` | Дидани база дар браузер |
