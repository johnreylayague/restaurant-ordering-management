"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  PERMISSIONS,
  hasAnyPermission,
} from "@/features/authentication/constants/permissions.constants";
import { getCurrentUserAccess } from "@/features/authentication/services/access-control.service";
import { recordAuditLog } from "@/features/authentication/services/audit-log.service";
import { transitionOrderStatus } from "@/features/orders/services/order-lifecycle.service";

const transitionSchema = z.object({
  orderId: z.coerce.number().int().positive(),
  toStatus: z.enum([
    "ACCEPTED",
    "PREPARING",
    "READY",
    "OUT_FOR_DELIVERY",
    "COMPLETED",
    "CANCELLED",
    "REJECTED",
  ]),
  reason: z.string().trim().max(300).optional().nullable(),
});

export async function transitionOrderStatusAction(
  input: z.infer<typeof transitionSchema>,
) {
  const userAccess = await getCurrentUserAccess();
  if (!userAccess) {
    throw new Error("UNAUTHORIZED: Authentication required.");
  }

  const parsed = transitionSchema.parse(input);

  const allowedPermissions =
    parsed.toStatus === "PREPARING" || parsed.toStatus === "READY"
      ? [PERMISSIONS.ORDERS_MANAGE, PERMISSIONS.KDS_VIEW]
      : parsed.toStatus === "OUT_FOR_DELIVERY" || parsed.toStatus === "COMPLETED"
        ? [PERMISSIONS.ORDERS_MANAGE, PERMISSIONS.DELIVERY_MANAGE]
        : [PERMISSIONS.ORDERS_MANAGE];

  if (!hasAnyPermission(userAccess.permissions, allowedPermissions)) {
    throw new Error("FORBIDDEN: Insufficient permissions to update order status.");
  }

  const updated = await transitionOrderStatus({
    orderId: parsed.orderId,
    toStatus: parsed.toStatus,
    changedByUserId: userAccess.userId,
    reason: parsed.reason ?? null,
  });

  await recordAuditLog({
    actorId: userAccess.userId,
    action: "ORDER_STATUS_UPDATED",
    entityType: "Order",
    entityId: String(updated.id),
    metadata: { toStatus: parsed.toStatus, reason: parsed.reason ?? null },
  });

  revalidatePath("/staff/orders");
  revalidatePath("/staff/kds");
  revalidatePath("/staff/delivery");
  revalidatePath("/customer/orders");
  revalidatePath(`/customer/orders/${updated.id}`);

  return { id: updated.id, status: updated.status };
}
