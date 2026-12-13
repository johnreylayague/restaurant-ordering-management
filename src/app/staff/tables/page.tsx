import { prisma } from "@/lib/prisma";
import { PERMISSIONS } from "@/features/authentication/constants/permissions";
import { requirePermissionOrRedirect } from "@/features/authentication/services/rbac";
import { PageHeader } from "@/components/shared/page-header";
import { TablesBoard } from "@/features/tables/components/tables-board";
import { PaginationControls } from "@/components/shared/pagination-controls";
import {
  buildPaginatedResult,
  parsePaginationParams,
} from "@/lib/pagination";

interface AdminTablesPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminTablesPage({
  searchParams,
}: AdminTablesPageProps) {
  await requirePermissionOrRedirect(PERMISSIONS.TABLES_MANAGE, "/staff");
  const resolvedSearchParams = await searchParams;
  const { page, pageSize, skip, take } = parsePaginationParams(
    resolvedSearchParams,
    { pageSize: 10 },
  );

  const [tables, total] = await prisma.$transaction([
    prisma.diningTable.findMany({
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
    prisma.diningTable.count(),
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
      <TablesBoard tables={serialized} />
      <PaginationControls
        meta={meta}
        pathname="/staff/tables"
        searchParams={resolvedSearchParams}
        itemLabel="tables"
      />
    </div>
  );
}
