import type { Prisma, TableStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { PERMISSIONS } from "@/features/authentication/constants/permissions.constants";
import { requirePermissionOrRedirect } from "@/features/authentication/services/access-control.service";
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

  const where: Prisma.DiningTableWhereInput = {};
  if (q) {
    where.tableNumber = { contains: q };
  }
  if (TABLE_STATUS_VALUES.includes(statusParam as TableStatus)) {
    where.status = statusParam as TableStatus;
  }

  const [tables, total] = await prisma.$transaction([
    prisma.diningTable.findMany({
      where,
      orderBy: [{ tableNumber: "asc" }, { id: "asc" }],
      skip,
      take,
      include: {
        sessions: {
          where: { status: "OPEN" },
          take: 1,
        },
      },
    }),
    prisma.diningTable.count({ where }),
  ]);

  const { meta } = buildPaginatedResult(tables, total, { page, pageSize });

  const serialized = tables.map((t) => ({
    id: t.id,
    tableNumber: t.tableNumber,
    capacity: t.capacity,
    zone: null,
    status: t.status,
    openSessionId: t.sessions[0]?.id ?? null,
    guestCount: t.sessions[0]?.guestCount ?? null,
  }));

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
