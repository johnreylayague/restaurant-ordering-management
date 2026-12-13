import { prisma } from "@/lib/prisma";
import { PERMISSIONS } from "@/features/authentication/constants/permissions";
import { requirePermissionOrRedirect } from "@/features/authentication/services/rbac";
import { PageHeader } from "@/components/shared/page-header";
import { KdsBoard } from "@/features/orders/components/kds-board";

export default async function KdsPage() {
  await requirePermissionOrRedirect(PERMISSIONS.KDS_ACCESS, "/");

  const orders = await prisma.order.findMany({
    where: { status: { in: ["ACCEPTED", "PREPARING", "READY"] } },
    orderBy: { createdAt: "asc" },
    include: { items: true },
  });

  const tickets = orders.map((o) => ({
    id: o.id,
    orderNumber: o.orderNumber,
    status: o.status,
    fulfillmentType: o.fulfillmentType,
    notes: o.notes,
    items: o.items.map((i) => ({
      id: i.id,
      quantity: i.quantity,
      name: i.productNameSnapshot,
      variant: i.variantNameSnapshot,
      specialInstructions: i.specialInstructions,
    })),
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kitchen Display System (KDS)"
        description="Dedicated real-time preparation queue for kitchen staff."
      />
      <KdsBoard tickets={tickets} />
    </div>
  );
}
