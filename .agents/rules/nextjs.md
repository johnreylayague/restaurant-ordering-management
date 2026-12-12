---
trigger: always_on
---

# Next.js, Tailwind, shadcn/ui & react-icons Rules

## App Router & React
- Prefer **Server Components** by default; add `"use client"` only when client state, event handlers, or browser APIs are required.
- Keep Route Handlers (`route.ts`) and Server Actions thin: validate input, enforce authorization, and delegate business logic to reusable modules/services.
- Use strict TypeScript types; avoid `any` unless explicitly justified.

## Styling & UI
- Use **Tailwind CSS** utility classes and **shadcn/ui** primitives (`src/components/ui/`) for all standard controls (buttons, dialogs, forms, tables, toasts).
- Do not duplicate existing UI components; extend or compose shadcn/ui components instead.
- Keep layouts responsive and accessible (semantic HTML, ARIA labels, keyboard navigation).

## Icons (`react-icons`)
- Use `react-icons` for icons via tree-shakable subpath imports (e.g., `import { LuPlus } from "react-icons/lu"` or `import { HiOutlineHome } from "react-icons/hi2"`).
- Pick one primary icon pack per project and stay consistent across the UI.
