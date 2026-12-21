"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { PERMISSIONS } from "@/features/authentication/constants/permissions.constants";
import { requirePermission } from "@/features/authentication/services/access-control.service";
import { recordAuditLog } from "@/features/authentication/services/audit-log.service";
import { adjustStockManually } from "@/features/inventory/services/inventory.service";

const createInventoryItemSchema = z.object({
  name: z.string().trim().min(2).max(120),
  sku: z.string().trim().min(1).max(60),
  unit: z.enum(["G", "KG", "ML", "L", "PCS"]),
  currentStock: z.coerce.number().min(0).default(0),
  reorderThreshold: z.coerce.number().min(0).default(10),
});

const adjustStockSchema = z.object({
  inventoryItemId: z.coerce.number().int().positive(),
  quantityDelta: z.coerce.number().refine((v) => v !== 0, "Delta cannot be 0"),
  reason: z.string().trim().min(3, "Reason is required").max(250),
});

export async function createInventoryItemAction(
  input: z.infer<typeof createInventoryItemSchema>,
) {
  const userAccess = await requirePermission(PERMISSIONS.INVENTORY_ADJUST);
  const parsed = createInventoryItemSchema.parse(input);

  const item = await prisma.inventoryItem.create({
    data: {
      name: parsed.name,
      sku: parsed.sku,
      unit: parsed.unit,
      currentStock: parsed.currentStock,
      reorderLevel: parsed.reorderThreshold,
    },
  });

  await recordAuditLog({
    actorId: userAccess.userId,
    action: "INVENTORY_ITEM_CREATED",
    entityType: "InventoryItem",
    entityId: String(item.id),
    metadata: { name: item.name, sku: item.sku },
  });

  revalidatePath("/staff/inventory");
  revalidatePath("/staff/reports");
  return { id: item.id };
}

const updateInventoryItemSchema = z.object({
  id: z.coerce.number().int().positive(),
  name: z.string().trim().min(2).max(120),
  sku: z.string().trim().min(1).max(60),
  unit: z.enum(["G", "KG", "ML", "L", "PCS"]),
  reorderThreshold: z.coerce.number().min(0).default(10),
});

const deleteInventoryItemSchema = z.object({
  id: z.coerce.number().int().positive(),
});

import { Prisma } from "@prisma/client";
import { logger } from "@/lib/logger";

function throwInventoryMutationError(error: unknown, context: string): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      throw new Error("An ingredient with this SKU already exists.");
    }
    if (error.code === "P2003") {
      throw new Error("Cannot modify or delete this ingredient because it is referenced by other records.");
    }
    if (error.code === "P2025") {
      throw new Error("Inventory item not found.");
    }
  }
  logger.error({ context, err: error }, "Inventory mutation failed");
  throw new Error("Unable to save inventory changes. Please try again.");
}

export async function updateInventoryItemAction(
  input: z.infer<typeof updateInventoryItemSchema>,
) {
  const userAccess = await requirePermission(PERMISSIONS.INVENTORY_ADJUST);
  const parsed = updateInventoryItemSchema.parse(input);

  let item;
  try {
    item = await prisma.inventoryItem.update({
      where: { id: parsed.id },
      data: {
        name: parsed.name,
        sku: parsed.sku,
        unit: parsed.unit,
        reorderLevel: parsed.reorderThreshold,
      },
    });
  } catch (error) {
    throwInventoryMutationError(error, "updateInventoryItemAction");
  }

  await recordAuditLog({
    actorId: userAccess.userId,
    action: "INVENTORY_ITEM_UPDATED",
    entityType: "InventoryItem",
    entityId: String(item.id),
    metadata: { name: item.name, sku: item.sku, unit: item.unit },
  });

  revalidatePath("/staff/inventory");
  revalidatePath("/staff/reports");
  return { id: item.id };
}

export async function deleteInventoryItemAction(
  input: z.infer<typeof deleteInventoryItemSchema>,
) {
  const userAccess = await requirePermission(PERMISSIONS.INVENTORY_ADJUST);
  const parsed = deleteInventoryItemSchema.parse(input);

  try {
    await prisma.$transaction(async (tx) => {
      const existing = await tx.inventoryItem.findUnique({
        where: { id: parsed.id },
        select: {
          id: true,
          name: true,
          sku: true,
          reservedStock: true,
          _count: {
            select: {
              recipeItems: true,
              reservations: true,
              movements: true,
            },
          },
        },
      });

      if (!existing) {
        throw new Error("Inventory item not found.");
      }
      if (Number(existing.reservedStock) > 0 || existing._count.reservations > 0) {
        throw new Error("Cannot delete an ingredient that has active stock reservations.");
      }
      if (existing._count.recipeItems > 0) {
        throw new Error("Cannot delete an ingredient that is used in one or more recipes.");
      }
      if (existing._count.movements > 0) {
        throw new Error("Cannot delete an ingredient that has stock movement history.");
      }

      await tx.inventoryItem.delete({
        where: { id: parsed.id },
      });

      await tx.auditLog.create({
        data: {
          actorId: userAccess.userId,
          action: "INVENTORY_ITEM_DELETED",
          entityType: "InventoryItem",
          entityId: String(existing.id),
          metadata: { name: existing.name, sku: existing.sku },
        },
      });
    });
  } catch (error) {
    if (error instanceof Error && !(error instanceof Prisma.PrismaClientKnownRequestError)) {
      throw error;
    }
    throwInventoryMutationError(error, "deleteInventoryItemAction");
  }

  revalidatePath("/staff/inventory");
  revalidatePath("/staff/reports");
}

export async function adjustStockAction(
  input: z.infer<typeof adjustStockSchema>,
) {
  const userAccess = await requirePermission(PERMISSIONS.INVENTORY_ADJUST);
  const parsed = adjustStockSchema.parse(input);

  await adjustStockManually({
    inventoryItemId: parsed.inventoryItemId,
    quantityDelta: parsed.quantityDelta,
    reason: parsed.reason,
    actorUserId: userAccess.userId,
  });

  revalidatePath("/staff/inventory");
  revalidatePath("/staff/reports");
}
