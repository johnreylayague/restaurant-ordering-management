import type { Metadata } from "next";
import { getRouteMetadata } from "@/features/seo/services/seo.service";
import type { TableStatus } from "@prisma/client";
import { PERMISSIONS } from "@/features/authentication/constants/permissions.constants";
import { requirePermissionOrRedirect } from "@/features/authentication/services/access-control.service";
import { listDiningTables } from "@/features/tables/services/tables.service";
import { PageHeader } from "@/components/shared/page-header";
import { TablesBoard } from "@/features/tables/components/tables-board";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { TableToolbar } from "@/components/shared/table-toolbar";
import {
  buildPaginatedResult,
  getQueryParam,
  parsePaginationParams,
} from "@/lib/pagination";

const TABLE_STATUS_VALUES: TableStatus[] = [
  "AVAILABLE",
  "OCCUPIED",
  "RESERVED",
  "OUT_OF_SERVICE",
];

interface StaffTablesPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata(): Promise<Metadata> {
  return getRouteMetadata("/staff/tables");
}

export default async function StaffTablesPage({
  searchParams,
}: StaffTablesPageProps) {
  const userAccess = await requirePermissionOrRedirect(
    PERMISSIONS.TABLES_VIEW,
    "/staff/tables",
  );
  const canManage = userAccess.permissions.has(PERMISSIONS.TABLES_MANAGE);
  const resolvedSearchParams = await searchParams;
  const { page, pageSize, skip, take } = parsePaginationParams(
    resolvedSearchParams,
    { pageSize: 10 },
  );
  const q = getQueryParam(resolvedSearchParams, "q");
  const statusParam = getQueryParam(resolvedSearchParams, "status");

  const status = TABLE_STATUS_VALUES.includes(statusParam as TableStatus)
    ? (statusParam as TableStatus)
    : undefined;

  const { tables: serialized, total } = await listDiningTables({
    search: q || undefined,
    status,
    skip,
    take,
  });

  const { meta } = buildPaginatedResult(serialized, total, { page, pageSize });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tables & Dining Sessions"
        description="Open dining sessions for dine-in guests and release tables when closed."
      />
      <TableToolbar
        searchPlaceholder="Search by table number..."
        searchAriaLabel="Search tables"
        filters={[
          {
            key: "status",
            label: "Status",
            allLabel: "All Statuses",
            options: TABLE_STATUS_VALUES.map((s) => ({
              value: s,
              label: s.replaceAll("_", " "),
            })),
          },
        ]}
      />
      <TablesBoard
        tables={serialized}
        canManage={canManage}
        hasActiveFilters={Boolean(
          q ||
            (statusParam &&
              TABLE_STATUS_VALUES.includes(statusParam as TableStatus)),
        )}
      />
      <PaginationControls
        meta={meta}
        pathname="/staff/tables"
        searchParams={resolvedSearchParams}
        itemLabel="tables"
      />
    </div>
  );
}
