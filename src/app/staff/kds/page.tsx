import type { FulfillmentType, OrderStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { PERMISSIONS } from "@/features/authentication/constants/permissions";
import { requirePermissionOrRedirect } from "@/features/authentication/services/rbac";
import { PageHeader } from "@/components/shared/page-header";
import { KdsBoard } from "@/features/orders/components/kds-board";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { TableToolbar } from "@/components/shared/table-toolbar";
import {
  buildPaginatedResult,
  getQueryParam,
  parsePaginationParams,
} from "@/lib/pagination";

const KDS_STATUS_VALUES: OrderStatus[] = ["ACCEPTED", "PREPARING", "READY"];
const FULFILLMENT_VALUES: FulfillmentType[] = [
  "DELIVERY",
  "PICKUP",
  "DINE_IN",
];

interface KdsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function KdsPage({ searchParams }: KdsPageProps) {
  await requirePermissionOrRedirect(
    PERMISSIONS.KDS_ACCESS,
    "/403",
    "/sign-in",
    "/staff/kds",
  );
  const resolvedSearchParams = await searchParams;
  const { page, pageSize, skip, take } = parsePaginationParams(
    resolvedSearchParams,
    { pageSize: 12 },
  );
  const q = getQueryParam(resolvedSearchParams, "q");
  const statusParam = getQueryParam(resolvedSearchParams, "status");
  const fulfillmentParam = getQueryParam(resolvedSearchParams, "fulfillmentType");

  const where: Prisma.OrderWhereInput = {
    status: KDS_STATUS_VALUES.includes(statusParam as OrderStatus)
      ? (statusParam as OrderStatus)
      : { in: KDS_STATUS_VALUES },
  };
  if (q) {
    where.orderNumber = { contains: q };
  }
  if (FULFILLMENT_VALUES.includes(fulfillmentParam as FulfillmentType)) {
    where.fulfillmentType = fulfillmentParam as FulfillmentType;
  }

  const [orders, total] = await prisma.$transaction([
    prisma.order.findMany({
      where,
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
      skip,
      take,
      include: { items: true },
    }),
    prisma.order.count({ where }),
  ]);

  const { meta } = buildPaginatedResult(orders, total, { page, pageSize });

  const tickets = orders.map((o) => ({
    id: o.id,
    orderNumber: o.orderNumber,
    status: o.status,
    fulfillmentType: o.fulfillmentType,
    notes: o.notes,
    items: o.items.map((i) => ({
      id: i.id,
      quantity: i.quantity,
      name: i.productNameSnapshot,
      variant: i.variantNameSnapshot,
      specialInstructions: i.specialInstructions,
    })),
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kitchen Display System (KDS)"
        description="Dedicated real-time preparation queue for kitchen staff."
      />
      <TableToolbar
        searchPlaceholder="Search by order number..."
        searchAriaLabel="Search kitchen tickets"
        filters={[
          {
            key: "status",
            label: "Status",
            allLabel: "All Active Statuses",
            options: KDS_STATUS_VALUES.map((s) => ({
              value: s,
              label: s.replaceAll("_", " "),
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
      <KdsBoard tickets={tickets} />
      <PaginationControls
        meta={meta}
        pathname="/staff/kds"
        searchParams={resolvedSearchParams}
        itemLabel="tickets"
      />
    </div>
  );
}
