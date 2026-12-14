---
trigger: always_on
---

# Next.js, Tailwind, shadcn/ui & react-icons Rules

## App Router & React
- Prefer **Server Components** by default; add `"use client"` only when client state, event handlers, or browser APIs are required.
- Keep Route Handlers (`route.ts`) and Server Actions thin: validate input, enforce authorization, and delegate business logic to reusable modules/services.
- Use strict TypeScript types; avoid `any` unless explicitly justified.
- **No Experimental Next.js Features:** Never implement or enable experimental Next.js features or flags (e.g., `experimental.authInterrupts`, `forbidden()`); always use stable Next.js APIs.
- **No Code Comments:** Do not add comments to the code.
- **Descriptive Naming:** Name variables, functions, files, and types after what they represent or return (e.g., `userAccess` / `getCurrentUserAccess` instead of vague terms like `actor` / `getCurrentActor`).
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
- **Interactive Cursor Feedback**: Every interactive link (`a[href]`), `<button>`, tab trigger (`[role="tab"]`), menu item, and clickable control must display `cursor-pointer` on hover (and `cursor-not-allowed` when disabled). Because Tailwind CSS v4 resets `<button>` to `cursor: default`, keep the global `@layer base` cursor rules in `src/app/globals.css` and add explicit `cursor-pointer` on any custom interactive elements.
- **Strict `shadcn/ui` Controls (No Raw HTML Form Controls)**: Always use official `shadcn/ui` primitives (`<Checkbox />`, `<Select />`, `<Tabs />`, `<Dialog />`) rather than raw `<input type="checkbox">`, raw `<select>`, or hand-rolled tab bars. Wrap destructive delete actions in a confirmation `<Dialog>` instead of deleting immediately on click.
- **Vibrant Tab Bars & Section Card Headers**: When using `shadcn/ui` `<TabsList>`, override its cramped 32px default (`group-data-horizontal/tabs:h-auto`) inside a bordered card container (`rounded-xl border bg-card p-2 shadow-xs`), use comfortable trigger sizing (`px-4 py-2.5 text-sm font-semibold`), and highlight the active tab with the brand `primary` accent (`data-active:bg-primary data-active:text-primary-foreground`) plus themed count badges. Give management cards a tinted header band (`border-b bg-muted/20 pb-4`) with a `primary`-tinted icon badge (`h-9 w-9 rounded-lg bg-primary/10 text-primary`) and a short subtitle.
- **Complete Table Views by Default**: Every management table (including each tab of a multi-tab dashboard) must include URL-driven `TableToolbar` (debounced search + relevant filters), `PaginationControls` (`PageSizeSelect` + page links), and URL-persisted tab state (`?tab=...`) when tabbed.

## Icons (`react-icons`)
- Use `react-icons` for icons via tree-shakable subpath imports (e.g., `import { LuPlus } from "react-icons/lu"` or `import { HiOutlineHome } from "react-icons/hi2"`).
- Pick one primary icon pack per project and stay consistent across the UI.
