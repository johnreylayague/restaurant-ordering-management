import "server-only";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { recordAuditLog } from "@/features/authentication/services/audit-log.service";

/**
 * Reserves ingredient stock when an order is ACCEPTED.
 * Uses deterministic-order row locking inside a transaction to prevent overselling.
 */
export async function reserveStockForOrder(
  tx: Prisma.TransactionClient,
  orderId: number,
) {
  const order = await tx.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
  if (!order) throw new Error("Order not found.");

  const settings = await tx.restaurantSettings.findUnique({
    where: { id: 1 },
  });
  const allowNegative = settings?.allowNegativeStock ?? false;

  const requirements = new Map<number, number>();

  for (const item of order.items) {
    if (!item.productId) continue;
    const recipe = await tx.recipe.findFirst({
      where: {
        productId: item.productId,
        OR: [{ variantId: item.variantId }, { variantId: null }],
      },
      orderBy: { variantId: "desc" },
      include: { items: true },
    });
    if (!recipe) continue;

    for (const ri of recipe.items) {
      const needed = Number(ri.quantityRequired) * item.quantity;
      requirements.set(
        ri.inventoryItemId,
        (requirements.get(ri.inventoryItemId) ?? 0) + needed,
      );
    }
  }

  const sortedIds = [...requirements.keys()].sort((a, b) => a - b);
  if (sortedIds.length === 0) return;

  // Row-level lock in deterministic ID order to prevent deadlocks
  await tx.$queryRaw`SELECT id FROM inventory_item WHERE id IN (${Prisma.join(sortedIds)}) ORDER BY id FOR UPDATE`;

  for (const inventoryItemId of sortedIds) {
    const qty = requirements.get(inventoryItemId) ?? 0;
    const inv = await tx.inventoryItem.findUniqueOrThrow({
      where: { id: inventoryItemId },
    });

    const available = Number(inv.currentStock) - Number(inv.reservedStock);
    if (!allowNegative && available < qty) {
      throw new Error(`INSUFFICIENT_STOCK: Not enough ${inv.name} available.`);
    }

    await tx.inventoryItem.update({
      where: { id: inventoryItemId },
      data: { reservedStock: { increment: qty } },
    });

    await tx.stockReservation.create({
      data: {
        orderId,
        inventoryItemId,
        quantity: qty,
        status: "RESERVED",
      },
    });
  }
}

/**
 * Commits reserved ingredient consumption when kitchen preparation begins (PREPARING).
 */
export async function commitOrderStock(
  tx: Prisma.TransactionClient,
  orderId: number,
  actorUserId?: string | null,
) {
  const reservations = await tx.stockReservation.findMany({
    where: { orderId, status: "RESERVED" },
    orderBy: { inventoryItemId: "asc" },
  });
  if (reservations.length === 0) return;

  for (const res of reservations) {
    const qty = Number(res.quantity);
    const updated = await tx.inventoryItem.update({
      where: { id: res.inventoryItemId },
      data: {
        currentStock: { decrement: qty },
        reservedStock: { decrement: qty },
      },
    });

    await tx.stockReservation.update({
      where: { id: res.id },
      data: { status: "COMMITTED" },
    });

    await tx.stockMovement.create({
      data: {
        inventoryItemId: res.inventoryItemId,
        type: "ORDER_COMMIT",
        quantityDelta: -qty,
        balanceAfter: updated.currentStock,
        reason: `Order ${orderId} preparation started`,
        referenceId: String(orderId),
        actorUserId: actorUserId ?? null,
      },
    });
  }
}

/**
 * Releases reserved stock when an order is cancelled before preparation.
 */
export async function releaseOrderStock(
  tx: Prisma.TransactionClient,
  orderId: number,
) {
  const reservations = await tx.stockReservation.findMany({
    where: { orderId, status: "RESERVED" },
    orderBy: { inventoryItemId: "asc" },
  });
  if (reservations.length === 0) return;

  for (const res of reservations) {
    const qty = Number(res.quantity);
    await tx.inventoryItem.update({
      where: { id: res.inventoryItemId },
      data: { reservedStock: { decrement: qty } },
    });

    await tx.stockReservation.update({
      where: { id: res.id },
      data: { status: "RELEASED" },
    });
  }
}

export async function adjustStockManually(params: {
  inventoryItemId: number;
  quantityDelta: number;
  reason: string;
  actorUserId: string;
}) {
  const movement = await prisma.$transaction(async (tx) => {
    const inv = await tx.inventoryItem.findUniqueOrThrow({
      where: { id: params.inventoryItemId },
    });
    const newBalance = Number(inv.currentStock) + params.quantityDelta;
    if (newBalance < 0) {
      throw new Error("Stock cannot be adjusted below zero.");
    }

    await tx.inventoryItem.update({
      where: { id: inv.id },
      data: { currentStock: newBalance },
    });

    return tx.stockMovement.create({
      data: {
        inventoryItemId: inv.id,
        type: params.quantityDelta >= 0 ? "RESTOCK" : "MANUAL_ADJUSTMENT",
        quantityDelta: params.quantityDelta,
        balanceAfter: newBalance,
        reason: params.reason,
        actorUserId: params.actorUserId,
      },
    });
  });

  await recordAuditLog({
    actorId: params.actorUserId,
    action: "MANUAL_STOCK_ADJUSTMENT",
    entityType: "InventoryItem",
    entityId: String(params.inventoryItemId),
    metadata: {
      quantityDelta: params.quantityDelta,
      reason: params.reason,
    },
  });

  return movement;
}
