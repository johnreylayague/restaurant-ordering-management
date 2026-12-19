-- CreateTable
CREATE TABLE `seo_page_metadata` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `path` VARCHAR(255) NOT NULL,
    `metaTitle` VARCHAR(160) NULL,
    `metaDescription` VARCHAR(320) NULL,
    `ogTitle` VARCHAR(160) NULL,
    `ogDescription` VARCHAR(320) NULL,
    `ogImageUrl` VARCHAR(500) NULL,
    `canonicalUrl` VARCHAR(500) NULL,
    `noIndex` BOOLEAN NOT NULL DEFAULT false,
    `updatedById` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `seo_page_metadata_path_key`(`path`),
    INDEX `seo_page_metadata_updatedById_idx`(`updatedById`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `seo_page_metadata` ADD CONSTRAINT `seo_page_metadata_updatedById_fkey` FOREIGN KEY (`updatedById`) REFERENCES `user`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
