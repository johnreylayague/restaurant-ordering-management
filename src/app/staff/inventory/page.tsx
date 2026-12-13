import { prisma } from "@/lib/prisma";
import { PERMISSIONS } from "@/features/authentication/constants/permissions";
import { requirePermissionOrRedirect } from "@/features/authentication/services/rbac";
import { PageHeader } from "@/components/shared/page-header";
import { InventoryManager } from "@/features/inventory/components/inventory-manager";
import { PaginationControls } from "@/components/shared/pagination-controls";
import {
  buildPaginatedResult,
  parsePaginationParams,
} from "@/lib/pagination";

interface AdminInventoryPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminInventoryPage({
  searchParams,
}: AdminInventoryPageProps) {
  await requirePermissionOrRedirect(PERMISSIONS.INVENTORY_VIEW, "/staff");
  const resolvedSearchParams = await searchParams;
  const { page, pageSize, skip, take } = parsePaginationParams(
    resolvedSearchParams,
    { pageSize: 10 },
  );

  const [items, total] = await prisma.$transaction([
    prisma.inventoryItem.findMany({
      orderBy: [{ name: "asc" }, { id: "asc" }],
      skip,
      take,
    }),
    prisma.inventoryItem.count(),
  ]);

  const { meta } = buildPaginatedResult(items, total, { page, pageSize });

  const serialized = items.map((i) => ({
    id: i.id,
    name: i.name,
    sku: i.sku,
    unit: i.unit,
    currentStock: Number(i.currentStock),
    reservedStock: Number(i.reservedStock),
    reorderThreshold: Number(i.reorderLevel),
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory & Stock"
        description="Track ingredients, reserved stock from active orders, and manual restock adjustments."
      />
      <InventoryManager items={serialized} />
      <PaginationControls
        meta={meta}
        pathname="/staff/inventory"
        searchParams={resolvedSearchParams}
        itemLabel="inventory items"
      />
    </div>
  );
}
