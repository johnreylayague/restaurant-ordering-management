# Product & Feature Map

Concise map of actual portals, routes, feature modules, and shared utilities. Kept in sync with `src/features/` by `tests/unit/architecture-guardrails.test.ts`.

## 1. Portals & Routes (`src/app/`)

| Portal | Routes |
|---|---|
| **Auth** (`(auth)`) | `/sign-in`, `/sign-up`, `/admin/sign-in`, `/staff/sign-in` |
| **Customer** (`(customer)`) | `/`, `/menu`, `/customer/orders`, `/customer/orders/[id]`, `/customer/profile`, `/[...slug]` |
| **Staff** (`/staff`) | `/staff`, `/staff/orders`, `/staff/pos`, `/staff/kds`, `/staff/menu`, `/staff/inventory`, `/staff/tables`, `/staff/delivery`, `/staff/customers`, `/staff/reports`, `/staff/settings` |
| **Admin** (`/admin`) | `/admin`, `/admin/rbac`, `/admin/staff`, `/admin/pages`, `/admin/pages/new`, `/admin/pages/[id]`, `/admin/seo` |
| **System & API** | `/403`, `/choose-portal`, `/no-pages`, `/api/auth/[...all]`, `/api/health` |

## 2. Feature Modules (`src/features/`)

| Module | Subfolders | Responsibility |
|---|---|---|
| `authentication` | `actions`, `components`, `constants`, `schemas`, `services`, `utils` | Sign-in/sign-up, session & RBAC access guards, permissions, audit logging |
| `cart` | `actions`, `schemas`, `services` | Persistent customer cart storage with server-side price hydration |
| `cms` | `actions`, `components`, `schemas`, `services` | Dynamic CMS pages and content management |
| `customers` | `actions`, `components`, `services` | Customer profiles and saved delivery addresses |
| `inventory` | `actions`, `components`, `services` | Ingredients, recipes, stock reservations, movements, low-stock alerts |
| `menu` | `actions`, `components`, `schemas`, `services` | Categories, products, variants, add-on groups & add-ons |
| `navigation` | `components`, `services`, `utils` | Portal navigation and dynamic page-based menu trees |
| `orders` | `actions`, `components`, `schemas`, `services` | Centralized order engine, order lifecycle state machine, POS & KDS |
| `payments` | `actions`, `providers`, `services` | Payment provider abstraction, sandbox online payments, cash & refunds |
| `rbac` | `actions`, `components`, `constants`, `schemas`, `services`, `utils` | Roles, groups, permissions, dynamic pages, page hierarchy |
| `reports` | `services` | Sales, product, payment, and inventory analytics |
| `seo` | `actions`, `components`, `constants`, `schemas`, `services` | Metadata, sitemap, and SEO settings |
| `settings` | `actions`, `components`, `services` | Restaurant configuration and operating settings |
| `tables` | `actions`, `components`, `services` | Dining tables and dining session lifecycle |

## 3. Shared Core (`src/lib/`)

- `prisma.ts` — Singleton Prisma 7 client (`server-only`)
- `auth.ts` / `auth-client.ts` — Better Auth server & client instances
- `env.ts` — Zod-validated environment variables
- `logger.ts` — Pino structured logger
- `currency.ts` — Philippine Peso (`PHP`, `₱`) formatting
- `pagination.ts` — Shared pagination helpers
- `utils.ts` — `cn()` and pure utilities
- `constants/routes.ts` — Shared route constants

## 4. Verification Commands

- `npm run check` — Runs `db:validate`, `db:generate:if-changed`, `typecheck`, `lint`, and `test`
- `npm run build` — Production Next.js build
- `npm run test:e2e` — Playwright end-to-end tests
