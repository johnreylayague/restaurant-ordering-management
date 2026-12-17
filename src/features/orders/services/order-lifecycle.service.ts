import "server-only";
import type { OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { validateOrderStatusTransition } from "@/features/orders/services/order-state-machine.service";
import {
  commitOrderStock,
  releaseOrderStock,
  reserveStockForOrder,
} from "@/features/inventory/services/inventory.service";

export async function transitionOrderStatus(params: {
  orderId: number;
  toStatus: OrderStatus;
  changedByUserId?: string | null;
  reason?: string | null;
}) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: params.orderId } });
    if (!order) {
      throw new Error("Order not found.");
    }

    validateOrderStatusTransition(order.status, params.toStatus);

    if (params.toStatus === "ACCEPTED") {
      await reserveStockForOrder(tx, order.id);
    } else if (params.toStatus === "PREPARING") {
      await commitOrderStock(tx, order.id, params.changedByUserId);
    } else if (params.toStatus === "CANCELLED" && order.status === "ACCEPTED") {
      await releaseOrderStock(tx, order.id);
    }

    const updated = await tx.order.update({
      where: { id: order.id },
      data: {
        status: params.toStatus,
        statusHistory: {
          create: {
            fromStatus: order.status,
            toStatus: params.toStatus,
            changedByUserId: params.changedByUserId ?? null,
            reason: params.reason ?? null,
          },
        },
      },
    });

    return updated;
  });
}
