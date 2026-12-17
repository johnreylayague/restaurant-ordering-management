"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { PERMISSIONS } from "@/features/authentication/constants/permissions.constants";
import { requirePermission } from "@/features/authentication/services/access-control.service";
import { recordAuditLog } from "@/features/authentication/services/audit-log.service";
import {
  categorySchema,
  productSchema,
  variantSchema,
  addonGroupSchema,
  addonSchema,
  toggleProductAvailabilitySchema,
  type CategoryInput,
  type ProductInput,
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
  const parsed = productSchema.parse(input);

  let product;
  try {
    product = await prisma.product.create({
      data: {
        categoryId: parsed.categoryId,
        name: parsed.name,
        slug: parsed.slug,
        description: parsed.description ?? null,
        imageUrl: parsed.imageUrl || null,
        basePrice: parsed.basePrice,
        isAvailable: parsed.isAvailable,
        isFeatured: parsed.isFeatured,
        prepTimeMinutes: parsed.prepTimeMinutes,
      },
    });
  } catch (error) {
    throwMenuMutationError(error, "createProductAction");
  }

  await recordAuditLog({
    actorId: userAccess.userId,
    action: "PRODUCT_CREATED",
    entityType: "Product",
    entityId: String(product.id),
    metadata: { name: product.name, basePrice: parsed.basePrice },
  });

  revalidatePath("/staff/menu");
  revalidatePath("/menu");
  return { id: product.id };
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
