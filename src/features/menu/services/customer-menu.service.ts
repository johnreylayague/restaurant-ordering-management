import "server-only";
import { prisma } from "@/lib/prisma";

export interface SavedAddressSummary {
  id: number;
  label: string;
  summary: string;
  latitude: number | null;
  longitude: number | null;
}

export interface OpenDiningSessionSummary {
  id: number;
  tableNumber: string;
}

export async function getCustomerMenuContext(userId?: string): Promise<{
  openSessions: OpenDiningSessionSummary[];
  savedAddresses: SavedAddressSummary[];
  taxRate: number;
  taxInclusive: boolean;
}> {
  const [sessions, profile, settings] = await Promise.all([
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
    prisma.restaurantSettings.findUnique({
      where: { id: 1 },
      select: { taxRate: true, taxInclusive: true },
    }),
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
        latitude: address.latitude !== null ? Number(address.latitude) : null,
        longitude:
          address.longitude !== null ? Number(address.longitude) : null,
      })) ?? [],
    taxRate: settings ? Number(settings.taxRate) : 12,
    taxInclusive: settings ? settings.taxInclusive : true,
  };
}
