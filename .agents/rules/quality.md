---
trigger: always_on
---

# Engineering Quality Rules (WCAG 2.2 AA, Performance, Resilience & SEO)

## 1. Accessibility (WCAG 2.2 AA)
- Use semantic HTML (`<main>`, `<nav>`, `<button>`, `<label>`, proper heading hierarchy `h1` → `h2` → `h3`).
- Ensure full keyboard navigation, visible focus states, sufficient color contrast, and accurate ARIA labels on icon-only buttons (`react-icons`).
- Verify key user flows for accessibility regressions in Playwright (e.g., resilient role-based locators and `@axe-core/playwright` where configured).

## 2. Core Web Vitals & Next.js Performance
- Use `next/image` for images and `next/font` for fonts to prevent layout shift (CLS).
- Add `import "server-only"` to database/server-only modules (`src/lib/prisma.ts`, services) so server code can never leak into client bundles.
- Define explicit caching and revalidation (`revalidatePath` / `revalidateTag`) after mutations; avoid N+1 Prisma queries.

## 3. Strict Environment & Input Validation
- Validate environment variables at startup/build time using Zod (or `@t3-oss/env-nextjs`) so missing config fails fast.
- Validate all Server Action and Route Handler inputs with Zod before business logic or Prisma calls.

## 4. Resilience & Observability
- Provide route-level `loading.tsx` skeletons and localized `error.tsx` boundaries so a single failing section does not crash the whole page.
- Use structured JSON logging (e.g., Pino) for server errors and key events instead of raw `console.log`, without logging secrets or PII.

## 5. SEO & Metadata (Public Pages)
- Define page titles and descriptions with the Next.js `Metadata` API (`metadata` / `generateMetadata`).
- Maintain clean URLs, Open Graph tags, and `robots.ts` / `sitemap.ts` for public-facing routes.

## 6. Clean Cutovers (No Legacy or Backward-Compatibility Code)
- Prefer clean, complete cutovers when refactoring, renaming, or adopting new conventions (e.g., permission codes, schemas, APIs, UI patterns).
- Do **not** keep legacy code, deprecated aliases, dual-format shims, or backward-compatibility layers unless explicitly requested by the user.
- Update all callers, seeds, migrations, and tests in the same change so only the canonical implementation remains.
