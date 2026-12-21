---
name: ui-patterns
description: Kusina Central UI patterns for shared components, form modals, tabs, and loading/empty/error states. Use when building or updating pages, dialogs, tables, or feature UI components.
---

# Kusina Central UI Patterns

- Reuse `src/components/shared/`: `PageHeader`, `TableToolbar`, `PaginationControls`, `PageSizeSelect`, `EmptyState`, `StatusBadge`, `SectionSkeleton`.
- Reference `src/app/design-system/page.tsx` and `src/app/design-system/components/design-system-interactive.tsx` (dev-only `/design-system`) for approved examples of tokens, buttons, tables, row status switches, toasts, overlays, nested header/sidebar navigation, and error/empty/loading states.
- Form modals (`Dialog`): `sm:max-w-2xl` (`sm:max-w-3xl` wide matrices, `sm:max-w-md` delete confirmations) with `flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0`.
- Header: `border-b bg-muted/20 px-6 py-4` with icon badge `h-9 w-9 rounded-lg bg-primary/10 text-primary`.
- Body: `flex-1 overflow-y-auto px-6 py-5 space-y-5`, grouped in section cards `rounded-lg border bg-card/50 p-4 space-y-4`.
- Footer: `mx-0 mb-0 border-t bg-muted/20 px-6 py-4 sm:items-center sm:justify-end` (keep `mx-0 mb-0` to override `DialogFooter` defaults).
- Single-column forms by default. Use `<SelectContent className="max-h-72">` for long option lists.
- Tabs: match the RBAC dashboard tab list style (`h-auto w-full flex-wrap justify-start gap-2 rounded-xl border bg-card p-2 shadow-xs sm:w-fit`), with icons, count `Badge`s, and primary active `TabsTrigger` (`data-active:bg-primary data-active:text-primary-foreground data-active:shadow-sm`). Use `?tab=` in the URL when syncing tab state.
- Add `loading.tsx` (`SectionSkeleton`) and `error.tsx`; use `EmptyState` for empty views.
- Table row actions: track pending state per row ID (for example `togglingId === row.id`) instead of disabling every row with a single shared `isPending` flag.
