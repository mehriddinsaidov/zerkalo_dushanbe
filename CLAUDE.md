@AGENTS.md

# Zerkalo Dushanbe

Order, stock and reporting system for a mirror installation business in Tajikistan.
One Next.js site with four roles; each role sees only its own cabinet.
Full plan: https://claude.ai/artifact/TnNQRTuPu8ptSqBnvmSqqj

## Stack
- Next.js 16 (App Router, TypeScript, Cache Components on), Tailwind CSS 4, mobile-first.
- Postgres on Neon: project `flat-hall-29448710`, org `org-hidden-glitter-75617023`, region aws-eu-central-1.
- Drizzle ORM with `@neondatabase/serverless` (HTTP driver). Schema: `src/db/schema.ts`; use `getDb()` from `@/db`. `getDb` retries a request up to 2 times only when it never reached the database (DNS, refused, connect timeout), so a cold start does not break a page and a write never runs twice.
- `db/schema.sql` is the source of truth for the database. Change the database with SQL, then update `src/db/schema.ts` to match. Keep each change as a file in `db/migrations/` too; test it on a Neon branch first.
- DB queries are dynamic: wrap components that query in `<Suspense>` and call `await connection()` first.

## Rules
- Money is always an integer in **diram** (1 somoni = 100 diram). Never use floats for money.
- Stock balance is computed from `stock_movements` (`in - consume - waste`), view `stock_balance`. Never store a balance.
- Every stock movement stores `unit_cost`, so old orders keep their profit when prices change.
- Commission (how a worker is paid): `fixed` is diram per order, stored on the user; `percent` (basis points, 3000 = 30%) and `per_m2` (diram per m2) use the rates the admin sets in Settings (`settings` keys `commission_percent`, `commission_per_m2`; `src/lib/pay-rates.ts`), so the user's `commission_value` is NULL for them (older users may have their own value, which wins). `assignMaster` copies the resulting type and value onto the order (`master_commission_*`), so later rate changes do not change old orders.
- Order money formula lives in two places that must stay identical: view `order_finance` and `src/lib/finance.ts`. Change both and run `npm test`.
- Cancelling an order requires `cancel_reason`.
- Never commit `.env.local` or print connection strings.
- The GitHub repo is public: never commit secrets, real passwords or real users' phone numbers, including in docs, tests and seed scripts.

## Auth
- Login with phone + password through the `login` Server Action in `src/app/actions/auth.ts`.
- Registration (`/{lang}/register`, `register` action). Fields: name, phone, new password, confirmation. It always creates a `client` user, links the oldest `clients` card with that phone that has no user yet, or creates one, then signs in. Staff accounts are made only with `npm run create-user`.
- Form checks live in `src/lib/auth-form.ts` (tested). Actions return error codes (`AuthError`); the form shows `dict.auth.errors[code]` in the page language. Phones are stored as `+992XXXXXXXXX` (`src/lib/phone.ts`).
- Passwords: scrypt from `node:crypto` (`src/lib/password.ts`). Session: signed JWT in an httpOnly cookie (`src/lib/session.ts`, needs `SESSION_SECRET`).
- `src/lib/auth.ts` is the Data Access Layer: `getCurrentUser()` re-reads the user from the DB on every request (so `active = false` locks a user out at once), `requireRole([...])` redirects to `/login` or to the user's own cabinet.
- Every page and Server Action that touches data must call `requireRole` itself, behind `<Suspense>` because it reads the session cookie. Never rely on hidden UI.
- Routes the logic expects: `/login`; owner and admin → `/admin`, master → `/master`, client → `/account` (`homeForRole`). Login and register send the page language (hidden `lang` field), so a client lands on `/{lang}/account` and owner/admin on `/{lang}/admin` (`homeForRoleIn`); logout goes to `/{lang}`.
- Create users with `npm run create-user` (see the header of `scripts/create-user.ts`).

