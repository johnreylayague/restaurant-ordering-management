"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { deleteCloudinaryImages } from "@/lib/cloudinary";
import { PERMISSIONS } from "@/features/authentication/constants/permissions.constants";
import { requirePermission } from "@/features/authentication/services/access-control.service";
import { recordAuditLog } from "@/features/authentication/services/audit-log.service";
import {
  categorySchema,
  productSchema,
  updateProductSchema,
  MAX_PRODUCT_IMAGES,
  variantSchema,
  addonGroupSchema,
  addonSchema,
  toggleProductAvailabilitySchema,
  type CategoryInput,
  type ProductInput,
  type UpdateProductInput,
  type VariantInput,
  type AddonGroupInput,
  type AddonInput,
} from "@/features/menu/schemas/menu.schema";

function throwMenuMutationError(error: unknown, context: string): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      throw new Error("A record with this unique value already exists.");
    }
    if (error.code === "P2003") {
      throw new Error("Referenced record does not exist.");
    }
    if (error.code === "P2025") {
      throw new Error("Requested record was not found.");
    }
  }
  logger.error({ context, err: error }, "Menu mutation failed");
  throw new Error("Unable to save menu changes. Please try again.");
}

export async function createCategoryAction(input: CategoryInput) {
  const userAccess = await requirePermission(PERMISSIONS.MENU_MANAGE);
  const parsed = categorySchema.parse(input);

  let category;
  try {
    category = await prisma.category.create({
      data: {
        name: parsed.name,
        slug: parsed.slug,
        description: parsed.description ?? null,
        sortOrder: parsed.sortOrder,
        isActive: parsed.isActive,
      },
    });
  } catch (error) {
    throwMenuMutationError(error, "createCategoryAction");
  }

  await recordAuditLog({
    actorId: userAccess.userId,
    action: "CATEGORY_CREATED",
    entityType: "Category",
    entityId: String(category.id),
    metadata: { name: category.name, slug: category.slug },
  });

  revalidatePath("/staff/menu");
  revalidatePath("/menu");
  return { id: category.id };
}

export async function createProductAction(input: ProductInput) {
  const userAccess = await requirePermission(PERMISSIONS.MENU_MANAGE);
  const rawUploadedPublicIds = Array.isArray(input?.uploadedImages)
    ? input.uploadedImages
        .map((img) => img?.publicId)
        .filter((id): id is string => typeof id === "string" && id.length > 0)
    : [];

  let parsed;
  try {
    parsed = productSchema.parse(input);
  } catch (error) {
    await deleteCloudinaryImages(rawUploadedPublicIds);
    throw error;
  }

  const uploadedImages = parsed.uploadedImages ?? [];
  const primaryIndex =
    uploadedImages.length > 0
      ? Math.max(
          0,
          uploadedImages.findIndex((img) => img.isPrimary),
        )
      : -1;
  const resolvedImageUrl =
    primaryIndex >= 0
      ? uploadedImages[primaryIndex].imageUrl
      : parsed.imageUrl || null;

  let product;
  try {
    product = await prisma.$transaction(async (tx) => {
      const created = await tx.product.create({
        data: {
          categoryId: parsed.categoryId,
          name: parsed.name,
          slug: parsed.slug,
          description: parsed.description ?? null,
          imageUrl: resolvedImageUrl,
          basePrice: parsed.basePrice,
          isAvailable: parsed.isAvailable,
          isFeatured: parsed.isFeatured,
          prepTimeMinutes: parsed.prepTimeMinutes,
        },
      });

      if (uploadedImages.length > 0) {
        await tx.productImage.createMany({
          data: uploadedImages.map((img, index) => ({
            productId: created.id,
            imageUrl: img.imageUrl,
            publicId: img.publicId,
            isPrimary: index === primaryIndex,
            sortOrder: index,
          })),
        });
      }

      return created;
    });
  } catch (error) {
    await deleteCloudinaryImages(rawUploadedPublicIds);
    throwMenuMutationError(error, "createProductAction");
  }

  await recordAuditLog({
    actorId: userAccess.userId,
    action: "PRODUCT_CREATED",
    entityType: "Product",
    entityId: String(product.id),
    metadata: {
      name: product.name,
      basePrice: parsed.basePrice,
      imageCount: uploadedImages.length,
    },
  });

  revalidatePath("/staff/menu");
  revalidatePath("/menu");
  return { id: product.id };
}

