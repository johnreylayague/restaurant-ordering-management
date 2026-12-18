---
trigger: model_decision
description: Naming conventions for TypeScript functions. Use when writing or renaming functions, services, or actions.
---

# Function Naming Rules

- Use camelCase for all JavaScript/TypeScript functions.
- Start with a meaningful verb (`fetchMenuItems`, `calculateOrderTotal`).
- Always include the object being acted upon (`createOrder`, `updateStockLevel`, never just `create` or `update`).
- Name boolean-returning functions with `is`, `has`, or `can` (`isOrderPaid`, `hasPermission`, `canCancelOrder`).
- Avoid generic names such as `process`, `handle`, `do`, `execute` (use `confirmOrderPayment`, not `processOrder`).
- Don't add words the context already makes obvious (`createOrder` in `order.service.ts`, not `createOrderInOrderService`).
