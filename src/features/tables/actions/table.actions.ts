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

const updateTableSchema = z.object({
  id: z.coerce.number().int().positive(),
  tableNumber: z.string().trim().min(1).max(30),
  capacity: z.coerce.number().int().min(1).max(50),
});

const deleteTableSchema = z.object({
  id: z.coerce.number().int().positive(),
});

import { Prisma } from "@prisma/client";
import { logger } from "@/lib/logger";

function throwTableMutationError(error: unknown, context: string): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      throw new Error("A dining table with this table number already exists.");
    }
    if (error.code === "P2003") {
      throw new Error("Cannot delete a table that is referenced by existing sessions.");
    }
    if (error.code === "P2025") {
      throw new Error("Dining table not found.");
    }
  }
  logger.error({ context, err: error }, "Dining table mutation failed");
  throw new Error("Unable to save dining table changes. Please try again.");
}

export async function updateDiningTableAction(
  input: z.infer<typeof updateTableSchema>,
) {
  const userAccess = await requirePermission(PERMISSIONS.TABLES_MANAGE);
  const parsed = updateTableSchema.parse(input);
  let table;
  try {
    table = await prisma.diningTable.update({
      where: { id: parsed.id },
      data: {
        tableNumber: parsed.tableNumber,
        capacity: parsed.capacity,
      },
    });
  } catch (error) {
    throwTableMutationError(error, "updateDiningTableAction");
  }
  await recordAuditLog({
    actorId: userAccess.userId,
    action: "DINING_TABLE_UPDATED",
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

export async function deleteDiningTableAction(
  input: z.infer<typeof deleteTableSchema>,
) {
  const userAccess = await requirePermission(PERMISSIONS.TABLES_MANAGE);
  const parsed = deleteTableSchema.parse(input);

  try {
    await prisma.$transaction(async (tx) => {
      const existing = await tx.diningTable.findUnique({
        where: { id: parsed.id },
        select: {
          id: true,
          tableNumber: true,
          sessions: {
            where: { status: "OPEN" },
            select: { id: true },
            take: 1,
          },
          _count: {
            select: { sessions: true },
          },
        },
      });

      if (!existing) {
        throw new Error("Dining table not found.");
      }
      if (existing.sessions.length > 0) {
        throw new Error("Cannot delete a table with an active dining session. Close the session first.");
      }
      if (existing._count.sessions > 0) {
        throw new Error("Cannot delete a table that has historical dining sessions.");
      }

      await tx.diningTable.delete({
        where: { id: parsed.id },
      });

      await tx.auditLog.create({
        data: {
          actorId: userAccess.userId,
          action: "DINING_TABLE_DELETED",
          entityType: "DiningTable",
          entityId: String(existing.id),
          metadata: { tableNumber: existing.tableNumber },
        },
      });
    });
  } catch (error) {
    if (error instanceof Error && !(error instanceof Prisma.PrismaClientKnownRequestError)) {
      throw error;
    }
    throwTableMutationError(error, "deleteDiningTableAction");
  }

  revalidatePath("/staff/tables");
  revalidatePath("/staff/pos");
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