export async function updateProductAction(input: UpdateProductInput) {
  const userAccess = await requirePermission(PERMISSIONS.MENU_MANAGE);
  const rawUploadedPublicIds = Array.isArray(input?.uploadedImages)
    ? input.uploadedImages
        .map((img) => img?.publicId)
        .filter((id): id is string => typeof id === "string" && id.length > 0)
    : [];

  let parsed;
  try {
    parsed = updateProductSchema.parse(input);
  } catch (error) {
    await deleteCloudinaryImages(rawUploadedPublicIds);
    throw error;
  }

  const uploadedImages = parsed.uploadedImages ?? [];
  const removedImageIds = parsed.removedImageIds ?? [];
  let removedPublicIds: string[] = [];

  try {
    await prisma.$transaction(async (tx) => {
      const existingImages = await tx.productImage.findMany({
        where: { productId: parsed.productId },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      });

      const removedSet = new Set(removedImageIds);
      const imagesToRemove = existingImages.filter((img) =>
        removedSet.has(img.id),
      );
      const remainingExisting = existingImages.filter(
        (img) => !removedSet.has(img.id),
      );

      if (
        remainingExisting.length + uploadedImages.length >
        MAX_PRODUCT_IMAGES
      ) {
        throw new Error(
          `A menu item can have at most ${MAX_PRODUCT_IMAGES} images.`,
        );
      }

      if (imagesToRemove.length > 0) {
        await tx.productImage.deleteMany({
          where: {
            productId: parsed.productId,
            id: { in: imagesToRemove.map((img) => img.id) },
          },
        });
        removedPublicIds = imagesToRemove.map((img) => img.publicId);
      }

      const nextSortStart =
        remainingExisting.reduce(
          (max, img) => Math.max(max, img.sortOrder),
          -1,
        ) + 1;

      const createdNewImages: { id: number; imageUrl: string; isPrimary: boolean }[] =
        [];
      for (let i = 0; i < uploadedImages.length; i++) {
        const img = uploadedImages[i];
        const created = await tx.productImage.create({
          data: {
            productId: parsed.productId,
            imageUrl: img.imageUrl,
            publicId: img.publicId,
            isPrimary: false,
            sortOrder: nextSortStart + i,
          },
          select: { id: true, imageUrl: true, isPrimary: true },
        });
        createdNewImages.push({
          id: created.id,
          imageUrl: created.imageUrl,
          isPrimary: Boolean(img.isPrimary),
        });
      }

      // Determine the single primary image
      const newPrimaryCandidate = createdNewImages.find((img) => img.isPrimary);
      const existingPrimaryCandidate =
        parsed.primaryImageId != null
          ? remainingExisting.find((img) => img.id === parsed.primaryImageId)
          : remainingExisting.find((img) => img.isPrimary);

      const allRemaining = [
        ...remainingExisting.map((img) => ({
          id: img.id,
          imageUrl: img.imageUrl,
        })),
        ...createdNewImages.map((img) => ({
          id: img.id,
          imageUrl: img.imageUrl,
        })),
      ];

      const chosenPrimary =
        newPrimaryCandidate ?? existingPrimaryCandidate ?? allRemaining[0] ?? null;

      await tx.productImage.updateMany({
        where: { productId: parsed.productId },
        data: { isPrimary: false },
      });

      if (chosenPrimary) {
        await tx.productImage.update({
          where: { id: chosenPrimary.id },
          data: { isPrimary: true },
        });
      }

      await tx.product.update({
        where: { id: parsed.productId },
        data: {
          categoryId: parsed.categoryId,
          name: parsed.name,
          slug: parsed.slug,
          description: parsed.description ?? null,
          imageUrl: chosenPrimary ? chosenPrimary.imageUrl : null,
          basePrice: parsed.basePrice,
          isAvailable: parsed.isAvailable,
          isFeatured: parsed.isFeatured,
          prepTimeMinutes: parsed.prepTimeMinutes,
        },
      });
    });
  } catch (error) {
    await deleteCloudinaryImages(rawUploadedPublicIds);
    if (
      error instanceof Error &&
      error.message.includes(`at most ${MAX_PRODUCT_IMAGES}`)
    ) {
      throw error;
    }
    throwMenuMutationError(error, "updateProductAction");
  }

  if (removedPublicIds.length > 0) {
    await deleteCloudinaryImages(removedPublicIds);
  }

  await recordAuditLog({
    actorId: userAccess.userId,
    action: "PRODUCT_UPDATED",
    entityType: "Product",
    entityId: String(parsed.productId),
    metadata: {
      name: parsed.name,
      addedImages: uploadedImages.length,
      removedImages: removedPublicIds.length,
    },
  });

  revalidatePath("/staff/menu");
  revalidatePath("/menu");
  return { id: parsed.productId };
}

