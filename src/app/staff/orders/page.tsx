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
import {
  buildPaginatedResult,
  parsePaginationParams,
} from "@/lib/pagination";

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
  await requirePermissionOrRedirect(PERMISSIONS.ORDERS_MANAGE, "/staff");
  const resolvedSearchParams = await searchParams;
  const { page, pageSize, skip, take } = parsePaginationParams(
    resolvedSearchParams,
    { pageSize: 10 },
  );

  const [orders, total] = await prisma.$transaction([
    prisma.order.findMany({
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
    prisma.order.count(),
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
        <CardContent className="pt-6">
          <AdminOrdersBoard orders={rows} />
          <PaginationControls
            meta={meta}
            pathname="/staff/orders"
            searchParams={resolvedSearchParams}
            itemLabel="orders"
            className="mt-4"
          />
        </CardContent>
      </Card>
    </div>
  );
}
