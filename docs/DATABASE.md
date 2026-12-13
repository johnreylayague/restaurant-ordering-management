# Database Architecture (MySQL + Prisma 7)

> Status: Milestone 0 finalized. Schema will be implemented incrementally across Milestones 1–11.

## 1. Conventions

- **Engine**: MySQL 8+ with Prisma 7 (`prisma@7`, `@prisma/client@7`, `@prisma/adapter-mariadb`).
- **Configuration**: Connection string configured in `prisma.config.ts` (`defineConfig` + `DATABASE_URL`). Never put `url = env("DATABASE_URL")` inside `prisma/schema.prisma`.
- **Client**: Singleton `PrismaClient` using `PrismaMariaDb` in `src/lib/prisma.ts` with `import "server-only"`.
- **Timestamps**: All `DateTime` columns stored in **UTC** (`@default(now())`, `@updatedAt`).
- **Precision**:
  - Currency (`PHP`): `Decimal(12, 2)`
  - Ingredient quantities: `Decimal(12, 4)`
- **Migrations**: Managed exclusively via `npx prisma migrate dev`. Run `npx prisma validate` after every edit.

## 2. Domain Models & Relationships

### Identity, RBAC & Audit (Milestone 2)
- **Better Auth Core**: `User`, `Session`, `Account`, `Verification`.
- `Role` (`id`, `name`, `slug`, `description`, `isSystem`)
- `Permission` (`id`, `code` e.g. `orders:create`, `kds:update`, `inventory:adjust`, `description`)
- `RolePermission` (`roleId`, `permissionId` — composite unique)
- `UserRole` (`userId`, `roleId` — composite unique)
- `AuditLog` (`id`, `actorId`, `action`, `entityType`, `entityId`, `metadata` JSON, `ipAddress`, `createdAt`)

### Customer (Milestone 2 & 4)
- `CustomerProfile` (`id`, `userId` unique nullable for walk-in POS records, `fullName`, `phone`, `email`, `notes`)
- `Address` (`id`, `customerProfileId`, `label`, `street`, `barangay`, `city`, `province`, `postalCode`, `deliveryNotes`, `isDefault`)

### Menu & Catalog (Milestone 3)
- `Category` (`id`, `name`, `slug` unique, `description`, `sortOrder`, `isActive`)
- `Product` (`id`, `categoryId`, `name`, `slug` unique, `description`, `imageUrl`, `basePrice`, `isAvailable`, `isFeatured`, `prepTimeMinutes`)
- `ProductVariant` (`id`, `productId`, `name`, `priceDelta` or `price`, `sku`, `isAvailable`, `sortOrder`)
- `AddonGroup` (`id`, `name`, `minSelect`, `maxSelect`, `isRequired`)
- `Addon` (`id`, `addonGroupId`, `name`, `price`, `isAvailable`, `sortOrder`)
- `ProductAddonGroup` (`productId`, `addonGroupId` — M:N join with `sortOrder`)

### Ordering (Milestone 6 & 7)
- `Order` (`id`, `orderNumber` unique, `source` enum `WEBSITE|POS`, `fulfillmentType` enum `DELIVERY|PICKUP|DINE_IN`, `status` enum, `paymentStatus` enum, `customerProfileId`, `createdByUserId`, `diningSessionId` nullable, `subtotal`, `discountAmount`, `taxAmount`, `deliveryFee`, `totalAmount`, `notes`, `createdAt`, `updatedAt`)
- `OrderItem` (`id`, `orderId`, `productId`, `variantId` nullable, `productNameSnapshot`, `variantNameSnapshot`, `unitPriceSnapshot`, `quantity`, `lineTotal`, `specialInstructions`)
- `OrderItemAddon` (`id`, `orderItemId`, `addonId`, `addonNameSnapshot`, `unitPriceSnapshot`, `quantity`)
- `OrderStatusHistory` (`id`, `orderId`, `fromStatus`, `toStatus`, `changedByUserId`, `reason`, `createdAt`)

### Payments (Milestone 8)
- `Payment` (`id`, `orderId`, `method` enum `CASH|ONLINE_PLACEHOLDER`, `status` enum `PENDING|PAID|FAILED|PARTIALLY_PAID|REFUNDED`, `amount`, `paidAt`, `recordedByUserId`)
- `PaymentTransaction` (`id`, `paymentId`, `provider`, `providerReference` unique nullable, `idempotencyKey` unique, `status`, `amount`, `rawPayload` JSON, `verifiedAt`)
- `Refund` (`id`, `paymentId`, `amount`, `reason`, `status`, `processedByUserId`, `createdAt`)

### Inventory & Recipes (Milestone 9)
- `InventoryItem` (`id`, `name`, `sku` unique, `unit` enum/string e.g. `g`, `kg`, `ml`, `L`, `pcs`, `currentStock` Decimal(12,4), `reservedStock` Decimal(12,4), `reorderLevel` Decimal(12,4), `isActive`)
- `Recipe` (`id`, `productId`, `variantId` nullable, `yieldQuantity`)
- `RecipeItem` (`id`, `recipeId`, `inventoryItemId`, `quantityRequired` Decimal(12,4))
- `StockReservation` (`id`, `orderId`, `inventoryItemId`, `quantity` Decimal(12,4), `status` enum `RESERVED|COMMITTED|RELEASED`, `createdAt`, `updatedAt`)
- `StockMovement` (`id`, `inventoryItemId`, `type` enum `RESTOCK|ORDER_COMMIT|MANUAL_ADJUSTMENT|SPOILAGE|RETURN`, `quantityDelta` Decimal(12,4), `balanceAfter` Decimal(12,4), `reason`, `referenceId`, `actorUserId`, `createdAt`)

### Fulfillment & Operations (Milestone 5, 10, 11)
- `DiningTable` (`id`, `tableNumber` unique, `capacity`, `area`, `status` enum `AVAILABLE|OCCUPIED|RESERVED|OUT_OF_SERVICE`)
- `DiningSession` (`id`, `diningTableId`, `status` enum `OPEN|CLOSED`, `guestCount`, `openedByUserId`, `closedByUserId`, `openedAt`, `closedAt`)
- `Delivery` (`id`, `orderId` unique, `addressSnapshot` JSON, `riderUserId` nullable, `status` enum `PENDING|ASSIGNED|OUT_FOR_DELIVERY|DELIVERED|FAILED`, `dispatchedAt`, `deliveredAt`)
- `Notification` (`id`, `userId`, `type`, `title`, `message`, `isRead`, `referenceType`, `referenceId`, `createdAt`)
- `RestaurantSettings` (`id` singleton, `restaurantName`, `currencyCode` default `PHP`, `taxRate` Decimal(5,2) default `12.00`, `taxInclusive` default `true`, `defaultDeliveryFee`, `allowNegativeStock` default `false`, `operatingHours` JSON)

## 3. Critical Integrity & Concurrency Rules

- **Inventory Locking**: Stock reservation and commit operations run inside `prisma.$transaction` with deterministic-order row locks (`SELECT id FROM InventoryItem WHERE id IN (...) ORDER BY id FOR UPDATE`) to prevent overselling and deadlocks.
- **Order Number Generation**: Generated atomically on the server (`ORD-YYYYMMDD-XXXX`).
- **Indexes**: Add indexes on `Order(status, createdAt)`, `Order(customerProfileId)`, `Order(diningSessionId)`, `StockReservation(orderId, status)`, `StockMovement(inventoryItemId, createdAt)`, `AuditLog(entityType, entityId, createdAt)`.
