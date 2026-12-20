---
trigger: model_decision
description: Engineering quality rules for WCAG 2.2 AA accessibility, Core Web Vitals, env/input validation, resilience, SEO, clean cutovers, constants, UTF-8 text, and code reuse. Use when writing or reviewing application code or UI.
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
- Do not add `.default(...)` or hardcoded fallback values in `src/lib/env.ts` (for example, URLs, secrets, database URLs, or folder names). Require environment variables to be explicitly set in `.env` and fail validation when missing.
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

## 7. No Magic Strings (Constants Extraction)
- Never repeat hardcoded string literals (route paths, permission codes, query keys, status values, cookie names, etc.) across multiple locations.
- **Rule of Two:** If a string literal is used more than once—or if you are about to reuse an existing single-use literal—proactively extract it into a dedicated constants module and update all existing usages to reference that constant.
- **Placement by Scope:**
  - App-wide / cross-feature constants (e.g., route paths) → `src/lib/constants/<topic>.ts` (e.g., `src/lib/constants/routes.ts`).
  - Feature-specific constants → `src/features/<domain>/constants.ts`.
- Use `as const` objects (e.g., `ROUTES.ADMIN.SIGN_IN`) so values remain strictly typed.

## 8. Clean UTF-8 & Readable UI Text (No Garbled Mojibake)
- Never commit broken UTF-8 / mojibake sequences (such as `â€¢`, `â€”`, `â€“`, `â‚±`, `Â©`, `Â·`) in source files, placeholders, labels, or messages.
- Use plain, readable text for form placeholders (for example, `placeholder="Enter your password"` instead of repeated bullet symbols).
- Always save files in clean UTF-8 without encoding corruption, and verify diffs for garbled characters before committing.

## 9. Reuse Existing Implementations (No Duplicate Logic)
- Before writing a new helper function, utility, or UI logic for a scenario, search the codebase first to see if an equivalent implementation already exists.
- If an existing implementation solves the same scenario, call and reuse it directly instead of writing a duplicate.
- If two or more components or modules need the same logic, extract it into a shared utility module and update all callers to use it.
