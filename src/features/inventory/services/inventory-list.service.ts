import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export interface ListInventoryItemsParams {
  search?: string;
  unit?: string;
  stockStatus?: string;
  skip: number;
  take: number;
}

export async function listInventoryItems({
  search,
  unit,
  stockStatus,
  skip,
  take,
}: ListInventoryItemsParams) {
  const where: Prisma.InventoryItemWhereInput = {};
  if (search) {
    where.OR = [
      { name: { contains: search } },
      { sku: { contains: search } },
    ];
  }
  if (unit) {
    where.unit = unit;
  }

  let items: Awaited<ReturnType<typeof prisma.inventoryItem.findMany>>;
  let total: number;

  if (stockStatus === "LOW" || stockStatus === "OK") {
    const allMatching = await prisma.inventoryItem.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    });
    const filtered = allMatching.filter((item) => {
      const available = Number(item.currentStock) - Number(item.reservedStock);
      const isLow = available <= Number(item.reorderLevel);
      return stockStatus === "LOW" ? isLow : !isLow;
    });
    total = filtered.length;
    items = filtered.slice(skip, skip + take);
  } else {
    [items, total] = await prisma.$transaction([
      prisma.inventoryItem.findMany({
        where,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        skip,
        take,
      }),
      prisma.inventoryItem.count({ where }),
    ]);
  }

  return {
    items: items.map((item) => ({
      id: item.id,
      name: item.name,
      sku: item.sku,
      unit: item.unit,
      currentStock: Number(item.currentStock),
      reservedStock: Number(item.reservedStock),
      reorderThreshold: Number(item.reorderLevel),
    })),
    total,
  };
}
