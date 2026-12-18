---
trigger: glob
globs: "src/**"
description: Next.js App Router, Server Components, Server Actions, Route Handlers, and React coding rules.
---

# Next.js App Router & React Rules

## App Router & React
- Prefer **Server Components** by default; add `"use client"` only when client state, event handlers, or browser APIs are required.
- Keep Route Handlers (`route.ts`) and Server Actions thin: validate input, enforce authorization, and delegate business logic to reusable modules/services.
- **No Direct Prisma Queries in Pages or Layouts:** Keep `src/app/**/page.tsx` and `layout.tsx` clean and focused on auth checks, reading route/search params, calling feature service functions, and rendering UI. Never import `prisma` directly in `src/app/**/page.tsx` or `layout.tsx`; put all database queries inside `src/features/<domain>/services/` modules marked with `import "server-only"`.
- Use strict TypeScript types; avoid `any` unless explicitly justified.
- **No Experimental Next.js Features:** Never implement or enable experimental Next.js features or flags (e.g., `experimental.authInterrupts`, `forbidden()`); always use stable Next.js APIs.
- **Label-Only Code Comments:** Only use short comments to label sections or blocks of code (for example, `// Header`, `// Form fields`, `// Action buttons`). Do not write explanatory comments that describe what a function does or why it is written a certain way—let clear, descriptive names speak for themselves.
- **Descriptive Naming:** Name variables, functions, files, and types in plain, everyday English after what they represent or return (e.g., `userAccess` / `getCurrentUserAccess` instead of vague terms like `actor` / `getCurrentActor`). Avoid `assert` in function names—use simpler verbs like `require`, `validate`, `check`, or `ensure` instead.
- **Client-Side Internal Navigation**: Always use Next.js `<Link>` (not plain `<a>` tags or `window.location`) for internal routes—including inside generated UI components (fall back to a non-navigable `<a>` only when `href` is undefined/disabled)—so layouts persist without full browser reloads.
- **No Inline Handlers:** Never write inline arrow functions in JSX props (e.g., `onClick={() => setSearchValue("")}`). Declare named handler functions (e.g., `handleClearSearch`) at the top of the component, above the `return`, and pass them by reference (`onClick={handleClearSearch}`).
