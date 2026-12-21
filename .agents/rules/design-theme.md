---
trigger: model_decision
description: Kusina Central Terracotta and Warm Stone theme, color tokens, and styling guidelines. Use when building or editing UI, pages, or CSS.
---

# Design & Theme Rules — Kusina Central

All UI components, pages, and layouts must follow the **Terracotta & Warm Stone** culinary theme defined in `src/app/globals.css` rather than the monochrome default `shadcn/ui` palette.

## 1. Color Palette (OKLCH Tokens)

### Light Mode (`:root`)
- **Primary (Warm Terracotta)**: `oklch(0.55 0.165 38)` / Foreground: `oklch(0.99 0.005 75)`
- **Background (Warm Ivory)**: `oklch(0.99 0.006 75)` / Foreground (Espresso): `oklch(0.22 0.02 45)`
- **Card / Popover**: `oklch(1 0 0)`
- **Secondary (Warm Sand)**: `oklch(0.955 0.018 75)`
- **Accent (Soft Apricot)**: `oklch(0.94 0.032 65)` / Foreground: `oklch(0.32 0.06 40)`
- **Muted (Warm Linen)**: `oklch(0.96 0.01 75)` / Muted Foreground: `oklch(0.49 0.02 55)`
- **Border / Input (Soft Stone)**: `oklch(0.90 0.014 70)`
- **Sidebar**: `oklch(0.975 0.01 75)` with `bg-sidebar` and `hover:bg-sidebar-accent`

### Dark Mode (`.dark`)
- **Background (Warm Espresso)**: `oklch(0.17 0.015 45)` / Foreground: `oklch(0.96 0.01 75)`
- **Card / Popover**: `oklch(0.22 0.018 45)`
- **Primary (Bright Terracotta)**: `oklch(0.66 0.16 40)` / Foreground: `oklch(0.16 0.015 45)`

## 2. Styling Guidelines
- **Always use semantic Tailwind theme tokens** (`bg-background`, `bg-card`, `bg-primary`, `text-primary`, `bg-sidebar`, `hover:bg-accent`, `border-border`) instead of hardcoded grays (`bg-gray-*`, `text-slate-*`) or raw hex values.
- **Avoid generic AI styling**: never add unrequested gradients, glowing borders, neon accents, or heavy drop shadows.
- **Keep color usage restrained and appetizing**: reserve `primary` terracotta for primary CTAs, active tabs/nav states, key prices, and focus rings; keep cards and tables clean on warm white/ivory surfaces.
- **Radius**: `--radius: 0.75rem` for a friendly, modern hospitality feel.
- **Typography & Numbers**: Use `font-mono tabular-nums` for PHP prices (`₱`), order numbers, and stock counts.
- **Theme Switching**: Use `ThemeProvider` (`src/components/shared/theme-provider.tsx`, powered by `next-themes`) mounted in `src/app/layout.tsx` (`attribute="class"`, `defaultTheme="system"`, `enableSystem`) and `<ModeToggle />` (`src/components/shared/mode-toggle.tsx`) for Light/Dark/System switching.
- **Accessibility**: Maintain WCAG 2.2 AA contrast (≥ 4.5:1 for normal text) across both light and dark modes.
