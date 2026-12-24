import "server-only";
import type {
  FulfillmentType,
  OrderStatus,
  PaymentStatus,
  Prisma,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { AdminOrderRow } from "@/features/orders/components/admin-orders-board";

function formatDeliveryAddress(snapshot: unknown): string | null {
  if (!snapshot || typeof snapshot !== "object") return null;
  const s = snapshot as Record<string, unknown>;
  const parts = [
    s.street,
    s.streetAddress,
    s.barangay,
    s.city,
    s.province,
  ].filter((v): v is string => typeof v === "string" && v.trim().length > 0);
  return parts.length > 0 ? parts.join(", ") : null;
}

export interface StaffDashboardOrdersParams {
  search?: string;
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  skip: number;
  take: number;
}

export async function getStaffDashboardOrders({
  search,
  status,
  paymentStatus,
  skip,
  take,
}: StaffDashboardOrdersParams) {
  const orderWhere: Prisma.OrderWhereInput = {};
  if (search) {
    orderWhere.orderNumber = { contains: search };
  }
  if (status) {
    orderWhere.status = status;
  }
  if (paymentStatus) {
    orderWhere.paymentStatus = paymentStatus;
  }

  const [activeOrderCount, kitchenQueueCount, [recentOrders, totalOrders]] =
    await Promise.all([
      prisma.order.count({
        where: {
          status: {
            in: [
              "PENDING",
              "ACCEPTED",
              "PREPARING",
              "READY",
              "OUT_FOR_DELIVERY",
            ],
          },
        },
      }),
      prisma.order.count({
        where: { status: { in: ["ACCEPTED", "PREPARING"] } },
      }),
      prisma.$transaction([
        prisma.order.findMany({
          where: orderWhere,
          orderBy: [{ createdAt: "desc" }, { id: "desc" }],
          skip,
          take,
          include: { items: { select: { id: true } } },
        }),
        prisma.order.count({ where: orderWhere }),
      ]),
    ]);

  return { activeOrderCount, kitchenQueueCount, recentOrders, totalOrders };
}

export interface ListAdminOrderRowsParams {
  search?: string;
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  fulfillmentType?: FulfillmentType;
  skip: number;
  take: number;
}

export async function listAdminOrderRows({
  search,
  status,
  paymentStatus,
  fulfillmentType,
  skip,
  take,
}: ListAdminOrderRowsParams): Promise<{ rows: AdminOrderRow[]; total: number }> {
  const where: Prisma.OrderWhereInput = {};
  if (search) {
    where.OR = [
      { orderNumber: { contains: search } },
      { customerProfile: { fullName: { contains: search } } },
    ];
  }
  if (status) {
    where.status = status;
  }
  if (paymentStatus) {
    where.paymentStatus = paymentStatus;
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
      include: {
        customerProfile: { select: { fullName: true } },
        delivery: { select: { addressSnapshot: true } },
        diningSession: {
          include: { diningTable: { select: { tableNumber: true } } },
        },
        items: {
          include: { addons: true },
        },
        payments: {
          where: { status: "PAID" },
          take: 1,
          select: { id: true },
        },
      },
    }),
    prisma.order.count({ where }),
  ]);

  const rows: AdminOrderRow[] = orders.map((order) => ({
    id: order.id,
    orderNumber: order.orderNumber,
    source: order.source,
    fulfillmentType: order.fulfillmentType,
    status: order.status,
    paymentStatus: order.paymentStatus,
    subtotal: Number(order.subtotal),
    discountAmount: Number(order.discountAmount),
    taxAmount: Number(order.taxAmount),
    deliveryFee: Number(order.deliveryFee),
    totalAmount: Number(order.totalAmount),
    itemCount: order.items.length,
    paidPaymentId: order.payments[0]?.id ?? null,
    createdAt:
      order.createdAt.toISOString().slice(0, 16).replace("T", " ") + " UTC",
    customerName: order.customerProfile?.fullName ?? null,
    tableNumber: order.diningSession?.diningTable.tableNumber ?? null,
    deliveryAddress: formatDeliveryAddress(order.delivery?.addressSnapshot),
    notes: order.notes,
    items: order.items.map((item) => ({
      id: item.id,
      quantity: item.quantity,
      productName: item.productNameSnapshot,
      variantName: item.variantNameSnapshot,
      addons: item.addons.map((addon) => addon.addonNameSnapshot),
      specialInstructions: item.specialInstructions,
      lineTotal: Number(item.lineTotal),
    })),
  }));

  return { rows, total };
}

export interface ListKdsTicketsParams {
  search?: string;
  status?: OrderStatus;
  allowedStatuses: OrderStatus[];
  fulfillmentType?: FulfillmentType;
  skip: number;
  take: number;
}

export async function listKdsTickets({
  search,
  status,
  allowedStatuses,
  fulfillmentType,
  skip,
  take,
}: ListKdsTicketsParams) {
  const where: Prisma.OrderWhereInput = {
    status: status ?? { in: allowedStatuses },
  };
  if (search) {
    where.orderNumber = { contains: search };
  }
  if (fulfillmentType) {
    where.fulfillmentType = fulfillmentType;
  }

  const [orders, total] = await prisma.$transaction([
    prisma.order.findMany({
      where,
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
      skip,
      take,
      include: {
        items: {
          include: {
            addons: { select: { addonNameSnapshot: true } },
          },
        },
        diningSession: {
          include: { diningTable: { select: { tableNumber: true } } },
        },
      },
    }),
    prisma.order.count({ where }),
  ]);

  const tickets = orders.map((order) => ({
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    fulfillmentType: order.fulfillmentType,
    tableNumber: order.diningSession?.diningTable.tableNumber ?? null,
    notes: order.notes,
    items: order.items.map((item) => ({
      id: item.id,
      quantity: item.quantity,
      name: item.productNameSnapshot,
      variant: item.variantNameSnapshot,
      addons: item.addons.map((addon) => addon.addonNameSnapshot),
      specialInstructions: item.specialInstructions,
    })),
  }));

  return { tickets, total };
}
