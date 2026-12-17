import Link from "next/link";
import {
  LuChefHat,
  LuClipboardList,
  LuMonitor,
  LuPackage,
  LuTrendingUp,
} from "react-icons/lu";
import type {
  OrderStatus,
  PaymentStatus,
  Prisma,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  PERMISSIONS,
  hasPermission,
} from "@/features/authentication/constants/permissions.constants";
import { requirePermissionOrRedirect } from "@/features/authentication/services/access-control.service";
import { getOperationsReport } from "@/features/reports/services/reports.service";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatPHP } from "@/lib/currency";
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

interface StaffDashboardPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function StaffDashboardPage({
  searchParams,
}: StaffDashboardPageProps) {
  const userAccess = await requirePermissionOrRedirect(
    PERMISSIONS.STAFF_ACCESS,
    "/staff",
  );
  const resolvedSearchParams = await searchParams;
  const { page, pageSize, skip, take } = parsePaginationParams(
    resolvedSearchParams,
    { pageSize: 10 },
  );
  const q = getQueryParam(resolvedSearchParams, "q");
  const statusParam = getQueryParam(resolvedSearchParams, "status");
  const paymentParam = getQueryParam(resolvedSearchParams, "paymentStatus");

  const orderWhere: Prisma.OrderWhereInput = {};
  if (q) {
    orderWhere.orderNumber = { contains: q };
  }
  if (ORDER_STATUS_VALUES.includes(statusParam as OrderStatus)) {
    orderWhere.status = statusParam as OrderStatus;
  }
  if (PAYMENT_STATUS_VALUES.includes(paymentParam as PaymentStatus)) {
    orderWhere.paymentStatus = paymentParam as PaymentStatus;
  }
  const hasFilter = Boolean(q || orderWhere.status || orderWhere.paymentStatus);

  const canAccessKds = hasPermission(userAccess.permissions, PERMISSIONS.KDS_VIEW);
  const canAccessPos = hasPermission(userAccess.permissions, PERMISSIONS.POS_VIEW);
  const canManageOrders = hasPermission(
    userAccess.permissions,
    PERMISSIONS.ORDERS_MANAGE,
  );

  const [report, activeOrderCount, kitchenQueueCount, [recentOrders, totalOrders]] =
    await Promise.all([
      getOperationsReport(),
      prisma.order.count({
        where: {
          status: {
            in: ["PENDING", "ACCEPTED", "PREPARING", "READY", "OUT_FOR_DELIVERY"],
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

  const { meta } = buildPaginatedResult(recentOrders, totalOrders, {
    page,
    pageSize,
  });

  const metrics = [
    {
      label: "Gross Sales",
      value: formatPHP(report.grossSales),
      hint: `${report.totalOrders} valid order(s) recorded`,
      icon: LuTrendingUp,
    },
    {
      label: "Active Orders",
      value: String(activeOrderCount),
      hint: "Website & POS unified queue",
      icon: LuClipboardList,
    },
    {
      label: "Kitchen Queue",
      value: String(kitchenQueueCount),
      hint: "Accepted & preparing in KDS",
      icon: LuChefHat,
    },
    {
      label: "Low Stock Alerts",
      value: String(report.lowStockCount),
      hint: "Ingredients at or below reorder level",
      icon: LuPackage,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Operations Dashboard"
        description="Centralized overview of restaurant orders, kitchen flow, and inventory."
        actions={
          <>
            {canAccessKds && (
              <Link
                href="/staff/kds"
                className={buttonVariants({ variant: "outline" })}
              >
                <LuChefHat className="mr-2 h-4 w-4" aria-hidden="true" />
                Open KDS
              </Link>
            )}
            {canAccessPos && (
              <Link href="/staff/pos" className={buttonVariants()}>
                <LuMonitor className="mr-2 h-4 w-4" aria-hidden="true" />
                Open POS
              </Link>
            )}
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <Card key={metric.label}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardDescription className="text-xs font-medium uppercase tracking-wider">
                  {metric.label}
                </CardDescription>
                <Icon
                  className="h-4 w-4 text-primary"
                  aria-hidden="true"
                />
              </CardHeader>
              <CardContent>
                <div className="font-mono text-2xl font-bold tabular-nums">
                  {metric.value}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {metric.hint}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base">Recent Orders</CardTitle>
            <CardDescription>
              Latest orders from the Customer Portal and POS.
            </CardDescription>
          </div>
          {canManageOrders && (
            <Link
              href="/staff/orders"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              View All Orders
            </Link>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          <TableToolbar
            searchPlaceholder="Search by order number..."
            searchAriaLabel="Search recent orders"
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
            ]}
          />
          {recentOrders.length === 0 ? (
            <EmptyState
              icon={<LuClipboardList className="h-6 w-6" />}
              title={hasFilter ? "No matching orders" : "No orders yet"}
              description={
                hasFilter
                  ? "Try adjusting your search or filter criteria."
                  : "New orders from the Customer Portal or POS will appear here."
              }
            />
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order #</TableHead>
                    <TableHead>Channel</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentOrders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-mono text-xs font-medium">
                        {order.orderNumber}
                      </TableCell>
                      <TableCell className="text-xs">
                        {order.source} â€¢ {order.fulfillmentType}
                      </TableCell>
                      <TableCell>{order.items.length}</TableCell>
                      <TableCell>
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
                      </TableCell>
                      <TableCell>
                        <StatusBadge
                          status={
                            order.paymentStatus === "PAID" ? "success" : "warning"
                          }
                          label={order.paymentStatus}
                        />
                      </TableCell>
                      <TableCell className="text-right font-mono tabular-nums">
                        {formatPHP(Number(order.totalAmount))}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <PaginationControls
                meta={meta}
                pathname="/staff"
                searchParams={resolvedSearchParams}
                itemLabel="orders"
                className="mt-4"
              />
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
