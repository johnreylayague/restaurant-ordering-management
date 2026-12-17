import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export interface GetPosWorkspaceDataParams {
  search?: string;
  categoryId?: number | null;
  skip: number;
  take: number;
}

export async function getPosWorkspaceData({
  search,
  categoryId,
  skip,
  take,
}: GetPosWorkspaceDataParams) {
  const productWhere: Prisma.ProductWhereInput = { isAvailable: true };
  if (search) {
    productWhere.OR = [
      { name: { contains: search } },
      { category: { name: { contains: search } } },
    ];
  }
  if (categoryId !== null && categoryId !== undefined) {
    productWhere.categoryId = categoryId;
  }

  const [categories, [products, totalProducts], openSessions] =
    await Promise.all([
      prisma.category.findMany({
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        select: { id: true, name: true },
      }),
      prisma.$transaction([
        prisma.product.findMany({
          where: productWhere,
          orderBy: [{ name: "asc" }, { id: "asc" }],
          skip,
          take,
          include: { category: { select: { name: true } } },
        }),
        prisma.product.count({ where: productWhere }),
      ]),
      prisma.diningSession.findMany({
        where: { status: "OPEN" },
        include: { diningTable: { select: { tableNumber: true } } },
        orderBy: { openedAt: "asc" },
      }),
    ]);

  return {
    categories,
    products: products.map((product) => ({
      id: product.id,
      name: product.name,
      categoryName: product.category.name,
      basePrice: Number(product.basePrice),
    })),
    totalProducts,
    openSessions: openSessions.map((session) => ({
      id: session.id,
      tableNumber: session.diningTable.tableNumber,
      guestCount: session.guestCount,
    })),
  };
}
