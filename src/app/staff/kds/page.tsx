import type { Metadata } from "next";
import { getRouteMetadata } from "@/features/seo/services/seo.service";
import type { FulfillmentType, OrderStatus } from "@prisma/client";
import { PERMISSIONS } from "@/features/authentication/constants/permissions.constants";
import { requirePermissionOrRedirect } from "@/features/authentication/services/access-control.service";
import { listKdsTickets } from "@/features/orders/services/staff-orders.service";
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

export async function generateMetadata(): Promise<Metadata> {
  return getRouteMetadata("/staff/kds");
}

export default async function KdsPage({ searchParams }: KdsPageProps) {
  await requirePermissionOrRedirect(PERMISSIONS.KDS_VIEW, "/staff/kds");
  const resolvedSearchParams = await searchParams;
  const { page, pageSize, skip, take } = parsePaginationParams(
    resolvedSearchParams,
    { pageSize: 12 },
  );
  const q = getQueryParam(resolvedSearchParams, "q");
  const statusParam = getQueryParam(resolvedSearchParams, "status");
  const fulfillmentParam = getQueryParam(resolvedSearchParams, "fulfillmentType");

  const status = KDS_STATUS_VALUES.includes(statusParam as OrderStatus)
    ? (statusParam as OrderStatus)
    : undefined;
  const fulfillmentType = FULFILLMENT_VALUES.includes(
    fulfillmentParam as FulfillmentType,
  )
    ? (fulfillmentParam as FulfillmentType)
    : undefined;

  const { tickets, total } = await listKdsTickets({
    search: q || undefined,
    status,
    allowedStatuses: KDS_STATUS_VALUES,
    fulfillmentType,
    skip,
    take,
  });

  const { meta } = buildPaginatedResult(tickets, total, { page, pageSize });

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
