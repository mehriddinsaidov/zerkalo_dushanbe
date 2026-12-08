@AGENTS.md

# Zerkalo Dushanbe

Order, stock and reporting system for a mirror installation business in Tajikistan.
One Next.js site with four roles; each role sees only its own cabinet.
Full plan: https://claude.ai/artifact/TnNQRTuPu8ptSqBnvmSqqj

## Stack
- Next.js 16 (App Router, TypeScript, Cache Components on), Tailwind CSS 4, mobile-first.
- Postgres on Neon: project `flat-hall-29448710`, org `org-hidden-glitter-75617023`, region aws-eu-central-1.
- Drizzle ORM with `@neondatabase/serverless` (HTTP driver). Schema: `src/db/schema.ts`; use `getDb()` from `@/db`.
- `db/schema.sql` is the source of truth for the database. Change the database with SQL, then update `src/db/schema.ts` to match.
- DB queries are dynamic: wrap components that query in `<Suspense>` and call `await connection()` first.

## Rules
- Money is always an integer in **diram** (1 somoni = 100 diram). Never use floats for money.
- Stock balance is computed from `stock_movements` (`in - consume - waste`), view `stock_balance`. Never store a balance.
- Every stock movement stores `unit_cost`, so old orders keep their profit when prices change.
- Commission: `percent` uses basis points (3000 = 30%); `per_m2` is diram per m2. Copy it onto the order (`master_commission_*`) when a master is assigned.
- Order money formula lives in two places that must stay identical: view `order_finance` and `src/lib/finance.ts`. Change both and run `npm test`.
- Cancelling an order requires `cancel_reason`.
- Never commit `.env.local` or print connection strings.

## Roles
owner (everything, prices and commission), admin (orders, clients, stock, reports),
master (only own orders and own money), client (only own orders, no buy prices or profit).

## Order statuses
new → measuring → confirmed → production → installation → completed; any stage → cancelled (with reason).

| Status | Changed by | Data entered |
|---|---|---|
| new | admin or website | client, address, source, description |
| measuring | admin assigns master | master: sizes and photos |
| confirmed | admin | final price, install date, prepayment |
| production | master | mirror and materials used (stock decreases) |
| installation | master | money received, travel costs, photo after |
| completed | system | costs, net profit and master share calculated |

## Commands
- `npm run dev` – local server (needs `.env.local` with `DATABASE_URL`)
- `npm test` – money formula tests
- `npm run db:studio` – browse the database
