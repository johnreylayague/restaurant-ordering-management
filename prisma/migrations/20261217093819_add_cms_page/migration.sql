-- DropForeignKey
ALTER TABLE `rbac_page_parents` DROP FOREIGN KEY `rbac_page_parents_parentId_fkey`;

-- AlterTable
ALTER TABLE `rbac_page` ADD COLUMN `showInNav` BOOLEAN NOT NULL DEFAULT true,
    MODIFY `pathPattern` VARCHAR(255) NOT NULL;

-- CreateTable
CREATE TABLE `cms_page` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `pageId` INTEGER NOT NULL,
    `heading` VARCHAR(160) NOT NULL,
    `subtitle` VARCHAR(255) NULL,
    `body` TEXT NOT NULL,
    `metaTitle` VARCHAR(160) NULL,
    `metaDescription` VARCHAR(320) NULL,
    `publishedAt` DATETIME(3) NULL,
    `updatedById` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `cms_page_pageId_key`(`pageId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `rbac_page_parents` ADD CONSTRAINT `rbac_page_parents_parentId_fkey` FOREIGN KEY (`parentId`) REFERENCES `rbac_page`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cms_page` ADD CONSTRAINT `cms_page_pageId_fkey` FOREIGN KEY (`pageId`) REFERENCES `rbac_page`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cms_page` ADD CONSTRAINT `cms_page_updatedById_fkey` FOREIGN KEY (`updatedById`) REFERENCES `user`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
