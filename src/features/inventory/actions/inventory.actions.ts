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
