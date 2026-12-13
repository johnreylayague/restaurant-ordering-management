import { prisma } from "@/lib/prisma";
import { PERMISSIONS } from "@/features/authentication/constants/permissions";
import { requirePermissionOrRedirect } from "@/features/authentication/services/rbac";
import { PageHeader } from "@/components/shared/page-header";
import { InventoryManager } from "@/features/inventory/components/inventory-manager";

export default async function AdminInventoryPage() {
  await requirePermissionOrRedirect(PERMISSIONS.INVENTORY_VIEW, "/staff");

  const items = await prisma.inventoryItem.findMany({
    orderBy: { name: "asc" },
  });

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
    </div>
  );
}
