# UI Standards & Shared Patterns

- **Dropdowns**: Always display human-readable labels (never raw sentinel values like `__ALL__` or numeric IDs).
- **Search**: Auto-search after typing stops (debounced) with a single custom `×` clear button (no duplicate browser native `×`).
- **Buttons**: Use high-contrast, noticeable styles for primary, destructive, and clear/reset actions.
- **Navigation**: Use Next.js `<Link>` or router navigation for all internal routes and pagination so layouts and sidebars never reload.
- **Loading UI**: Show inline loading indicators for search, filters, page size (`useTransition`), and pagination clicks (`useLinkStatus`).
- **Empty State UI**: Render a structured `EmptyState` card (icon, title, description, and a **Clear filters** link when filtered) instead of blank containers or plain text.
- **Error & Retry UI**: Handle server/data errors with `error.tsx` boundaries featuring a **Try again** button, plus toast notifications for failed Server Actions.
- **No Duplicate Filters**: Use server-side `TableToolbar` and `PaginationControls` as the single source of search/filtering (remove legacy client-side duplicates).
