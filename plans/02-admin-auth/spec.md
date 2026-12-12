# Feature Specification: 02-admin-auth (Simple Admin Login — No RBAC)

## Goal
Provide a simple, secure single-admin login/logout flow protecting `/admin/*` pages and admin mutations. No RBAC roles yet.

## Acceptance Criteria
- [ ] `AdminUser` model in `prisma/schema.prisma` with bcrypt-hashed password and UTC timestamps.
- [ ] Seed script (`prisma/seed.ts`) creates a default dev admin (`admin@local.dev` / `admin12345`) idempotently.
- [ ] `/admin/login` page with email + password form and clear error messages.
- [ ] HMAC-SHA256 signed `HttpOnly`, `SameSite=Lax` session cookie (`qr_admin_session`) with expiration and in-memory login rate limiting.
- [ ] `requireAdmin()` server helper redirects unauthenticated requests to `/admin/login` and protects all admin Server Actions.
- [ ] `/admin` dashboard shell with navigation links (Orders, Menu, Tables & QR) and Logout button.
- [ ] Playwright E2E tests cover: unauthenticated redirect, invalid credentials error, valid login, and logout.

## Security Considerations (OWASP Top 10:2025)
- **A01**: Server-side `requireAdmin()` enforced on every `/admin/*` page and admin Server Action.
- **A04**: Passwords hashed with `bcryptjs` (cost 10); session tokens signed with HMAC-SHA256 using `crypto.timingSafeEqual`.
- **A05**: Login payload validated with Zod.
- **A07**: `HttpOnly`, `SameSite=Lax`, `Secure` (in production) cookies; simple rate limiting on failed login attempts.
- **A10**: Generic `"Invalid email or password"` error without leaking whether the email exists.
