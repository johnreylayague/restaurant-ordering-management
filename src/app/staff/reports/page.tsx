import { PERMISSIONS } from "@/features/authentication/constants/permissions";
import { requirePermissionOrRedirect } from "@/features/authentication/services/rbac";
import { getOperationsReport } from "@/features/reports/services/reports.service";
import { PageHeader } from "@/components/shared/page-header";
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
import {
  buildPaginatedResult,
  parsePaginationParams,
} from "@/lib/pagination";

interface AdminReportsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminReportsPage({
  searchParams,
}: AdminReportsPageProps) {
  await requirePermissionOrRedirect(PERMISSIONS.REPORTS_VIEW, "/staff");
  const resolvedSearchParams = await searchParams;
  const { page, pageSize, skip, take } = parsePaginationParams(
    resolvedSearchParams,
    { pageSize: 10 },
  );
  const report = await getOperationsReport();
  const pagedBreakdown = report.paymentBreakdown.slice(skip, skip + take);
  const { meta } = buildPaginatedResult(
    pagedBreakdown,
    report.paymentBreakdown.length,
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
        <CardContent>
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
              {pagedBreakdown.map((row, idx) => (
                <TableRow key={`${row.method}-${row.status}-${idx}`}>
                  <TableCell className="font-medium">{row.method}</TableCell>
                  <TableCell>{row.status}</TableCell>
                  <TableCell>{row.count}</TableCell>
                  <TableCell className="text-right font-mono tabular-nums">
                    {formatPHP(row.amount)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <PaginationControls
            meta={meta}
            pathname="/staff/reports"
            searchParams={resolvedSearchParams}
            itemLabel="payment groups"
            className="mt-4"
          />
        </CardContent>
      </Card>
    </div>
  );
}