## UI: full redesign in progress
- On 2026-12-08 every page and UI component was deleted for a new design. Pages are being rebuilt one at a time; the master cabinet (`/master`) returns 404 until it is built.
- The root layout is `src/app/[lang]/layout.tsx` (html, body, font only; there is no `src/app/layout.tsx`). Public and client pages are in the route group `src/app/[lang]/(site)/` (URLs have no `(site)`): `/{lang}` (home), `/{lang}/mirrors`, `/{lang}/works`, login, register, account. `(site)/layout.tsx` renders `SiteHeader` (`src/components/site-header.tsx`: logo, menu, language switcher, login button → `/login`). The home page sections are added one by one as the owner describes them.
- Unmatched URLs show `src/app/global-not-found.tsx` (`experimental.globalNotFound`). Cabinets get their own layout next to `(site)`, like `src/app/[lang]/admin/layout.tsx`.
- Colors are Tailwind theme tokens in `globals.css`: `gold` (brand, from the logo), `gold-dark`, `gold-soft`, `ink`, `ink-soft`, `steel`, `mist`, `line`. Logo files: `public/logo.jpg` (full), `public/logo-mark.jpg` (mirror only). Use them instead of raw hex values.
- Build the new pages on the logic in this file; do not rewrite it.
- Font: Manrope via `next/font` (with `cyrillic-ext` for Tajik letters), set in the `[lang]` layout. The layout also renders `SiteFooter`.
- Animations are CSS only, defined in `globals.css`: `animate-fade-up` (entrance; stagger with `[animation-delay:…]`), `animate-float`, `animate-blob`, `animate-marquee`, `animate-pop-in`, `animate-slide-down`, plus classes `.reveal` (on scroll, `--i` staggers), `.draw-line`, `.btn-shine`, `.mirror-shine`, `.tilt`, `.glow-border`, `.skeleton`, `.dot-grid`. `prefers-reduced-motion` turns them off; keep it that way for new animations.
- Our work (`/{lang}/works`) shows posts from the shop's Instagram with Instagram's own embed (`InstagramGrid`, iframes sized by Instagram's `MEASURE` postMessage). Our mirrors (`/{lang}/mirrors`) is still a title only: the owner will describe its content. The list of posts is in `src/lib/instagram.ts`; edit it by hand to change them. Never copy Instagram image URLs: they are signed and expire.
- Header: a full-width bar at the top of the page that turns into a floating pill once the page is scrolled (`useScrolled` in `site-header.tsx`, CSS transitions). The `<header>` keeps a fixed `h-16`, so the page never jumps.
- Page transitions: wrap each page's content in `PageTransition` (`src/components/page-transition.tsx`, React `<ViewTransition>`), never a layout. `AuthCard` and `AccountShell` already include it. The header has `viewTransitionName: "site-header"` so it stays still.
- Client accounts exist (self-registration). My account (`/{lang}/account`, any signed-in role): a client sees an order form (address + description → order with status `new`, source `website`) and their own orders (`src/lib/account-data.ts`; never master, commission or costs). Staff see a link to their cabinet. Settings (`/{lang}/account/settings`): change name and password. Actions: `src/app/actions/account.ts`; checks: `src/lib/account-form.ts`.
- Header: `AccountSlot` / `MobileAccountSlot` (`src/components/account-slot.tsx`) read the session inside `<Suspense>` and show the login button or the user menu: My account, Settings, Log out; owner and admin get only Admin panel and Log out (`menuLinks`). My account and Settings allow only `ACCOUNT_ROLES` (master, client), so owner and admin are sent to `/admin`; they change their name and password in the admin Settings. `getCurrentUser` is wrapped in React `cache`, so the header and the page share one DB read.
- The home page "Order" button links to `/{lang}/account`; signed-out visitors are sent to login by `requireRole`.

## Languages (tg, ru, en)
- Every public page exists in Tajik, Russian and English: `/tg/...`, `/ru/...`, `/en/...`. Tajik is the default.
- `src/proxy.ts` redirects a path without a language (e.g. `/works`) using the `lang` cookie (set by the switcher), then `Accept-Language`, then Tajik. `/login` (used by `requireRole` and `logout`) becomes `/{lang}/login`. `/admin` becomes `/{lang}/admin`. It skips `/master`, `/client`, `/api` and files: those cabinets are not translated yet.
- Texts live in `src/i18n/dictionaries/{tg,ru,en}.ts`; `tg.ts` defines the `Dictionary` type, so a missing key in `ru` or `en` fails `tsc`. Add every new text in all three files.
- In Server Components call `getDictionary()` / `getLocale()` from `src/i18n/dictionaries.ts` (they read the `[lang]` root param; an unknown language is a 404). Client Components get texts as props. Build links with `localizePath(locale, path)` from `src/i18n/config.ts`.
- Each page sets `alternates: await alternates("/path")` in `generateMetadata` for hreflang links.

## Admin cabinet (`/{lang}/admin`, owner and admin)
- Layout `src/app/[lang]/admin/layout.tsx`: left sidebar (`src/components/admin/admin-sidebar.tsx`; always open on large screens, a drawer from the left on phones) with the sections Workers, Clients, Orders, Settings, plus language switcher, link to the site and the signed-in user (`admin-user.tsx`). `/{lang}/admin` redirects to Orders.
- Each section page uses `AdminPage` (`src/components/admin/admin-page.tsx`), which calls `requireRole(ADMIN_ROLES)` inside `<Suspense>`. Sub-pages pass `back` (an icon-only back link left of the title). Workers, Clients and Orders show `ComingSoon` until the owner describes them; Settings reuses the name and password forms.
- Texts: `dict.admin` in the three dictionaries. Add a section to `ADMIN_SECTIONS` (sidebar), `admin.nav` and `admin.intro`.
- Workers (`/{lang}/admin/workers`): list of owner, admin and master users (`getWorkers` in `src/app/admin/data.ts`). `/{lang}/admin/workers/new`: form (`src/components/admin/worker-form.tsx`, action `createWorker` in `src/app/actions/workers.ts`, checks in `src/lib/worker-form.ts`, tested) with first name, last name, phone, e-mail (optional), status, role (admin, master, client; never owner), pay type (fixed, percent, per m2; not for a client) and a first password the admin hands over. A client made here also gets a client card, like self-registration. Errors are codes shown from `dict.admin.workerErrors`.
- Each worker card in the list is a link to `/{lang}/admin/workers/{id}`: the worker's details (name, phone, e-mail, role, status, pay and where its rate comes from, date added; `WorkerProfile` in `src/components/admin/worker-profile.tsx`). Its Edit button (not for the owner) turns the same cards into form fields on that page, with Cancel and Save; there is no separate edit page. Save calls `updateWorker`, which calls `refresh()`, so the page shows the saved values. Pay text is built by `payText` in `src/lib/worker-pay.ts`.
- Editing: an empty password keeps the current one; deactivating locks the user out at once (`getCurrentUser` checks `active`). The owner cannot be edited, and an admin cannot change their own role or status (`self_locked`). A user changed to client gets or keeps a client card with the same name and phone.
- Settings also holds the pay rates form (`PayRatesForm`, action `updatePayRates`).

## Order logic for the admin cabinet
- Reads in `src/app/admin/data.ts`; Server Actions in `src/app/admin/actions.ts`: `createOrder`, `assignMaster`, `confirmOrder`, `cancelOrder`. They return `{ error }` or `{ ok }` for `useActionState`.
- Each action calls `requireRole` and checks the allowed status in its SQL `WHERE`, so a stale form cannot change an order twice.
- Status rules and labels: `src/lib/orders.ts`. Somoni ↔ diram: `src/lib/money.ts` (`parseSomoni`, `formatSomoni`, `somoniInputValue`); never divide money by 100 in code.
- Server Components cannot import non-component values (strings, objects) from a `"use client"` file; keep shared constants in plain modules.
- Install times are entered and shown in Dushanbe time (UTC+5).
- Admin sees and sets how workers are paid (the owner decided this on 2026-12-09). Master payouts and profit reports are not built yet.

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
- `npm run create-user -- --name "..." --phone "..." --role owner|admin|master|client [--commission percent:30|per_m2:15]`
