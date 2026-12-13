# Architecture — Restaurant Ordering & Management System

> Status: Milestone 0 finalized. Ready for Milestone 1 scaffolding.

## 1. Technical Stack

| Layer | Technology |
|---|---|
| **Framework** | Next.js (App Router, React Server Components, TypeScript strict) |
| **Database** | MySQL 8+ |
| **ORM** | Prisma 7 (`prisma@7`, `@prisma/client@7`, `@prisma/adapter-mariadb`, `prisma.config.ts`) |
| **Authentication** | Better Auth (Prisma adapter, cookie sessions, RBAC) |
| **Styling & UI** | Tailwind CSS v4 (`@tailwindcss/postcss`), `shadcn/ui`, `react-icons` (`react-icons/lu`) |
| **Forms & Validation** | React Hook Form + Zod |
| **Testing** | Vitest (unit/integration) + Playwright (E2E & WCAG checks) |
| **Logging** | Pino (structured JSON logs, no secrets/PII) |

## 2. Folder Organization

```text
src/
  app/
    (customer)/          # Customer storefront layout & routes
    (auth)/              # Sign-in, sign-up, password reset
    admin/               # Restaurant management layout & routes
      pos/               # Dedicated full-screen POS experience
      kds/               # Dedicated full-screen Kitchen Display System
    api/
      auth/[...all]/     # Better Auth route handler
      payments/          # Payment provider webhook / verification endpoints
      health/            # Health check
  components/
    ui/                  # shadcn/ui primitives (installed via CLI)
    shared/              # Reusable composed components (DataTable, EmptyState, StatusBadge, etc.)
  features/
    authentication/      # Auth forms, RBAC guards, permission helpers
    customers/           # Customer profiles, saved addresses
    menu/                # Categories, products, variants, add-on groups & add-ons
    cart/                # Customer cart state & server persistence
    orders/              # Centralized order engine, state machine, pricing calculator
    pos/                 # POS cart, table selector, receipt generation
    kitchen/             # KDS queue queries & preparation actions
    payments/            # Payment abstraction, placeholder online adapter, cash & refunds
    inventory/           # Ingredients, recipes, reservations, movements, low-stock alerts
    tables/              # Dining tables & dining session lifecycle
    delivery/            # Delivery assignment & status tracking
    notifications/       # In-app notifications
    reports/             # Sales, product, payment, and inventory analytics
  lib/
    prisma.ts            # Singleton PrismaClient with PrismaMariaDb ("server-only")
    auth.ts              # Better Auth server instance ("server-only")
    auth-client.ts       # Better Auth client helpers
    env.ts               # Zod-validated environment variables
    logger.ts            # Pino structured logger
    currency.ts          # PHP (₱) formatting helpers
    utils.ts             # cn() and shared pure utilities
  types/                 # Shared TypeScript domain types
prisma/
  schema.prisma          # Prisma 7 schema (no url in datasource block)
  migrations/
  seed.ts
tests/
  unit/
  integration/
  e2e/
docs/
plans/
```

## 3. Data Flow & Boundaries

- **Reads**: Server Components query domain services (`src/features/<domain>/services/`) directly. No unnecessary client-side fetch waterfalls.
- **Mutations**: Server Actions (`src/features/<domain>/actions/`) validate inputs with Zod, verify Better Auth session + RBAC permissions, invoke domain services, and call `revalidatePath` / `revalidateTag`.
- **Route Handlers**: Reserved for Better Auth (`/api/auth/[...all]`), payment webhooks/callbacks, SSE/polling endpoints (e.g., KDS live updates), and health checks.
- **Centralized Order Engine**: Both Customer Checkout and POS invoke `createOrder()` in `src/features/orders/services/order-engine.ts` inside a Prisma `$transaction`.
- **Payment Provider Abstraction**: `src/features/payments/providers/payment-provider.interface.ts` defines `createPaymentIntent`, `verifyPayment`, and `refundPayment`. Milestone 8 ships with `PlaceholderOnlinePaymentProvider` (sandbox) so a real gateway (e.g., PayMongo, Stripe) can be plugged in without touching order or UI logic.

## 4. Security Architecture (OWASP Top 10:2025)

- **Access Control (A01)**: Every Server Action, Route Handler, and `/admin/*` layout verifies session + explicit permission (`requirePermission("orders:manage")`). Kitchen staff are scoped to `kds:view` / `kds:update` and redirected away from general admin routes.
- **Security Headers (A02)**: Configured in `next.config.ts` (CSP, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`).
- **Injection & Validation (A05)**: Parameterized Prisma queries only; strict Zod schemas on all inputs.
- **Auth & Sessions (A07)**: Better Auth with `HttpOnly`, `Secure`, `SameSite=Lax` cookies, strong password hashing, and rate limiting on auth endpoints.
- **Auditability (A09)**: Critical admin actions (role changes, refunds, manual stock adjustments, order cancellations, settings updates) write to `AuditLog`.
