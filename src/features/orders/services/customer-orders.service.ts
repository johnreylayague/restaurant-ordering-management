import "server-only";
import type { FulfillmentType, OrderStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export interface ListCustomerOrdersParams {
  userId: string;
  search?: string;
  status?: OrderStatus;
  fulfillmentType?: FulfillmentType;
  skip: number;
  take: number;
}

export async function listCustomerOrders({
  userId,
  search,
  status,
  fulfillmentType,
  skip,
  take,
}: ListCustomerOrdersParams) {
  const profile = await prisma.customerProfile.findUnique({
    where: { userId },
    select: { id: true },
  });

  if (!profile) {
    return { orders: [], total: 0 };
  }

  const where: Prisma.OrderWhereInput = { customerProfileId: profile.id };
  if (search) {
    where.orderNumber = { contains: search };
  }
  if (status) {
    where.status = status;
  }
  if (fulfillmentType) {
    where.fulfillmentType = fulfillmentType;
  }

  const [orders, total] = await prisma.$transaction([
    prisma.order.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip,
      take,
      include: { items: true },
    }),
    prisma.order.count({ where }),
  ]);

  return { orders, total };
}

export async function getCustomerOrderById(userId: string, orderId: number) {
  const profile = await prisma.customerProfile.findUnique({
    where: { userId },
    select: { id: true },
  });

  if (!profile) {
    return null;
  }

  return prisma.order.findFirst({
    where: { id: orderId, customerProfileId: profile.id },
    include: {
      items: { include: { addons: true } },
      statusHistory: { orderBy: { createdAt: "asc" } },
    },
  });
}
