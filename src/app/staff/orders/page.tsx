import type { Metadata } from "next";
import { getRouteMetadata } from "@/features/seo/services/seo.service";
import type {
  FulfillmentType,
  OrderStatus,
  PaymentStatus,
} from "@prisma/client";
import { PERMISSIONS } from "@/features/authentication/constants/permissions.constants";
import { requirePermissionOrRedirect } from "@/features/authentication/services/access-control.service";
import { listAdminOrderRows } from "@/features/orders/services/staff-orders.service";
import { PageHeader } from "@/components/shared/page-header";
import { AdminOrdersBoard } from "@/features/orders/components/admin-orders-board";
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

interface StaffOrdersPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata(): Promise<Metadata> {
  return getRouteMetadata("/staff/orders");
}

export default async function StaffOrdersPage({
  searchParams,
}: StaffOrdersPageProps) {
  await requirePermissionOrRedirect(PERMISSIONS.ORDERS_VIEW, "/staff/orders");
  const resolvedSearchParams = await searchParams;
  const { page, pageSize, skip, take } = parsePaginationParams(
    resolvedSearchParams,
    { pageSize: 10 },
  );
  const q = getQueryParam(resolvedSearchParams, "q");
  const statusParam = getQueryParam(resolvedSearchParams, "status");
  const paymentParam = getQueryParam(resolvedSearchParams, "paymentStatus");
  const fulfillmentParam = getQueryParam(resolvedSearchParams, "fulfillmentType");

  const status = ORDER_STATUS_VALUES.includes(statusParam as OrderStatus)
    ? (statusParam as OrderStatus)
    : undefined;
  const paymentStatus = PAYMENT_STATUS_VALUES.includes(
    paymentParam as PaymentStatus,
  )
    ? (paymentParam as PaymentStatus)
    : undefined;
  const fulfillmentType = FULFILLMENT_VALUES.includes(
    fulfillmentParam as FulfillmentType,
  )
    ? (fulfillmentParam as FulfillmentType)
    : undefined;

  const { rows, total } = await listAdminOrderRows({
    search: q || undefined,
    status,
    paymentStatus,
    fulfillmentType,
    skip,
    take,
  });

  const { meta } = buildPaginatedResult(rows, total, { page, pageSize });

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
