---
trigger: model_decision
description: shadcn/ui, Tailwind v4, tables, tabs, buttons, and icon rules. Use when building or editing UI components or pages.
---

# shadcn/ui, Tailwind CSS & Component UI Rules

## Setup & Primitives
- Use **Tailwind CSS v4** with `@tailwindcss/postcss` configured in `postcss.config.mjs`, and verify `npm run build` has **zero** CSS/PostCSS warnings (such as `Unknown at rule: @theme`).
- Always initialize **shadcn/ui** officially via `npx shadcn@latest init` (so `components.json` is present) and add components via `npx shadcn@latest add <component>` rather than hand-writing replacements.
- Do not duplicate existing UI components; extend or compose shadcn/ui components instead.
- Keep layouts responsive and accessible (semantic HTML, ARIA labels, keyboard navigation).
- **Strict `shadcn/ui` Controls (No Raw HTML Form Controls)**: Always use official `shadcn/ui` primitives (`<Checkbox />`, `<Select />`, `<Tabs />`, `<Dialog />`, `<Textarea />`) rather than raw `<input type="checkbox">`, raw `<select>`, or hand-rolled tab bars. Always use `<Textarea />` instead of a single-line `<Input />` for descriptions, notes, or any multi-line/long text fields. Wrap destructive delete actions in a confirmation `<Dialog>` instead of deleting immediately on click.
- **Base UI `<SelectValue>`**: Because this project uses `@base-ui/react/select`, `<SelectValue />` renders the raw `value` string unless given children. Always pass the resolved human-readable label (e.g., `<SelectValue>{selectedLabel}</SelectValue>`) so sentinel values (`__ALL__`) or numeric IDs never appear in the UI.

## Tables, Cards & Tabs
- **Data Table Toolbars**: Every route rendering a data `<Table>` should include a debounced search input (auto-searching after typing stops) and applicable filters using `TableToolbar` (`src/components/shared/table-toolbar.tsx`), with unambiguous `aria-label="Filter by <Label>"` on filter triggers.
- **Complete Table Views by Default**: Every management table (including each tab of a multi-tab dashboard) must include URL-driven `TableToolbar` (debounced search + relevant filters), `PaginationControls` (`PageSizeSelect` + page links), and URL-persisted tab state (`?tab=...`) when tabbed.
- **Vibrant Tab Bars & Section Card Headers**: When using `shadcn/ui` `<TabsList>`, override its cramped 32px default (`group-data-horizontal/tabs:h-auto`) inside a bordered card container (`rounded-xl border bg-card p-2 shadow-xs`), use comfortable trigger sizing (`px-4 py-2.5 text-sm font-semibold`), and highlight the active tab with the brand `primary` accent (`data-active:bg-primary data-active:text-primary-foreground`) plus themed count badges. Give management cards a tinted header band (`border-b bg-muted/20 pb-4`) with a `primary`-tinted icon badge (`h-9 w-9 rounded-lg bg-primary/10 text-primary`) and a short subtitle.
- **Forms Inside `Card` (`CardContent` + `CardFooter` Spacing)**: When a `<form>` wraps `<CardContent>` and `<CardFooter>` inside a `shadcn/ui` `<Card>`, always add vertical spacing (such as `className="space-y-4"`) on the `<form>` element so inputs never touch `CardFooter`'s `border-t`.

## Buttons, States & Interactions
- **Noticeable Action Buttons**: Make all action buttons clearly visible and distinguishable—avoid low-contrast `variant="ghost"` with `text-muted-foreground` for primary, destructive, or reset/clear actions. Use `variant="default"`, `variant="outline"`, or `variant="destructive"` (or tinted destructive borders/backgrounds like `border-destructive/40 bg-destructive/10 text-destructive`) with clear contrast and hover states.
- **Data-Fetching & Server Action States**: Any view retrieving data or invoking Server Actions must handle empty, loading, and error states cleanly—render a structured `EmptyState` (icon, clear message, and a noticeable reset/recovery action when applicable) instead of blank containers or plain text, show inline `useTransition()` loading/pending feedback during server transitions or mutations, and remove any legacy duplicate client-side controls once replaced by server-driven equivalents.
- **Interactive Cursor Feedback**: Every interactive link (`a[href]`), `<button>`, tab trigger (`[role="tab"]`), menu item, and clickable control must display `cursor-pointer` on hover (and `cursor-not-allowed` when disabled). Because Tailwind CSS v4 resets `<button>` to `cursor: default`, keep the global `@layer base` cursor rules in `src/app/globals.css` and add explicit `cursor-pointer` on any custom interactive elements.

## Icons (`react-icons`)
- Use `react-icons` for icons via tree-shakable subpath imports (e.g., `import { LuPlus } from "react-icons/lu"` or `import { HiOutlineHome } from "react-icons/hi2"`).
- Pick one primary icon pack per project and stay consistent across the UI.
