-- AlterTable
ALTER TABLE `rbac_permission` ADD COLUMN `name` VARCHAR(150) NOT NULL DEFAULT '';

-- CreateTable
CREATE TABLE `rbac_group` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(100) NOT NULL,
    `description` VARCHAR(255) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `rbac_group_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `rbac_group_role` (
    `groupId` INTEGER NOT NULL,
    `roleId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `rbac_group_role_roleId_idx`(`roleId`),
    PRIMARY KEY (`groupId`, `roleId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `rbac_user_group` (
    `userId` VARCHAR(191) NOT NULL,
    `groupId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `rbac_user_group_groupId_idx`(`groupId`),
    PRIMARY KEY (`userId`, `groupId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `rbac_page` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `pathPattern` VARCHAR(191) NOT NULL,
    `displayName` VARCHAR(120) NOT NULL,
    `description` VARCHAR(255) NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `isPublic` BOOLEAN NOT NULL DEFAULT false,
    `icon` VARCHAR(64) NULL,
    `requiredPermissionId` INTEGER NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `rbac_page_pathPattern_key`(`pathPattern`),
    INDEX `rbac_page_isActive_sortOrder_idx`(`isActive`, `sortOrder`),
    INDEX `rbac_page_requiredPermissionId_idx`(`requiredPermissionId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `rbac_page_parents` (
    `childId` INTEGER NOT NULL,
    `parentId` INTEGER NOT NULL,

    INDEX `rbac_page_parents_parentId_idx`(`parentId`),
    PRIMARY KEY (`childId`, `parentId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `rbac_page_nav_permission` (
    `pageId` INTEGER NOT NULL,
    `permissionId` INTEGER NOT NULL,

    INDEX `rbac_page_nav_permission_permissionId_idx`(`permissionId`),
    PRIMARY KEY (`pageId`, `permissionId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `rbac_group_role` ADD CONSTRAINT `rbac_group_role_groupId_fkey` FOREIGN KEY (`groupId`) REFERENCES `rbac_group`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rbac_group_role` ADD CONSTRAINT `rbac_group_role_roleId_fkey` FOREIGN KEY (`roleId`) REFERENCES `rbac_role`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rbac_user_group` ADD CONSTRAINT `rbac_user_group_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rbac_user_group` ADD CONSTRAINT `rbac_user_group_groupId_fkey` FOREIGN KEY (`groupId`) REFERENCES `rbac_group`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rbac_page` ADD CONSTRAINT `rbac_page_requiredPermissionId_fkey` FOREIGN KEY (`requiredPermissionId`) REFERENCES `rbac_permission`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rbac_page_parents` ADD CONSTRAINT `rbac_page_parents_childId_fkey` FOREIGN KEY (`childId`) REFERENCES `rbac_page`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rbac_page_parents` ADD CONSTRAINT `rbac_page_parents_parentId_fkey` FOREIGN KEY (`parentId`) REFERENCES `rbac_page`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rbac_page_nav_permission` ADD CONSTRAINT `rbac_page_nav_permission_pageId_fkey` FOREIGN KEY (`pageId`) REFERENCES `rbac_page`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rbac_page_nav_permission` ADD CONSTRAINT `rbac_page_nav_permission_permissionId_fkey` FOREIGN KEY (`permissionId`) REFERENCES `rbac_permission`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
