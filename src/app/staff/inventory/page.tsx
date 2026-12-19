import type { Metadata } from "next";
import { getRouteMetadata } from "@/features/seo/services/seo.service";
import { PERMISSIONS } from "@/features/authentication/constants/permissions.constants";
import { requirePermissionOrRedirect } from "@/features/authentication/services/access-control.service";
import { listInventoryItems } from "@/features/inventory/services/inventory-list.service";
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

export async function generateMetadata(): Promise<Metadata> {
  return getRouteMetadata("/staff/inventory");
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

  const unit = (INVENTORY_UNITS as readonly string[]).includes(unitParam)
    ? unitParam
    : undefined;

  const { items: serialized, total } = await listInventoryItems({
    search: q || undefined,
    unit,
    stockStatus: stockParam || undefined,
    skip,
    take,
  });

  const { meta } = buildPaginatedResult(serialized, total, { page, pageSize });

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
