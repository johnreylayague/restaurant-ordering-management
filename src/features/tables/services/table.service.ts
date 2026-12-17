import "server-only";
import { prisma } from "@/lib/prisma";
import { recordAuditLog } from "@/features/authentication/services/audit-log.service";

export async function openDiningSession(params: {
  diningTableId: number;
  guestCount: number;
  openedByUserId: string;
}) {
  return prisma.$transaction(async (tx) => {
    const table = await tx.diningTable.findUnique({
      where: { id: params.diningTableId },
    });
    if (!table) {
      throw new Error("Dining table not found.");
    }
    if (table.status === "OCCUPIED") {
      throw new Error(`Table ${table.tableNumber} is already occupied.`);
    }

    const session = await tx.diningSession.create({
      data: {
        diningTableId: table.id,
        guestCount: Math.max(1, params.guestCount),
        status: "OPEN",
        openedByUserId: params.openedByUserId,
      },
    });

    await tx.diningTable.update({
      where: { id: table.id },
      data: { status: "OCCUPIED" },
    });

    return session;
  });
}

/**
 * Releases a dining table ONLY when the dining session is explicitly closed,
 * never merely because a payment was received.
 */
export async function closeDiningSession(params: {
  diningSessionId: number;
  closedByUserId: string;
}) {
  const closed = await prisma.$transaction(async (tx) => {
    const session = await tx.diningSession.findUnique({
      where: { id: params.diningSessionId },
    });
    if (!session || session.status !== "OPEN") {
      throw new Error("Dining session is not open.");
    }

    const updated = await tx.diningSession.update({
      where: { id: session.id },
      data: {
        status: "CLOSED",
        closedByUserId: params.closedByUserId,
        closedAt: new Date(),
      },
    });

    await tx.diningTable.update({
      where: { id: session.diningTableId },
      data: { status: "AVAILABLE" },
    });

    return updated;
  });

  await recordAuditLog({
    actorId: params.closedByUserId,
    action: "DINING_SESSION_CLOSED",
    entityType: "DiningSession",
    entityId: String(closed.id),
  });

  return closed;
}
