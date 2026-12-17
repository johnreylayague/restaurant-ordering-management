import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export interface ListStaffCustomersParams {
  search?: string;
  ordersFilter?: string;
  skip: number;
  take: number;
}

export async function listStaffCustomers({
  search,
  ordersFilter,
  skip,
  take,
}: ListStaffCustomersParams) {
  const where: Prisma.CustomerProfileWhereInput = {};
  if (search) {
    where.OR = [
      { fullName: { contains: search } },
      { user: { name: { contains: search } } },
      { user: { email: { contains: search } } },
    ];
  }
  if (ordersFilter === "WITH_ORDERS") {
    where.orders = { some: {} };
  } else if (ordersFilter === "NO_ORDERS") {
    where.orders = { none: {} };
  }

  const [customers, total] = await prisma.$transaction([
    prisma.customerProfile.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip,
      take,
      include: {
        user: { select: { name: true, email: true } },
        _count: { select: { orders: true, addresses: true } },
      },
    }),
    prisma.customerProfile.count({ where }),
  ]);

  return { customers, total };
}
