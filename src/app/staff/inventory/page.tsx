import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { PERMISSIONS } from "@/features/authentication/constants/permissions.constants";
import { requirePermissionOrRedirect } from "@/features/authentication/services/access-control.service";
import { PageHeader } from "@/components/shared/page-header";
import { InventoryManager } from "@/features/inventory/components/inventory-manager";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { TableToolbar } from "@/components/shared/table-toolbar";
import {
  buildPaginatedResult,
  getQueryParam,
  parsePaginationParams,
} from "@/lib/pagination";

const INVENTORY_UNITS = ["G", "KG", "ML", "L", "PCS"] as const;

interface StaffInventoryPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function StaffInventoryPage({
  searchParams,
}: StaffInventoryPageProps) {
  await requirePermissionOrRedirect(
    PERMISSIONS.INVENTORY_VIEW,
    "/staff/inventory",
  );
  const resolvedSearchParams = await searchParams;
  const { page, pageSize, skip, take } = parsePaginationParams(
    resolvedSearchParams,
    { pageSize: 10 },
  );
  const q = getQueryParam(resolvedSearchParams, "q");
  const unitParam = getQueryParam(resolvedSearchParams, "unit");
  const stockParam = getQueryParam(resolvedSearchParams, "stock");

  const where: Prisma.InventoryItemWhereInput = {};
  if (q) {
    where.OR = [
      { name: { contains: q } },
      { sku: { contains: q } },
    ];
  }
  if ((INVENTORY_UNITS as readonly string[]).includes(unitParam)) {
    where.unit = unitParam;
  }

  let items: Awaited<ReturnType<typeof prisma.inventoryItem.findMany>>;
  let total: number;

  if (stockParam === "LOW" || stockParam === "OK") {
    const allMatching = await prisma.inventoryItem.findMany({
      where,
      orderBy: [{ name: "asc" }, { id: "asc" }],
    });
    const filtered = allMatching.filter((i) => {
      const available = Number(i.currentStock) - Number(i.reservedStock);
      const isLow = available <= Number(i.reorderLevel);
      return stockParam === "LOW" ? isLow : !isLow;
    });
    total = filtered.length;
    items = filtered.slice(skip, skip + take);
  } else {
    [items, total] = await prisma.$transaction([
      prisma.inventoryItem.findMany({
        where,
        orderBy: [{ name: "asc" }, { id: "asc" }],
        skip,
        take,
      }),
      prisma.inventoryItem.count({ where }),
    ]);
  }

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
      <TableToolbar
        searchPlaceholder="Search by ingredient name or SKU..."
        searchAriaLabel="Search inventory items"
        filters={[
          {
            key: "unit",
            label: "Unit",
            allLabel: "All Units",
            options: INVENTORY_UNITS.map((u) => ({ value: u, label: u })),
          },
          {
            key: "stock",
            label: "Stock Status",
            allLabel: "All Stock Levels",
            options: [
              { value: "LOW", label: "Low Stock" },
              { value: "OK", label: "In Stock" },
            ],
          },
        ]}
      />
      <InventoryManager
        items={serialized}
        hasActiveFilters={Boolean(q || unitParam || stockParam)}
      />
      <PaginationControls
        meta={meta}
        pathname="/staff/inventory"
        searchParams={resolvedSearchParams}
        itemLabel="inventory items"
      />
    </div>
  );
}
