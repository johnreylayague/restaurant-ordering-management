import type { Metadata } from "next";
import { getRouteMetadata } from "@/features/seo/services/seo.service";
import Link from "next/link";
import type { FulfillmentType, OrderStatus } from "@prisma/client";
import { LuReceipt } from "react-icons/lu";
import { PERMISSIONS } from "@/features/authentication/constants/permissions.constants";
import { requirePermissionOrRedirect } from "@/features/authentication/services/access-control.service";
import { listCustomerOrders } from "@/features/orders/services/customer-orders.service";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { TableToolbar } from "@/components/shared/table-toolbar";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatPHP } from "@/lib/currency";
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

const FULFILLMENT_VALUES: FulfillmentType[] = [
  "DELIVERY",
  "PICKUP",
  "DINE_IN",
];

interface CustomerOrdersPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata(): Promise<Metadata> {
  return getRouteMetadata("/customer/orders");
}

export default async function CustomerOrdersPage({
  searchParams,
}: CustomerOrdersPageProps) {
  const userAccess = await requirePermissionOrRedirect(
    PERMISSIONS.CUSTOMER_ORDERS_VIEW,
    "/customer/orders",
  );
  const resolvedSearchParams = await searchParams;
  const { page, pageSize, skip, take } = parsePaginationParams(
    resolvedSearchParams,
    { pageSize: 10 },
  );
  const q = getQueryParam(resolvedSearchParams, "q");
  const statusParam = getQueryParam(resolvedSearchParams, "status");
  const fulfillmentParam = getQueryParam(resolvedSearchParams, "fulfillmentType");

  const status = ORDER_STATUS_VALUES.includes(statusParam as OrderStatus)
    ? (statusParam as OrderStatus)
    : undefined;
  const fulfillmentType = FULFILLMENT_VALUES.includes(
    fulfillmentParam as FulfillmentType,
  )
    ? (fulfillmentParam as FulfillmentType)
    : undefined;
  const hasFilter = Boolean(q || status || fulfillmentType);

  const { orders, total } = await listCustomerOrders({
    userId: userAccess.userId,
    search: q || undefined,
    status,
    fulfillmentType,
    skip,
    take,
  });

  const { meta } = buildPaginatedResult(orders, total, { page, pageSize });

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Orders"
        description="Track your active orders and view past receipts."
        actions={
          <Link href="/menu" className={buttonVariants({ size: "sm" })}>
            Order Again
          </Link>
        }
      />

      <TableToolbar
        searchPlaceholder="Search by order number..."
        searchAriaLabel="Search my orders"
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

      {orders.length === 0 ? (
        <EmptyState
          icon={<LuReceipt className="h-6 w-6" />}
          title={hasFilter ? "No matching orders" : "No orders yet"}
          description={
            hasFilter
              ? "Try adjusting your search or filter criteria."
              : "Browse our menu and place your first order."
          }
          action={
            !hasFilter ? (
              <Link href="/menu" className={buttonVariants()}>
                Browse Menu
              </Link>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-4">
          {orders.map((order) => (
            <Card key={order.id}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div>
                  <CardTitle className="font-mono text-base">
                    {order.orderNumber}
                  </CardTitle>
                  <CardDescription>
                    {order.fulfillmentType} • {order.items.length} item(s)
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge
                    status={
                      order.status === "COMPLETED"
                        ? "success"
                        : order.status === "CANCELLED" ||
                            order.status === "REJECTED"
                          ? "danger"
                          : "pending"
                    }
                    label={order.status}
                  />
                  <StatusBadge
                    status={
                      order.paymentStatus === "PAID" ? "success" : "warning"
                    }
                    label={order.paymentStatus}
                  />
                </div>
              </CardHeader>
              <CardContent className="flex items-center justify-between pt-2">
                <span className="font-mono text-sm font-semibold tabular-nums">
                  {formatPHP(Number(order.totalAmount))}
                </span>
                <Link
                  href={`/customer/orders/${order.id}`}
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  View Details
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <PaginationControls
        meta={meta}
        pathname="/customer/orders"
        searchParams={resolvedSearchParams}
        itemLabel="orders"
      />
    </div>
  );
}
