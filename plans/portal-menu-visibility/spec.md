# Plan: Reserved URLs and Consistent Menu Filter

## Problem
- Customer menu uses `showInNav` + `resolvePortalScope` (which ignores `portal.customer.access`); staff/admin layouts use URL prefix and ignore `showInNav`.
- CMS editors could create pages at `/admin/...` or `/staff/...`.

## Already in place (no change needed)
- `portal.customer.access`, `portal.admin.access`, `portal.staff.access` permissions.
- Pages carry nav permissions; each portal loads pages via `getUserAccessiblePages(userId, portalPermission)`.
- Users only see pages matching their role permissions.

## Security assumptions
- Menu visibility never grants access; route and permission checks stay authoritative.
- CMS editor cannot shadow or spoof `/admin` or `/staff`.

## Decisions (confirmed by user)
- CMS pages stay at root URLs (/about); the reserved list protects system routes.
- Public pages show in the customer header only. The customer header lists public pages and no private pages.
- Private pages (admin, staff, customer-private) appear in a menu only when the user's role/group permission matches the page's permission and the page lists that portal's permission.
- The Pages form blocks /admin/... and /staff/... URLs for UI-created pages; seeds are exempt.

## Already in place
- RESERVED_CMS_SLUGS in cms-page.schema.ts blocks first segment admin, api, auth, menu, orders, profile, sign-in, sign-up, staff, 403.
- The CMS catch-all route returns notFound() for unknown slugs.

## Steps
1. Customer header: build from public pages only (isPublic + showInNav, no portal permission check, since CMS-created pages have no nav permissions); remove the private-page branch and resolvePortalScope from customer-nav.service.ts.
2. Staff/admin menus: use showInNav plus portal permission match; remove startsWith URL checks.
3. evaluator.ts filterAccessiblePages: always run the portal check (remove the hasNavPermissions guard) so pages without the portal permission are hidden.
4. Pages form (rbac): reuse the reserved-first-segment rule for UI-created pages; consider adding login to the reserved list if it is a real route.
5. User menu: replace hardcoded profile/orders links in user-menu.tsx with private customer pages loaded via getUserAccessiblePages(userId, portal.customer.access); update mobile-nav.tsx to match.
6. Data: seed already assigns portal permissions via navScope (customer pages get portal.customer.access); audit only UI-created private pages for missing portal permissions and existing CMS pages for reserved slugs; fix via seed or migration. Pages form reserved rule must not block seeded /staff/sign-in and /admin/sign-in (seeds exempt).
7. Tests: Vitest (filterAccessiblePages gap, reserved rule on Pages form, customer nav public-only); Playwright (/admin/hello and /staff/premetive rejected; menus show only matching pages).
8. Gates and docs: npx tsc --noEmit, npm run lint, npm run build, npx prisma validate; update docs/DECISIONS.md; results in plans/portal-menu-visibility/test-results.md; stop for approval.

## Open check
- Where logged-in customers reach private customer pages (orders, profile) if the header shows public pages only; confirm those links exist elsewhere (user menu).


