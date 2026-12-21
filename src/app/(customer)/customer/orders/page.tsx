import type { Metadata } from "next";
import { getRouteMetadata } from "@/features/seo/services/seo.service";
import Link from "next/link";
import type { FulfillmentType, OrderStatus } from "@prisma/client";
import {
  LuArrowRight,
  LuBike,
  LuReceipt,
  LuShoppingBag,
  LuUtensils,
  LuUtensilsCrossed,
} from "react-icons/lu";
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

function getOrderStatusTone(status: OrderStatus) {
  if (status === "COMPLETED") return "success";
  if (status === "CANCELLED" || status === "REJECTED") return "danger";
  if (status === "READY" || status === "OUT_FOR_DELIVERY") return "active";
  return "pending";
}

function FulfillmentIcon({
  type,
  className,
}: {
  type: FulfillmentType;
  className?: string;
}) {
  if (type === "DELIVERY") {
    return <LuBike className={className} aria-hidden="true" />;
  }
  if (type === "PICKUP") {
    return <LuShoppingBag className={className} aria-hidden="true" />;
  }
  return <LuUtensils className={className} aria-hidden="true" />;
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
            <LuUtensilsCrossed className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Order Now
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
            hasFilter ? (
              <Link
                href="/customer/orders"
                className={buttonVariants({ variant: "outline" })}
              >
                Clear filters
              </Link>
            ) : (
              <Link href="/menu" className={buttonVariants()}>
                Browse Menu
              </Link>
            )
          }
        />
      ) : (
        <div className="grid gap-4">
          {orders.map((order) => {
            const fulfillmentLabel = order.fulfillmentType.replaceAll("_", " ");
            const itemCount = order.items.length;

            return (
              <Card
                key={order.id}
                className="overflow-hidden transition-colors hover:border-primary/40 hover:shadow-sm"
              >
                <CardHeader className="flex flex-col gap-3 border-b bg-muted/20 pb-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <FulfillmentIcon
                        type={order.fulfillmentType}
                        className="h-4 w-4"
                      />
                    </span>
                    <div>
                      <CardTitle className="font-mono text-base font-semibold tabular-nums">
                        {order.orderNumber}
                      </CardTitle>
                      <CardDescription className="mt-0.5 text-xs">
                        {fulfillmentLabel} • {itemCount}{" "}
                        {itemCount === 1 ? "item" : "items"}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge
                      status={getOrderStatusTone(order.status)}
                      label={order.status.replaceAll("_", " ")}
                    />
                    <StatusBadge
                      status={
                        order.paymentStatus === "PAID" ? "success" : "warning"
                      }
                      label={order.paymentStatus}
                    />
                  </div>
                </CardHeader>
                <CardContent className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Total Amount
                    </p>
                    <p className="font-mono text-lg font-bold tabular-nums text-primary">
                      {formatPHP(Number(order.totalAmount))}
                    </p>
                  </div>
                  <Link
                    href={`/customer/orders/${order.id}`}
                    className={buttonVariants({
                      variant: "outline",
                      size: "sm",
                    })}
                  >
                    View Details
                    <LuArrowRight className="ml-1.5 h-4 w-4" aria-hidden="true" />
                  </Link>
                </CardContent>
              </Card>
            );
          })}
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
