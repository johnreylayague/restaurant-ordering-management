# UI/UX & Design System Guidelines

## 1. Design Direction

- **Aesthetic**: Modern, clean, commercial restaurant platform — refined hospitality warmth on the Customer Portal, crisp high-efficiency operational clarity on the Management Portal.
- **Component Foundation**: Official `shadcn/ui` primitives (`npx shadcn@latest add <component>`) styled with Tailwind CSS v4 (`@tailwindcss/postcss`).
- **Iconography**: `react-icons/lu` (Lucide icon set via `react-icons`) used consistently across the entire application.
- **Typography**: `next/font` (`Plus Jakarta Sans` or `Inter` for clean UI legibility, `JetBrains Mono` for order numbers, currency figures, and KDS timers). Tabular numerals (`tabular-nums`) for all prices (`₱`) and timers.

## 2. Color System (Semantic Tokens)

- **Surfaces**: Crisp neutral light background (`#FAFAFA` / `#FFFFFF`) with subtle borders (`#E5E7EB`) and high-contrast slate text (`#0F172A`, `#475569`).
- **Brand Accent**: Warm terracotta / amber-orange primary for appetizing customer CTAs and clear active states, paired with deep charcoal for authoritative admin chrome.
- **Semantic Status Colors**:
  - `Pending / New`: Amber
  - `Accepted / Preparing`: Blue / Indigo
  - `Ready / Paid / Available`: Emerald
  - `Delayed / Low Stock / Occupied`: Orange
  - `Cancelled / Failed / Out of Stock`: Rose / Red

## 3. Distinct Portal Layouts

1. **Customer Portal (`(customer)/`)**:
   - Sticky top navigation (brand, menu search, order tracking, account menu, cart drawer trigger).
   - Appetizing hero & category tabs, clean product cards with `₱` pricing, slide-over customization & cart drawers, mobile-first checkout.
2. **Administration Portal (`admin/`)**:
   - Collapsible sidebar navigation grouped by Operations, Catalog, Inventory, People, and Reports; top bar with breadcrumbs, notifications, and user menu.
3. **Point of Sale (`/admin/pos`)**:
   - Minimal-chrome full-viewport split layout: left category/product grid with large touch targets, right live order ticket with fulfillment/table selector, discounts, and one-tap checkout/payment.
4. **Kitchen Display System (`/admin/kds`)**:
   - High-contrast dark or clean high-visibility ticket board; color-coded elapsed prep timers, bold item quantities and customizations, single-click status advancement (`Start Prep` → `Ready`).

## 4. Reusable Design System Components

All built by composing `shadcn/ui` primitives:
- Buttons, Inputs, Selects, Textareas, Checkboxes, Switches
- Dialogs, Sheets/Drawers, Dropdown Menus, Popovers
- Data Tables (sorting, filtering, pagination), Cards, Badges, Tabs
- Sidebar & Top Navigation, Toast notifications (`sonner`)
- Standardized **Loading Skeletons**, **Empty States** (with primary CTA), and **Error States** (`error.tsx` boundaries)

## 5. Accessibility (WCAG 2.2 AA)

- Semantic landmarks (`<header>`, `<nav>`, `<main>`, `<aside>`), single `<h1>` per view, logical heading order.
- Full keyboard navigation, visible focus rings, `aria-label` on all icon-only buttons, and `>= 4.5:1` text contrast.
