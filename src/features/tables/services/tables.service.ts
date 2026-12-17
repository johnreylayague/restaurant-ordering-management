import "server-only";
import type { Prisma, TableStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export interface ListDiningTablesParams {
  search?: string;
  status?: TableStatus;
  skip: number;
  take: number;
}

export async function listDiningTables({
  search,
  status,
  skip,
  take,
}: ListDiningTablesParams) {
  const where: Prisma.DiningTableWhereInput = {};
  if (search) {
    where.tableNumber = { contains: search };
  }
  if (status) {
    where.status = status;
  }

  const [tables, total] = await prisma.$transaction([
    prisma.diningTable.findMany({
      where,
      orderBy: [{ tableNumber: "asc" }, { id: "asc" }],
      skip,
      take,
      include: {
        sessions: {
          where: { status: "OPEN" },
          take: 1,
        },
      },
    }),
    prisma.diningTable.count({ where }),
  ]);

  return {
    tables: tables.map((table) => ({
      id: table.id,
      tableNumber: table.tableNumber,
      capacity: table.capacity,
      zone: null,
      status: table.status,
      openSessionId: table.sessions[0]?.id ?? null,
      guestCount: table.sessions[0]?.guestCount ?? null,
    })),
    total,
  };
}
