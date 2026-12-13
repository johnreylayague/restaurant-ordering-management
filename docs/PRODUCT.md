# Product Specification — Restaurant Ordering & Management System

## 1. Product Vision

Build a centralized, production-ready single-restaurant ordering and operations platform. Customers enjoy a fast, modern online ordering experience, while restaurant staff operate from a unified management portal featuring a high-speed Point of Sale (POS), a dedicated Kitchen Display System (KDS), ingredient-based inventory control, table/dining session management, and actionable reports.

## 2. Target Users & Personas

| Persona | Primary Portal | Key Goals |
|---|---|---|
| **Customer** | Customer Portal | Browse menu, customize items, sign in to order (delivery/pickup/dine-in), pay online or cash, track orders, view history. |
| **Cashier / Front-of-House** | POS & Table Management | Rapidly build walk-in/phone/dine-in orders, assign tables, collect cash or record online payments, print/view receipts. |
| **Kitchen Staff** | Kitchen Display System (KDS) | View incoming order queue with customizations and prep times, mark items/orders preparing and ready, without full admin access. |
| **Delivery Rider / Dispatcher** | Delivery Management | View assigned delivery orders, customer addresses, and update delivery status. |
| **Manager / Admin** | Administration Portal | Manage menu, recipes, inventory, staff roles/permissions, refunds, settings, and review sales/inventory reports. |

## 3. Business Requirements & Confirmed Decisions

- **Single-Restaurant Scope**: Not a multi-vendor marketplace.
- **Currency**: Philippine Peso (`PHP`, `₱`). Tax rate and VAT-inclusive/exclusive mode are configurable in `RestaurantSettings` (default: 12% VAT-inclusive).
- **Customer Authentication**: Customers **must sign in** to place an online order (no anonymous guest checkout).
- **POS Walk-In Customers**: Staff may create POS orders for registered customers or walk-in customers without requiring customer login.
- **Online Payments**: Abstracted behind a maintainable payment provider interface with a **placeholder/sandbox adapter** until a live Philippine/international payment gateway is selected.
- **Fulfillment Modes**: Delivery, Pickup, and Dine-in.

## 4. Core Business Rules

### Orders
- One centralized `Order` model for both `WEBSITE` and `POS` sources.
- Unique human-readable order number (e.g., `ORD-YYYYMMDD-0001`).
- Immutable snapshots of product names, variant names, add-on names, quantities, and unit prices stored on `OrderItem` and `OrderItemAddon`.
- Strict server-side state machine for order status transitions with full `OrderStatusHistory`.
- All totals (subtotal, discount, tax, delivery fee, grand total) are calculated strictly on the server.

### Payments
- `Payment.status` (`PENDING`, `PAID`, `FAILED`, `PARTIALLY_PAID`, `REFUNDED`) is tracked independently from `Order.status`.
- Online payments are verified server-side only; client redirects are never trusted.
- Cash payments and refunds are recorded with responsible staff user and audit trail.

### Inventory
- Ingredient-based with precise decimal quantities (`Decimal(12, 4)`) and units of measurement.
- **Reserve** stock when an order is accepted.
- **Commit** (deduct) stock when kitchen preparation begins.
- **Release** reservations when an order is cancelled before preparation.
- Prevent negative stock unless explicitly enabled in `RestaurantSettings` and authorized.
- Every stock change is logged in `StockMovement` with reason and acting user.

### Tables & Dining Sessions
- Dine-in orders attach to a `DiningSession` on a `DiningTable`.
- Multiple orders can belong to a single dining session (e.g., appetizers, then mains/desserts).
- Tables are **not** released merely on payment; they are released only when the dining session is explicitly completed.

## 5. Core User Journeys

1. **Customer Online Order**: Sign in → Browse categories/products → Select variant & add-ons → Add to cart → Choose Delivery/Pickup/Dine-in → Review server-calculated totals → Pay (Cash or Placeholder Online Payment) → Track order status in real time.
2. **POS Dine-In Order**: Staff opens `/admin/pos` → Selects/opens `DiningTable` session → Adds items & customizations → Applies authorized discount (if any) → Submits order → Order appears in KDS → Collects payment → Closes dining session when guests leave.
3. **Kitchen Preparation**: Kitchen staff views `/admin/kds` → Sees accepted orders sorted by priority/time → Starts preparation (commits reserved ingredients) → Marks order Ready for Pickup/Serve.
4. **Inventory Control**: Manager defines ingredients & recipes → Orders automatically reserve/deduct stock → Low-stock alerts trigger when below threshold → Manager logs restock/spoilage adjustments with reason.
