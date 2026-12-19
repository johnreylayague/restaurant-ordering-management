-- DropIndex
DROP INDEX `seo_page_metadata_path_key` ON `seo_page_metadata`;

-- AlterTable
ALTER TABLE `seo_page_metadata` DROP COLUMN `path`,
    ADD COLUMN `pageId` INTEGER NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX `seo_page_metadata_pageId_key` ON `seo_page_metadata`(`pageId`);

-- AddForeignKey
ALTER TABLE `seo_page_metadata` ADD CONSTRAINT `seo_page_metadata_pageId_fkey` FOREIGN KEY (`pageId`) REFERENCES `rbac_page`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
