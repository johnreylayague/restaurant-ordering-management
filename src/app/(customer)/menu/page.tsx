import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getCurrentActor } from "@/features/authentication/services/rbac";
import { listActiveCategoriesWithProducts } from "@/features/menu/services/menu.service";
import { CustomerMenuClient } from "@/features/menu/components/customer-menu-client";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = {
  title: "Menu | Kusina Central",
  description: "Browse Filipino dishes, customize variants and add-ons, and order online.",
};

export default async function CustomerMenuPage() {
  const [categories, actor, openSessions] = await Promise.all([
    listActiveCategoriesWithProducts(),
    getCurrentActor(),
    prisma.diningSession.findMany({
      where: { status: "OPEN" },
      include: { diningTable: { select: { tableNumber: true } } },
      orderBy: { openedAt: "asc" },
    }),
  ]);

  let savedAddresses: { id: number; label: string; summary: string }[] = [];
  if (actor) {
    const profile = await prisma.customerProfile.findUnique({
      where: { userId: actor.userId },
      include: { addresses: { orderBy: { isDefault: "desc" } } },
    });
    savedAddresses =
      profile?.addresses.map((a) => ({
        id: a.id,
        label: a.label,
        summary: `${a.street}, ${a.barangay}, ${a.city}`,
      })) ?? [];
  }

  const serializedCategories = categories.map((cat) => ({
    id: cat.id,
    name: cat.name,
    description: cat.description,
    products: cat.products.map((p) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      basePrice: Number(p.basePrice),
      prepTimeMinutes: p.prepTimeMinutes,
      variants: p.variants.map((v) => ({
        id: v.id,
        name: v.name,
        priceDelta: Number(v.priceDelta),
      })),
      addonGroups: p.addonGroups.map((pag) => ({
        id: pag.addonGroup.id,
        name: pag.addonGroup.name,
        minSelect: pag.addonGroup.minSelect,
        maxSelect: pag.addonGroup.maxSelect,
        isRequired: pag.addonGroup.isRequired,
        addons: pag.addonGroup.addons.map((a) => ({
          id: a.id,
          name: a.name,
          price: Number(a.price),
        })),
      })),
    })),
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Our Menu"
        description="Freshly prepared dishes with transparent PHP pricing."
      />
      <CustomerMenuClient
        categories={serializedCategories}
        isSignedIn={Boolean(actor)}
        savedAddresses={savedAddresses}
        openSessions={openSessions.map((s) => ({
          id: s.id,
          tableNumber: s.diningTable.tableNumber,
        }))}
      />
    </div>
  );
}
