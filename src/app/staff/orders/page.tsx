import type {
  FulfillmentType,
  OrderStatus,
  PaymentStatus,
  Prisma,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { PERMISSIONS } from "@/features/authentication/constants/permissions";
import { requirePermissionOrRedirect } from "@/features/authentication/services/rbac";
import { PageHeader } from "@/components/shared/page-header";
import {
  AdminOrdersBoard,
  type AdminOrderRow,
} from "@/features/orders/components/admin-orders-board";
import { Card, CardContent } from "@/components/ui/card";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { TableToolbar } from "@/components/shared/table-toolbar";
import {
  buildPaginatedResult,
  getQueryParam,
  parsePaginationParams,
} from "@/lib/pagination";

const ORDER_STATUS_VALUES: OrderStatus[] = [
  "PENDING",
  "ACCEPTED",
  "PREPARING",
  "READY",
  "OUT_FOR_DELIVERY",
  "COMPLETED",
  "CANCELLED",
  "REJECTED",
];

const PAYMENT_STATUS_VALUES: PaymentStatus[] = [
  "PENDING",
  "PAID",
  "FAILED",
  "PARTIALLY_PAID",
  "REFUNDED",
];

const FULFILLMENT_VALUES: FulfillmentType[] = [
  "DELIVERY",
  "PICKUP",
  "DINE_IN",
];

function formatDeliveryAddress(snapshot: unknown): string | null {
  if (!snapshot || typeof snapshot !== "object") return null;
  const s = snapshot as Record<string, unknown>;
  const parts = [s.street, s.streetAddress, s.barangay, s.city, s.province]
    .filter((v): v is string => typeof v === "string" && v.trim().length > 0);
  return parts.length > 0 ? parts.join(", ") : null;
}

interface StaffOrdersPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function StaffOrdersPage({
  searchParams,
}: StaffOrdersPageProps) {
  await requirePermissionOrRedirect(
    PERMISSIONS.ORDERS_VIEW,
    "/403",
    "/sign-in",
    "/staff/orders",
  );
  const resolvedSearchParams = await searchParams;
  const { page, pageSize, skip, take } = parsePaginationParams(
    resolvedSearchParams,
    { pageSize: 10 },
  );
  const q = getQueryParam(resolvedSearchParams, "q");
  const statusParam = getQueryParam(resolvedSearchParams, "status");
  const paymentParam = getQueryParam(resolvedSearchParams, "paymentStatus");
  const fulfillmentParam = getQueryParam(resolvedSearchParams, "fulfillmentType");

  const where: Prisma.OrderWhereInput = {};
  if (q) {
    where.OR = [
      { orderNumber: { contains: q } },
      { customerProfile: { fullName: { contains: q } } },
    ];
  }
  if (ORDER_STATUS_VALUES.includes(statusParam as OrderStatus)) {
    where.status = statusParam as OrderStatus;
  }
  if (PAYMENT_STATUS_VALUES.includes(paymentParam as PaymentStatus)) {
    where.paymentStatus = paymentParam as PaymentStatus;
  }
  if (FULFILLMENT_VALUES.includes(fulfillmentParam as FulfillmentType)) {
    where.fulfillmentType = fulfillmentParam as FulfillmentType;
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

  const { meta } = buildPaginatedResult(orders, total, { page, pageSize });

  const rows: AdminOrderRow[] = orders.map((o) => ({
    id: o.id,
    orderNumber: o.orderNumber,
    source: o.source,
    fulfillmentType: o.fulfillmentType,
    status: o.status,
    paymentStatus: o.paymentStatus,
    subtotal: Number(o.subtotal),
    discountAmount: Number(o.discountAmount),
    deliveryFee: Number(o.deliveryFee),
    totalAmount: Number(o.totalAmount),
    itemCount: o.items.length,
    paidPaymentId: o.payments[0]?.id ?? null,
    createdAt: o.createdAt.toISOString().slice(0, 16).replace("T", " ") + " UTC",
    customerName: o.customerProfile?.fullName ?? null,
    tableNumber: o.diningSession?.diningTable.tableNumber ?? null,
    deliveryAddress: formatDeliveryAddress(o.delivery?.addressSnapshot),
    notes: o.notes,
    items: o.items.map((item) => ({
      id: item.id,
      quantity: item.quantity,
      productName: item.productNameSnapshot,
      variantName: item.variantNameSnapshot,
      addons: item.addons.map((a) => a.addonNameSnapshot),
      specialInstructions: item.specialInstructions,
      lineTotal: Number(item.lineTotal),
    })),
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Order Management"
        description="Accept incoming orders, inspect ordered items, settle cash payments, and issue refunds."
      />
      <Card>
        <CardContent className="space-y-4 pt-6">
          <TableToolbar
            searchPlaceholder="Search by order # or customer name..."
            searchAriaLabel="Search orders"
            filters={[
              {
                key: "status",
                label: "Status",
                allLabel: "All Statuses",
                options: ORDER_STATUS_VALUES.map((s) => ({
                  value: s,
                  label: s.replaceAll("_", " "),
                })),
              },
              {
                key: "paymentStatus",
                label: "Payment",
                allLabel: "All Payments",
                options: PAYMENT_STATUS_VALUES.map((p) => ({
                  value: p,
                  label: p.replaceAll("_", " "),
                })),
              },
              {
                key: "fulfillmentType",
                label: "Fulfillment",
                allLabel: "All Fulfillment",
                options: FULFILLMENT_VALUES.map((f) => ({
                  value: f,
                  label: f.replaceAll("_", " "),
                })),
              },
            ]}
          />
          <AdminOrdersBoard
            orders={rows}
            hasActiveFilters={Boolean(
              q || statusParam || paymentParam || fulfillmentParam,
            )}
            clearHref="/staff/orders"
          />
          <PaginationControls
            meta={meta}
            pathname="/staff/orders"
            searchParams={resolvedSearchParams}
            itemLabel="orders"
          />
        </CardContent>
      </Card>
    </div>
  );
}