export async function deleteProductAction(productId: number) {
  const userAccess = await requirePermission(PERMISSIONS.MENU_MANAGE);

  let publicIds: string[] = [];
  try {
    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: { images: { select: { publicId: true } } },
    });
    if (!product) {
      throw new Error("Product not found.");
    }
    publicIds = product.images.map((img) => img.publicId);

    await prisma.product.delete({ where: { id: productId } });
  } catch (error) {
    throwMenuMutationError(error, "deleteProductAction");
  }

  if (publicIds.length > 0) {
    await deleteCloudinaryImages(publicIds);
  }

  await recordAuditLog({
    actorId: userAccess.userId,
    action: "PRODUCT_DELETED",
    entityType: "Product",
    entityId: String(productId),
    metadata: { deletedImages: publicIds.length },
  });

  revalidatePath("/staff/menu");
  revalidatePath("/menu");
  return { ok: true };
}

export async function toggleProductAvailabilityAction(
  productId: number,
  isAvailable: boolean,
): Promise<{ ok: boolean; error?: string }> {
  let userAccess;
  try {
    userAccess = await requirePermission(PERMISSIONS.MENU_MANAGE);
  } catch (err) {
    if (err instanceof Error && err.message.startsWith("FORBIDDEN:")) {
      return {
        ok: false,
        error: "You do not have permission to perform this action.",
      };
    }
    if (err instanceof Error && err.message.startsWith("UNAUTHORIZED:")) {
      return {
        ok: false,
        error: "Your session has expired. Please sign in again.",
      };
    }
    throw err;
  }
  const parsed = toggleProductAvailabilitySchema.parse({
    productId,
    isAvailable,
  });

  try {
    await prisma.product.update({
      where: { id: parsed.productId },
      data: { isAvailable: parsed.isAvailable },
    });
  } catch (error) {
    throwMenuMutationError(error, "toggleProductAvailabilityAction");
  }

  await recordAuditLog({
    actorId: userAccess.userId,
    action: "PRODUCT_AVAILABILITY_UPDATED",
    entityType: "Product",
    entityId: String(parsed.productId),
    metadata: { isAvailable: parsed.isAvailable },
  });

  revalidatePath("/staff/menu");
  revalidatePath("/menu");
  return { ok: true };
}

export async function createVariantAction(input: VariantInput) {
  const userAccess = await requirePermission(PERMISSIONS.MENU_MANAGE);
  const parsed = variantSchema.parse(input);

  let variant;
  try {
    variant = await prisma.productVariant.create({
      data: {
        productId: parsed.productId,
        name: parsed.name,
        sku: parsed.sku ?? null,
        priceDelta: parsed.priceDelta,
        isAvailable: parsed.isAvailable,
        sortOrder: parsed.sortOrder,
      },
    });
  } catch (error) {
    throwMenuMutationError(error, "createVariantAction");
  }

  await recordAuditLog({
    actorId: userAccess.userId,
    action: "VARIANT_CREATED",
    entityType: "ProductVariant",
    entityId: String(variant.id),
    metadata: { productId: parsed.productId, name: parsed.name },
  });

  revalidatePath("/staff/menu");
  revalidatePath("/menu");
  return { id: variant.id };
}

export async function createAddonGroupAction(input: AddonGroupInput) {
  const userAccess = await requirePermission(PERMISSIONS.MENU_MANAGE);
  const parsed = addonGroupSchema.parse(input);

  let group;
  try {
    group = await prisma.addonGroup.create({ data: parsed });
  } catch (error) {
    throwMenuMutationError(error, "createAddonGroupAction");
  }

  await recordAuditLog({
    actorId: userAccess.userId,
    action: "ADDON_GROUP_CREATED",
    entityType: "AddonGroup",
    entityId: String(group.id),
    metadata: { name: group.name },
  });

  revalidatePath("/staff/menu");
  return { id: group.id };
}

export async function createAddonAction(input: AddonInput) {
  const userAccess = await requirePermission(PERMISSIONS.MENU_MANAGE);
  const parsed = addonSchema.parse(input);

  let addon;
  try {
    addon = await prisma.addon.create({ data: parsed });
  } catch (error) {
    throwMenuMutationError(error, "createAddonAction");
  }

  await recordAuditLog({
    actorId: userAccess.userId,
    action: "ADDON_CREATED",
    entityType: "Addon",
    entityId: String(addon.id),
    metadata: { name: addon.name, price: parsed.price },
  });

  revalidatePath("/staff/menu");
  return { id: addon.id };
}
