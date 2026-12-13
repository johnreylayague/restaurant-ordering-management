import { prisma } from "@/lib/prisma";
import { PERMISSIONS } from "@/features/authentication/constants/permissions";
import { requirePermissionOrRedirect } from "@/features/authentication/services/rbac";
import { PageHeader } from "@/components/shared/page-header";
import { TablesBoard } from "@/features/tables/components/tables-board";

export default async function AdminTablesPage() {
  await requirePermissionOrRedirect(PERMISSIONS.TABLES_MANAGE, "/staff");

  const tables = await prisma.diningTable.findMany({
    orderBy: { tableNumber: "asc" },
    include: {
      sessions: {
        where: { status: "OPEN" },
        take: 1,
      },
    },
  });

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
    </div>
  );
}
