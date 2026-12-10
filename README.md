# Zerkalo Dushanbe

Системаи заказ, анбор ва ҳисоботи бизнеси насби оина: як сайт бо кабинетҳои админ, усто ва мизоҷ.

Нақшаи пурра: [Roadmap](https://claude.ai/artifact/TnNQRTuPu8ptSqBnvmSqqj)

> **Дизайн аз нав сохта мешавад.** Ҳоло саҳифаҳо нестанд ва ҳамаи суроғаҳо 404 медиҳанд. Мантиқи воридшавӣ, нақшҳо ва заказҳо боқӣ мондааст ва саҳифаҳои нав бар он сохта мешаванд.

## Сар кардан

1. Пакетҳоро насб кунед:
   ```bash
   npm install
   ```
2. `.env.example`-ро ба `.env.local` нусха кунед ва ду қиматро пур кунед:
   - `DATABASE_URL`: connection string аз Neon, https://console.neon.tech/app/projects/flat-hall-29448710 → **Connect**
   - `SESSION_SECRET`: рамзи тасодуфӣ. Онро бо ин фармон созед:
     ```bash
     node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
     ```
3. Корбари аввалро созед (соҳибкор ё админ). Фармон паролро мепурсад:
   ```bash
   npm run create-user -- --name "Номи шумо" --phone "+992 92 123 45 67" --role admin
   ```
4. Сайтро оғоз кунед (сайт бо се забон кушода мешавад: `/tg`, `/ru`, `/en`):
   ```bash
   npm run dev
   ```
   Саҳифаи воридшавӣ (`/login`) бо дизайни нав сохта мешавад.

`.env.local` ба GitHub намеравад (дар `.gitignore` аст). Онро ба касе нафиристед.

## Корбарон

Ҳамон фармон корбари нав месозад ё пароли корбари мавҷударо иваз мекунад:

```bash
# админ
npm run create-user -- --name "Админ" --phone 921112233 --role admin
# усто бо 30% аз фоида
npm run create-user -- --name "Усто Алӣ" --phone 921114455 --role master --commission percent:30
# усто бо 15 сомонӣ барои ҳар м²
npm run create-user -- --name "Усто Ваҳдат" --phone 921116677 --role master --commission per_m2:15
```

Пас аз ворид шудан ҳар кас ба кабинети худ меравад: соҳибкор ва админ ба `/admin`, усто ба `/master` ва мизоҷ ба `/client`. Ин кабинетҳо бо дизайни нав сохта мешаванд; кабинети мизоҷ баъдтар.

## База

- Neon, минтақаи Frankfurt. Ҷадвалҳо аллакай сохта шудаанд: `db/schema.sql`.
- Пул ҳамеша дар **дирам** (адади бутун) нигоҳ дошта мешавад.
- Бақияи анбор: view `stock_balance`. Фоидаи ҳар заказ: view `order_finance`.

## Фармонҳо

| Фармон | Чӣ мекунад |
|---|---|
| `npm run dev` | Сервери маҳаллӣ |
| `npm test` | Санҷиши формулаи пул, телефон ва парол |
| `npm run build` | Сохтани версияи production |
| `npm run create-user` | Сохтани корбар ё иваз кардани парол |
| `npm run db:studio` | Дидани база дар браузер |
