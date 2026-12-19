-- CreateTable
CREATE TABLE `menu_product_image` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `productId` INTEGER NOT NULL,
    `imageUrl` VARCHAR(500) NOT NULL,
    `publicId` VARCHAR(255) NOT NULL,
    `isPrimary` BOOLEAN NOT NULL DEFAULT false,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `menu_product_image_productId_isPrimary_sortOrder_idx`(`productId`, `isPrimary`, `sortOrder`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `menu_product_image` ADD CONSTRAINT `menu_product_image_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `menu_product`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
