---
trigger: always_on
---

# Next.js, Tailwind, shadcn/ui & react-icons Rules

## App Router & React
- Prefer **Server Components** by default; add `"use client"` only when client state, event handlers, or browser APIs are required.
- Keep Route Handlers (`route.ts`) and Server Actions thin: validate input, enforce authorization, and delegate business logic to reusable modules/services.
- Use strict TypeScript types; avoid `any` unless explicitly justified.
- **Client-Side Internal Navigation**: Always use Next.js `<Link>` (not plain `<a>` tags or `window.location`) for internal routes—including inside generated UI components (fall back to a non-navigable `<a>` only when `href` is undefined/disabled)—so layouts persist without full browser reloads.

## Styling & UI
- Use **Tailwind CSS v4** with `@tailwindcss/postcss` configured in `postcss.config.mjs`, and verify `npm run build` has **zero** CSS/PostCSS warnings (such as `Unknown at rule: @theme`).
- Always initialize **shadcn/ui** officially via `npx shadcn@latest init` (so `components.json` is present) and add components via `npx shadcn@latest add <component>` rather than hand-writing replacements.
- Do not duplicate existing UI components; extend or compose shadcn/ui components instead.
- Keep layouts responsive and accessible (semantic HTML, ARIA labels, keyboard navigation).
- **Base UI `<SelectValue>`**: Because this project uses `@base-ui/react/select`, `<SelectValue />` renders the raw `value` string unless given children. Always pass the resolved human-readable label (e.g., `<SelectValue>{selectedLabel}</SelectValue>`) so sentinel values (`__ALL__`) or numeric IDs never appear in the UI.
- **Data Table Toolbars**: Every route rendering a data `<Table>` should include a debounced search input (auto-searching after typing stops) and applicable filters using `TableToolbar` (`src/components/shared/table-toolbar.tsx`), with unambiguous `aria-label="Filter by <Label>"` on filter triggers.
- **Noticeable Action Buttons**: Make all action buttons clearly visible and distinguishable—avoid low-contrast `variant="ghost"` with `text-muted-foreground` for primary, destructive, or reset/clear actions. Use `variant="default"`, `variant="outline"`, or `variant="destructive"` (or tinted destructive borders/backgrounds like `border-destructive/40 bg-destructive/10 text-destructive`) with clear contrast and hover states.
- **Data-Fetching & Server Action States**: Any view retrieving data or invoking Server Actions must handle empty, loading, and error states cleanly—render a structured `EmptyState` (icon, clear message, and a noticeable reset/recovery action when applicable) instead of blank containers or plain text, show inline `useTransition()` loading/pending feedback during server transitions or mutations, and remove any legacy duplicate client-side controls once replaced by server-driven equivalents.

## Icons (`react-icons`)
- Use `react-icons` for icons via tree-shakable subpath imports (e.g., `import { LuPlus } from "react-icons/lu"` or `import { HiOutlineHome } from "react-icons/hi2"`).
- Pick one primary icon pack per project and stay consistent across the UI.
