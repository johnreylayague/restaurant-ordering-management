import { prisma } from "@/lib/prisma";
import { PERMISSIONS } from "@/features/authentication/constants/permissions";
import { requirePermissionOrRedirect } from "@/features/authentication/services/rbac";
import { PageHeader } from "@/components/shared/page-header";
import { PosWorkspace } from "@/features/orders/components/pos-workspace";

export default async function PosPage() {
  await requirePermissionOrRedirect(PERMISSIONS.POS_ACCESS, "/staff");

  const [products, openSessions] = await Promise.all([
    prisma.product.findMany({
      where: { isAvailable: true },
      orderBy: [{ name: "asc" }],
      include: { category: { select: { name: true } } },
    }),
    prisma.diningSession.findMany({
      where: { status: "OPEN" },
      include: { diningTable: { select: { tableNumber: true } } },
      orderBy: { openedAt: "asc" },
    }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Point of Sale (POS)"
        description="High-speed order entry for walk-in, phone, and dine-in guests."
      />
      <PosWorkspace
        products={products.map((p) => ({
          id: p.id,
          name: p.name,
          categoryName: p.category.name,
          basePrice: Number(p.basePrice),
        }))}
        openSessions={openSessions.map((s) => ({
          id: s.id,
          tableNumber: s.diningTable.tableNumber,
          guestCount: s.guestCount,
        }))}
      />
    </div>
  );
}
