---
trigger: always_on
---

# Next.js, Tailwind, shadcn/ui & react-icons Rules

## App Router & React
- Prefer **Server Components** by default; add `"use client"` only when client state, event handlers, or browser APIs are required.
- Keep Route Handlers (`route.ts`) and Server Actions thin: validate input, enforce authorization, and delegate business logic to reusable modules/services.
- Use strict TypeScript types; avoid `any` unless explicitly justified.

## Styling & UI
- Use **Tailwind CSS v4** with `@tailwindcss/postcss` configured in `postcss.config.mjs`, and verify `npm run build` has **zero** CSS/PostCSS warnings (such as `Unknown at rule: @theme`).
- Always initialize **shadcn/ui** officially via `npx shadcn@latest init` (so `components.json` is present) and add components via `npx shadcn@latest add <component>` rather than hand-writing replacements.
- Do not duplicate existing UI components; extend or compose shadcn/ui components instead.
- Keep layouts responsive and accessible (semantic HTML, ARIA labels, keyboard navigation).

## Icons (`react-icons`)
- Use `react-icons` for icons via tree-shakable subpath imports (e.g., `import { LuPlus } from "react-icons/lu"` or `import { HiOutlineHome } from "react-icons/hi2"`).
- Pick one primary icon pack per project and stay consistent across the UI.
