"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { PERMISSIONS } from "@/features/authentication/constants/permissions.constants";
import { requirePermission } from "@/features/authentication/services/access-control.service";
import { recordAuditLog } from "@/features/authentication/services/audit-log.service";
import {
  closeDiningSession,
  openDiningSession,
} from "@/features/tables/services/table.service";

const createTableSchema = z.object({
  tableNumber: z.string().trim().min(1).max(30),
  capacity: z.coerce.number().int().min(1).max(50),
  zone: z.string().trim().max(60).optional().nullable(),
});

const openSessionSchema = z.object({
  diningTableId: z.coerce.number().int().positive(),
  guestCount: z.coerce.number().int().min(1).max(50).default(2),
});

const closeSessionSchema = z.object({
  diningSessionId: z.coerce.number().int().positive(),
});

export async function createDiningTableAction(
  input: z.infer<typeof createTableSchema>,
) {
  const userAccess = await requirePermission(PERMISSIONS.TABLES_MANAGE);
  const parsed = createTableSchema.parse(input);
  const table = await prisma.diningTable.create({
    data: {
      tableNumber: parsed.tableNumber,
      capacity: parsed.capacity,
    },
  });
  await recordAuditLog({
    actorId: userAccess.userId,
    action: "DINING_TABLE_CREATED",
    entityType: "DiningTable",
    entityId: String(table.id),
    metadata: {
      tableNumber: table.tableNumber,
      capacity: table.capacity,
    },
  });
  revalidatePath("/staff/tables");
  revalidatePath("/staff/pos");
  return { id: table.id };
}

export async function openDiningSessionAction(
  input: z.infer<typeof openSessionSchema>,
) {
  const userAccess = await requirePermission(PERMISSIONS.TABLES_MANAGE);
  const parsed = openSessionSchema.parse(input);
  const session = await openDiningSession({
    diningTableId: parsed.diningTableId,
    guestCount: parsed.guestCount,
    openedByUserId: userAccess.userId,
  });
  await recordAuditLog({
    actorId: userAccess.userId,
    action: "DINING_SESSION_OPENED",
    entityType: "DiningSession",
    entityId: String(session.id),
    metadata: {
      diningTableId: parsed.diningTableId,
      guestCount: parsed.guestCount,
    },
  });
  revalidatePath("/staff/tables");
  revalidatePath("/staff/pos");
  return { id: session.id };
}

export async function closeDiningSessionAction(
  input: z.infer<typeof closeSessionSchema>,
) {
  const userAccess = await requirePermission(PERMISSIONS.TABLES_MANAGE);
  const parsed = closeSessionSchema.parse(input);
  await closeDiningSession({
    diningSessionId: parsed.diningSessionId,
    closedByUserId: userAccess.userId,
  });
  await recordAuditLog({
    actorId: userAccess.userId,
    action: "DINING_SESSION_CLOSED",
    entityType: "DiningSession",
    entityId: String(parsed.diningSessionId),
  });
  revalidatePath("/staff/tables");
  revalidatePath("/staff/pos");
}
