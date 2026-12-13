/*
  Warnings:

  - You are about to drop the `Addon` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `AddonGroup` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Address` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `AuditLog` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Category` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `CustomerProfile` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Delivery` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `DiningSession` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `DiningTable` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `InventoryItem` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Notification` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Order` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `OrderItem` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `OrderItemAddon` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `OrderStatusHistory` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Payment` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `PaymentTransaction` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Permission` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Product` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ProductAddonGroup` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ProductVariant` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Recipe` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `RecipeItem` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Refund` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `RestaurantSettings` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Role` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `RolePermission` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `StockMovement` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `StockReservation` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `UserRole` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `Addon` DROP FOREIGN KEY `Addon_addonGroupId_fkey`;

-- DropForeignKey
ALTER TABLE `Address` DROP FOREIGN KEY `Address_customerProfileId_fkey`;

-- DropForeignKey
ALTER TABLE `AuditLog` DROP FOREIGN KEY `AuditLog_actorId_fkey`;

-- DropForeignKey
ALTER TABLE `CustomerProfile` DROP FOREIGN KEY `CustomerProfile_userId_fkey`;

-- DropForeignKey
ALTER TABLE `Delivery` DROP FOREIGN KEY `Delivery_orderId_fkey`;

-- DropForeignKey
ALTER TABLE `DiningSession` DROP FOREIGN KEY `DiningSession_diningTableId_fkey`;

-- DropForeignKey
ALTER TABLE `Order` DROP FOREIGN KEY `Order_customerProfileId_fkey`;

-- DropForeignKey
ALTER TABLE `Order` DROP FOREIGN KEY `Order_diningSessionId_fkey`;

-- DropForeignKey
ALTER TABLE `OrderItem` DROP FOREIGN KEY `OrderItem_orderId_fkey`;

-- DropForeignKey
ALTER TABLE `OrderItemAddon` DROP FOREIGN KEY `OrderItemAddon_orderItemId_fkey`;

-- DropForeignKey
ALTER TABLE `OrderStatusHistory` DROP FOREIGN KEY `OrderStatusHistory_orderId_fkey`;

-- DropForeignKey
ALTER TABLE `Payment` DROP FOREIGN KEY `Payment_orderId_fkey`;

-- DropForeignKey
ALTER TABLE `PaymentTransaction` DROP FOREIGN KEY `PaymentTransaction_paymentId_fkey`;

-- DropForeignKey
ALTER TABLE `Product` DROP FOREIGN KEY `Product_categoryId_fkey`;

-- DropForeignKey
ALTER TABLE `ProductAddonGroup` DROP FOREIGN KEY `ProductAddonGroup_addonGroupId_fkey`;

-- DropForeignKey
ALTER TABLE `ProductAddonGroup` DROP FOREIGN KEY `ProductAddonGroup_productId_fkey`;

-- DropForeignKey
ALTER TABLE `ProductVariant` DROP FOREIGN KEY `ProductVariant_productId_fkey`;

-- DropForeignKey
ALTER TABLE `RecipeItem` DROP FOREIGN KEY `RecipeItem_inventoryItemId_fkey`;

-- DropForeignKey
ALTER TABLE `RecipeItem` DROP FOREIGN KEY `RecipeItem_recipeId_fkey`;

-- DropForeignKey
ALTER TABLE `Refund` DROP FOREIGN KEY `Refund_paymentId_fkey`;

-- DropForeignKey
ALTER TABLE `RolePermission` DROP FOREIGN KEY `RolePermission_permissionId_fkey`;

-- DropForeignKey
ALTER TABLE `RolePermission` DROP FOREIGN KEY `RolePermission_roleId_fkey`;

-- DropForeignKey
ALTER TABLE `StockMovement` DROP FOREIGN KEY `StockMovement_inventoryItemId_fkey`;

-- DropForeignKey
ALTER TABLE `StockReservation` DROP FOREIGN KEY `StockReservation_inventoryItemId_fkey`;

-- DropForeignKey
ALTER TABLE `StockReservation` DROP FOREIGN KEY `StockReservation_orderId_fkey`;

-- DropForeignKey
ALTER TABLE `UserRole` DROP FOREIGN KEY `UserRole_roleId_fkey`;

-- DropForeignKey
ALTER TABLE `UserRole` DROP FOREIGN KEY `UserRole_userId_fkey`;

-- DropTable
DROP TABLE `Addon`;

-- DropTable
DROP TABLE `AddonGroup`;

-- DropTable
DROP TABLE `Address`;

-- DropTable
DROP TABLE `AuditLog`;

-- DropTable
DROP TABLE `Category`;

-- DropTable
DROP TABLE `CustomerProfile`;

-- DropTable
DROP TABLE `Delivery`;

-- DropTable
DROP TABLE `DiningSession`;

-- DropTable
DROP TABLE `DiningTable`;

-- DropTable
DROP TABLE `InventoryItem`;

-- DropTable
DROP TABLE `Notification`;

-- DropTable
DROP TABLE `Order`;

-- DropTable
DROP TABLE `OrderItem`;

-- DropTable
DROP TABLE `OrderItemAddon`;

-- DropTable
DROP TABLE `OrderStatusHistory`;

-- DropTable
DROP TABLE `Payment`;

-- DropTable
DROP TABLE `PaymentTransaction`;

-- DropTable
DROP TABLE `Permission`;

-- DropTable
DROP TABLE `Product`;

-- DropTable
DROP TABLE `ProductAddonGroup`;

-- DropTable
DROP TABLE `ProductVariant`;

-- DropTable
DROP TABLE `Recipe`;

-- DropTable
DROP TABLE `RecipeItem`;

-- DropTable
DROP TABLE `Refund`;

-- DropTable
DROP TABLE `RestaurantSettings`;

-- DropTable
DROP TABLE `Role`;

-- DropTable
DROP TABLE `RolePermission`;

-- DropTable
DROP TABLE `StockMovement`;

-- DropTable
DROP TABLE `StockReservation`;

-- DropTable
DROP TABLE `UserRole`;

-- CreateTable
CREATE TABLE `core_restaurant_settings` (
    `id` INTEGER NOT NULL DEFAULT 1,
    `restaurantName` VARCHAR(120) NOT NULL DEFAULT 'Kusina Central',
    `currencyCode` VARCHAR(3) NOT NULL DEFAULT 'PHP',
    `taxRate` DECIMAL(5, 2) NOT NULL DEFAULT 12.00,
    `taxInclusive` BOOLEAN NOT NULL DEFAULT true,
    `defaultDeliveryFee` DECIMAL(12, 2) NOT NULL DEFAULT 50.00,
    `allowNegativeStock` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `rbac_role` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(64) NOT NULL,
    `slug` VARCHAR(64) NOT NULL,
    `description` VARCHAR(255) NULL,
    `isSystem` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `rbac_role_name_key`(`name`),
    UNIQUE INDEX `rbac_role_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `rbac_permission` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `code` VARCHAR(100) NOT NULL,
    `description` VARCHAR(255) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `rbac_permission_code_key`(`code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `rbac_role_permission` (
    `roleId` INTEGER NOT NULL,
    `permissionId` INTEGER NOT NULL,

    INDEX `rbac_role_permission_permissionId_idx`(`permissionId`),
    PRIMARY KEY (`roleId`, `permissionId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `rbac_user_role` (
    `userId` VARCHAR(191) NOT NULL,
    `roleId` INTEGER NOT NULL,
    `assignedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `rbac_user_role_roleId_idx`(`roleId`),
    PRIMARY KEY (`userId`, `roleId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `customer_profile` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `userId` VARCHAR(191) NULL,
    `fullName` VARCHAR(120) NOT NULL,
    `phone` VARCHAR(32) NULL,
    `email` VARCHAR(191) NULL,
    `notes` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `customer_profile_userId_key`(`userId`),
    INDEX `customer_profile_phone_idx`(`phone`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `core_audit_log` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `actorId` VARCHAR(191) NULL,
    `action` VARCHAR(100) NOT NULL,
    `entityType` VARCHAR(80) NOT NULL,
    `entityId` VARCHAR(120) NULL,
    `metadata` JSON NULL,
    `ipAddress` VARCHAR(64) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `core_audit_log_entityType_entityId_createdAt_idx`(`entityType`, `entityId`, `createdAt`),
    INDEX `core_audit_log_actorId_createdAt_idx`(`actorId`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `menu_category` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(100) NOT NULL,
    `slug` VARCHAR(120) NOT NULL,
    `description` TEXT NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `menu_category_slug_key`(`slug`),
    INDEX `menu_category_isActive_sortOrder_idx`(`isActive`, `sortOrder`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `menu_product` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `categoryId` INTEGER NOT NULL,
    `name` VARCHAR(140) NOT NULL,
    `slug` VARCHAR(160) NOT NULL,
    `description` TEXT NULL,
    `imageUrl` VARCHAR(500) NULL,
    `basePrice` DECIMAL(12, 2) NOT NULL,
    `isAvailable` BOOLEAN NOT NULL DEFAULT true,
    `isFeatured` BOOLEAN NOT NULL DEFAULT false,
    `prepTimeMinutes` INTEGER NOT NULL DEFAULT 15,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `menu_product_slug_key`(`slug`),
    INDEX `menu_product_categoryId_isAvailable_idx`(`categoryId`, `isAvailable`),
    INDEX `menu_product_isFeatured_isAvailable_idx`(`isFeatured`, `isAvailable`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `menu_product_variant` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `productId` INTEGER NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `sku` VARCHAR(64) NULL,
    `priceDelta` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `isAvailable` BOOLEAN NOT NULL DEFAULT true,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `menu_product_variant_sku_key`(`sku`),
    INDEX `menu_product_variant_productId_sortOrder_idx`(`productId`, `sortOrder`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `menu_addon_group` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(100) NOT NULL,
    `minSelect` INTEGER NOT NULL DEFAULT 0,
    `maxSelect` INTEGER NOT NULL DEFAULT 5,
    `isRequired` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `menu_addon` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `addonGroupId` INTEGER NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `price` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `isAvailable` BOOLEAN NOT NULL DEFAULT true,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `menu_addon_addonGroupId_sortOrder_idx`(`addonGroupId`, `sortOrder`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `menu_product_addon_group` (
    `productId` INTEGER NOT NULL,
    `addonGroupId` INTEGER NOT NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,

    INDEX `menu_product_addon_group_addonGroupId_idx`(`addonGroupId`),
    PRIMARY KEY (`productId`, `addonGroupId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `customer_address` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `customerProfileId` INTEGER NOT NULL,
    `label` VARCHAR(60) NOT NULL DEFAULT 'Home',
    `street` VARCHAR(255) NOT NULL,
    `barangay` VARCHAR(120) NOT NULL,
    `city` VARCHAR(120) NOT NULL,
    `province` VARCHAR(120) NOT NULL,
    `postalCode` VARCHAR(20) NULL,
    `deliveryNotes` TEXT NULL,
    `isDefault` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `customer_address_customerProfileId_isDefault_idx`(`customerProfileId`, `isDefault`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `dining_table` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `tableNumber` VARCHAR(32) NOT NULL,
    `capacity` INTEGER NOT NULL DEFAULT 4,
    `area` VARCHAR(80) NULL,
    `status` ENUM('AVAILABLE', 'OCCUPIED', 'RESERVED', 'OUT_OF_SERVICE') NOT NULL DEFAULT 'AVAILABLE',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `dining_table_tableNumber_key`(`tableNumber`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `dining_session` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `diningTableId` INTEGER NOT NULL,
    `status` ENUM('OPEN', 'CLOSED') NOT NULL DEFAULT 'OPEN',
    `guestCount` INTEGER NOT NULL DEFAULT 1,
    `openedByUserId` VARCHAR(191) NULL,
    `closedByUserId` VARCHAR(191) NULL,
    `openedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `closedAt` DATETIME(3) NULL,

    INDEX `dining_session_diningTableId_status_idx`(`diningTableId`, `status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `orders_order` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `orderNumber` VARCHAR(40) NOT NULL,
    `source` ENUM('WEBSITE', 'POS') NOT NULL,
    `fulfillmentType` ENUM('DELIVERY', 'PICKUP', 'DINE_IN') NOT NULL,
    `status` ENUM('PENDING', 'ACCEPTED', 'PREPARING', 'READY', 'OUT_FOR_DELIVERY', 'COMPLETED', 'CANCELLED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    `paymentStatus` ENUM('PENDING', 'PAID', 'FAILED', 'PARTIALLY_PAID', 'REFUNDED') NOT NULL DEFAULT 'PENDING',
    `customerProfileId` INTEGER NULL,
    `createdByUserId` VARCHAR(191) NULL,
    `diningSessionId` INTEGER NULL,
    `subtotal` DECIMAL(12, 2) NOT NULL,
    `discountAmount` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `taxAmount` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `deliveryFee` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `totalAmount` DECIMAL(12, 2) NOT NULL,
    `notes` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `orders_order_orderNumber_key`(`orderNumber`),
    INDEX `orders_order_status_createdAt_idx`(`status`, `createdAt`),
    INDEX `orders_order_customerProfileId_idx`(`customerProfileId`),
    INDEX `orders_order_diningSessionId_idx`(`diningSessionId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `orders_item` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `orderId` INTEGER NOT NULL,
    `productId` INTEGER NULL,
    `variantId` INTEGER NULL,
    `productNameSnapshot` VARCHAR(140) NOT NULL,
    `variantNameSnapshot` VARCHAR(100) NULL,
    `unitPriceSnapshot` DECIMAL(12, 2) NOT NULL,
    `quantity` INTEGER NOT NULL,
    `lineTotal` DECIMAL(12, 2) NOT NULL,
    `specialInstructions` TEXT NULL,

    INDEX `orders_item_orderId_idx`(`orderId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `orders_item_addon` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `orderItemId` INTEGER NOT NULL,
    `addonId` INTEGER NULL,
    `addonNameSnapshot` VARCHAR(100) NOT NULL,
    `unitPriceSnapshot` DECIMAL(12, 2) NOT NULL,
    `quantity` INTEGER NOT NULL DEFAULT 1,

    INDEX `orders_item_addon_orderItemId_idx`(`orderItemId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `orders_status_history` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `orderId` INTEGER NOT NULL,
    `fromStatus` ENUM('PENDING', 'ACCEPTED', 'PREPARING', 'READY', 'OUT_FOR_DELIVERY', 'COMPLETED', 'CANCELLED', 'REJECTED') NULL,
    `toStatus` ENUM('PENDING', 'ACCEPTED', 'PREPARING', 'READY', 'OUT_FOR_DELIVERY', 'COMPLETED', 'CANCELLED', 'REJECTED') NOT NULL,
    `changedByUserId` VARCHAR(191) NULL,
    `reason` VARCHAR(255) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `orders_status_history_orderId_createdAt_idx`(`orderId`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `payments_payment` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `orderId` INTEGER NOT NULL,
    `method` ENUM('CASH', 'ONLINE_PLACEHOLDER') NOT NULL,
    `status` ENUM('PENDING', 'PAID', 'FAILED', 'PARTIALLY_PAID', 'REFUNDED') NOT NULL DEFAULT 'PENDING',
    `amount` DECIMAL(12, 2) NOT NULL,
    `paidAt` DATETIME(3) NULL,
    `recordedByUserId` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `payments_payment_orderId_status_idx`(`orderId`, `status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `payments_transaction` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `paymentId` INTEGER NOT NULL,
    `provider` VARCHAR(64) NOT NULL,
    `providerReference` VARCHAR(160) NULL,
    `idempotencyKey` VARCHAR(120) NOT NULL,
    `status` ENUM('PENDING', 'PAID', 'FAILED', 'PARTIALLY_PAID', 'REFUNDED') NOT NULL DEFAULT 'PENDING',
    `amount` DECIMAL(12, 2) NOT NULL,
    `rawPayload` JSON NULL,
    `verifiedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `payments_transaction_providerReference_key`(`providerReference`),
    UNIQUE INDEX `payments_transaction_idempotencyKey_key`(`idempotencyKey`),
    INDEX `payments_transaction_paymentId_idx`(`paymentId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `payments_refund` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `paymentId` INTEGER NOT NULL,
    `amount` DECIMAL(12, 2) NOT NULL,
    `reason` VARCHAR(255) NOT NULL,
    `processedByUserId` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `payments_refund_paymentId_idx`(`paymentId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `inventory_item` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(120) NOT NULL,
    `sku` VARCHAR(64) NOT NULL,
    `unit` VARCHAR(24) NOT NULL,
    `currentStock` DECIMAL(12, 4) NOT NULL DEFAULT 0.0000,
    `reservedStock` DECIMAL(12, 4) NOT NULL DEFAULT 0.0000,
    `reorderLevel` DECIMAL(12, 4) NOT NULL DEFAULT 0.0000,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `inventory_item_sku_key`(`sku`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `inventory_recipe` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `productId` INTEGER NOT NULL,
    `variantId` INTEGER NULL,
    `yieldQuantity` DECIMAL(12, 4) NOT NULL DEFAULT 1.0000,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `inventory_recipe_productId_variantId_key`(`productId`, `variantId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `inventory_recipe_item` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `recipeId` INTEGER NOT NULL,
    `inventoryItemId` INTEGER NOT NULL,
    `quantityRequired` DECIMAL(12, 4) NOT NULL,

    INDEX `inventory_recipe_item_inventoryItemId_idx`(`inventoryItemId`),
    UNIQUE INDEX `inventory_recipe_item_recipeId_inventoryItemId_key`(`recipeId`, `inventoryItemId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `inventory_stock_reservation` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `orderId` INTEGER NOT NULL,
    `inventoryItemId` INTEGER NOT NULL,
    `quantity` DECIMAL(12, 4) NOT NULL,
    `status` ENUM('RESERVED', 'COMMITTED', 'RELEASED') NOT NULL DEFAULT 'RESERVED',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `inventory_stock_reservation_orderId_status_idx`(`orderId`, `status`),
    INDEX `inventory_stock_reservation_inventoryItemId_status_idx`(`inventoryItemId`, `status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `inventory_stock_movement` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `inventoryItemId` INTEGER NOT NULL,
    `type` ENUM('RESTOCK', 'ORDER_COMMIT', 'MANUAL_ADJUSTMENT', 'SPOILAGE', 'RETURN') NOT NULL,
    `quantityDelta` DECIMAL(12, 4) NOT NULL,
    `balanceAfter` DECIMAL(12, 4) NOT NULL,
    `reason` VARCHAR(255) NOT NULL,
    `referenceId` VARCHAR(120) NULL,
    `actorUserId` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `inventory_stock_movement_inventoryItemId_createdAt_idx`(`inventoryItemId`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `delivery_dispatch` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `orderId` INTEGER NOT NULL,
    `addressSnapshot` JSON NOT NULL,
    `riderUserId` VARCHAR(191) NULL,
    `status` ENUM('PENDING', 'ASSIGNED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'FAILED') NOT NULL DEFAULT 'PENDING',
    `dispatchedAt` DATETIME(3) NULL,
    `deliveredAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `delivery_dispatch_orderId_key`(`orderId`),
    INDEX `delivery_dispatch_status_riderUserId_idx`(`status`, `riderUserId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `core_notification` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `userId` VARCHAR(191) NOT NULL,
    `type` VARCHAR(64) NOT NULL,
    `title` VARCHAR(140) NOT NULL,
    `message` TEXT NOT NULL,
    `isRead` BOOLEAN NOT NULL DEFAULT false,
    `referenceType` VARCHAR(64) NULL,
    `referenceId` VARCHAR(120) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `core_notification_userId_isRead_createdAt_idx`(`userId`, `isRead`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `rbac_role_permission` ADD CONSTRAINT `rbac_role_permission_roleId_fkey` FOREIGN KEY (`roleId`) REFERENCES `rbac_role`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rbac_role_permission` ADD CONSTRAINT `rbac_role_permission_permissionId_fkey` FOREIGN KEY (`permissionId`) REFERENCES `rbac_permission`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rbac_user_role` ADD CONSTRAINT `rbac_user_role_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rbac_user_role` ADD CONSTRAINT `rbac_user_role_roleId_fkey` FOREIGN KEY (`roleId`) REFERENCES `rbac_role`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `customer_profile` ADD CONSTRAINT `customer_profile_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `core_audit_log` ADD CONSTRAINT `core_audit_log_actorId_fkey` FOREIGN KEY (`actorId`) REFERENCES `user`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `menu_product` ADD CONSTRAINT `menu_product_categoryId_fkey` FOREIGN KEY (`categoryId`) REFERENCES `menu_category`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `menu_product_variant` ADD CONSTRAINT `menu_product_variant_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `menu_product`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `menu_addon` ADD CONSTRAINT `menu_addon_addonGroupId_fkey` FOREIGN KEY (`addonGroupId`) REFERENCES `menu_addon_group`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `menu_product_addon_group` ADD CONSTRAINT `menu_product_addon_group_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `menu_product`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `menu_product_addon_group` ADD CONSTRAINT `menu_product_addon_group_addonGroupId_fkey` FOREIGN KEY (`addonGroupId`) REFERENCES `menu_addon_group`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `customer_address` ADD CONSTRAINT `customer_address_customerProfileId_fkey` FOREIGN KEY (`customerProfileId`) REFERENCES `customer_profile`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `dining_session` ADD CONSTRAINT `dining_session_diningTableId_fkey` FOREIGN KEY (`diningTableId`) REFERENCES `dining_table`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `orders_order` ADD CONSTRAINT `orders_order_customerProfileId_fkey` FOREIGN KEY (`customerProfileId`) REFERENCES `customer_profile`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `orders_order` ADD CONSTRAINT `orders_order_diningSessionId_fkey` FOREIGN KEY (`diningSessionId`) REFERENCES `dining_session`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `orders_item` ADD CONSTRAINT `orders_item_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `orders_order`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `orders_item_addon` ADD CONSTRAINT `orders_item_addon_orderItemId_fkey` FOREIGN KEY (`orderItemId`) REFERENCES `orders_item`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `orders_status_history` ADD CONSTRAINT `orders_status_history_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `orders_order`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `payments_payment` ADD CONSTRAINT `payments_payment_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `orders_order`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `payments_transaction` ADD CONSTRAINT `payments_transaction_paymentId_fkey` FOREIGN KEY (`paymentId`) REFERENCES `payments_payment`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `payments_refund` ADD CONSTRAINT `payments_refund_paymentId_fkey` FOREIGN KEY (`paymentId`) REFERENCES `payments_payment`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `inventory_recipe_item` ADD CONSTRAINT `inventory_recipe_item_recipeId_fkey` FOREIGN KEY (`recipeId`) REFERENCES `inventory_recipe`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `inventory_recipe_item` ADD CONSTRAINT `inventory_recipe_item_inventoryItemId_fkey` FOREIGN KEY (`inventoryItemId`) REFERENCES `inventory_item`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `inventory_stock_reservation` ADD CONSTRAINT `inventory_stock_reservation_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `orders_order`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `inventory_stock_reservation` ADD CONSTRAINT `inventory_stock_reservation_inventoryItemId_fkey` FOREIGN KEY (`inventoryItemId`) REFERENCES `inventory_item`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `inventory_stock_movement` ADD CONSTRAINT `inventory_stock_movement_inventoryItemId_fkey` FOREIGN KEY (`inventoryItemId`) REFERENCES `inventory_item`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `delivery_dispatch` ADD CONSTRAINT `delivery_dispatch_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `orders_order`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
