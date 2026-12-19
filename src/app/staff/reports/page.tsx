import type { Metadata } from "next";
import { getRouteMetadata } from "@/features/seo/services/seo.service";
import Link from "next/link";
import { LuChartBar, LuSearchX } from "react-icons/lu";
import { PERMISSIONS } from "@/features/authentication/constants/permissions.constants";
import { requirePermissionOrRedirect } from "@/features/authentication/services/access-control.service";
import { getOperationsReport } from "@/features/reports/services/reports.service";
import { PageHeader } from "@/components/shared/page-header";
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

interface StaffReportsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata(): Promise<Metadata> {
  return getRouteMetadata("/staff/reports");
}

export default async function StaffReportsPage({
  searchParams,
}: StaffReportsPageProps) {
  await requirePermissionOrRedirect(
    PERMISSIONS.REPORTS_VIEW,
    "/staff/reports",
  );
  const resolvedSearchParams = await searchParams;
  const { page, pageSize, skip, take } = parsePaginationParams(
    resolvedSearchParams,
    { pageSize: 10 },
  );
  const q = getQueryParam(resolvedSearchParams, "q").toLowerCase();
  const methodFilter = getQueryParam(resolvedSearchParams, "method");
  const statusFilter = getQueryParam(resolvedSearchParams, "status");

  const report = await getOperationsReport();

  const methodOptions = Array.from(
    new Set(report.paymentBreakdown.map((r) => r.method)),
  )
    .sort()
    .map((m) => ({ value: m, label: m }));

  const statusOptions = Array.from(
    new Set(report.paymentBreakdown.map((r) => r.status)),
  )
    .sort()
    .map((s) => ({ value: s, label: s }));

  const filteredBreakdown = report.paymentBreakdown.filter((row) => {
    if (methodFilter && row.method !== methodFilter) return false;
    if (statusFilter && row.status !== statusFilter) return false;
    if (
      q &&
      !row.method.toLowerCase().includes(q) &&
      !row.status.toLowerCase().includes(q)
    ) {
      return false;
    }
    return true;
  });

  const pagedBreakdown = filteredBreakdown.slice(skip, skip + take);
  const { meta } = buildPaginatedResult(
    pagedBreakdown,
    filteredBreakdown.length,
    { page, pageSize },
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Analytics"
        description="Sales summary, payment breakdown, and low-stock operational alerts."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Valid Orders</CardDescription>
            <CardTitle className="font-mono text-2xl tabular-nums">
              {report.totalOrders}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Gross Sales</CardDescription>
            <CardTitle className="font-mono text-2xl tabular-nums">
              {formatPHP(report.grossSales)}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Low-Stock Alerts</CardDescription>
            <CardTitle className="font-mono text-2xl tabular-nums">
              {report.lowStockCount}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Payment Breakdown</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <TableToolbar
            searchPlaceholder="Search by payment method or status..."
            searchAriaLabel="Search payment breakdown"
            filters={[
              {
                key: "method",
                label: "Method",
                allLabel: "All Methods",
                options: methodOptions,
              },
              {
                key: "status",
                label: "Status",
                allLabel: "All Statuses",
                options: statusOptions,
              },
            ]}
          />
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Method</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Count</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pagedBreakdown.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="p-4">
                    <EmptyState
                      className="border-0 bg-transparent py-8"
                      icon={
                        q || methodFilter || statusFilter ? (
                          <LuSearchX className="h-6 w-6" />
                        ) : (
                          <LuChartBar className="h-6 w-6" />
                        )
                      }
                      title={
                        q || methodFilter || statusFilter
                          ? "No matching payment records"
                          : "No payment records yet"
                      }
                      description={
                        q || methodFilter || statusFilter
                          ? "No payment records match your current search or filters."
                          : "Payment breakdown records will appear once orders are processed."
                      }
                      action={
                        q || methodFilter || statusFilter ? (
                          <Link
                            href="/staff/reports"
                            className={buttonVariants({ variant: "outline" })}
                          >
                            Clear filters
                          </Link>
                        ) : undefined
                      }
                    />
                  </TableCell>
                </TableRow>
              ) : (
                pagedBreakdown.map((row, idx) => (
                  <TableRow key={`${row.method}-${row.status}-${idx}`}>
                    <TableCell className="font-medium">{row.method}</TableCell>
                    <TableCell>{row.status}</TableCell>
                    <TableCell>{row.count}</TableCell>
                    <TableCell className="text-right font-mono tabular-nums">
                      {formatPHP(row.amount)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
          <PaginationControls
            meta={meta}
            pathname="/staff/reports"
            searchParams={resolvedSearchParams}
            itemLabel="payment groups"
          />
        </CardContent>
      </Card>
    </div>
  );
}
