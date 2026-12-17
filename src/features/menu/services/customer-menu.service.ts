import "server-only";
import { prisma } from "@/lib/prisma";

export interface SavedAddressSummary {
  id: number;
  label: string;
  summary: string;
}

export interface OpenDiningSessionSummary {
  id: number;
  tableNumber: string;
}

export async function getCustomerMenuContext(userId?: string): Promise<{
  openSessions: OpenDiningSessionSummary[];
  savedAddresses: SavedAddressSummary[];
}> {
  const [sessions, profile] = await Promise.all([
    prisma.diningSession.findMany({
      where: { status: "OPEN" },
      include: { diningTable: { select: { tableNumber: true } } },
      orderBy: { openedAt: "asc" },
    }),
    userId
      ? prisma.customerProfile.findUnique({
          where: { userId },
          include: { addresses: { orderBy: { isDefault: "desc" } } },
        })
      : Promise.resolve(null),
  ]);

  return {
    openSessions: sessions.map((session) => ({
      id: session.id,
      tableNumber: session.diningTable.tableNumber,
    })),
    savedAddresses:
      profile?.addresses.map((address) => ({
        id: address.id,
        label: address.label,
        summary: `${address.street}, ${address.barangay}, ${address.city}`,
      })) ?? [],
  };
}
