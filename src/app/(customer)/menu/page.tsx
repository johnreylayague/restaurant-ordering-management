import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import {
  getCurrentUserAccess,
  requireActivePage,
} from "@/features/authentication/services/access-control.service";
import { listActiveCategoriesWithProducts } from "@/features/menu/services/menu.service";
import { CustomerMenuClient } from "@/features/menu/components/customer-menu-client";
import { PageHeader } from "@/components/shared/page-header";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { TableToolbar } from "@/components/shared/table-toolbar";
import {
  buildPaginatedResult,
  getQueryParam,
  parsePaginationParams,
} from "@/lib/pagination";

export const metadata: Metadata = {
  title: "Menu | Kusina Central",
  description:
    "Browse Filipino dishes, customize variants and add-ons, and order online.",
};

interface CustomerMenuPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function CustomerMenuPage({
  searchParams,
}: CustomerMenuPageProps) {
  await requireActivePage("/menu");
  const resolvedSearchParams = await searchParams;
  const { page, pageSize, skip, take } = parsePaginationParams(
    resolvedSearchParams,
    { pageSize: 12 },
  );
  const q = getQueryParam(resolvedSearchParams, "q").toLowerCase();
  const categoryParam = getQueryParam(resolvedSearchParams, "category");

  const [categories, userAccess, openSessions] = await Promise.all([
    listActiveCategoriesWithProducts(),
    getCurrentUserAccess(),
    prisma.diningSession.findMany({
      where: { status: "OPEN" },
      include: { diningTable: { select: { tableNumber: true } } },
      orderBy: { openedAt: "asc" },
    }),
  ]);

  let savedAddresses: { id: number; label: string; summary: string }[] = [];
  if (userAccess) {
    const profile = await prisma.customerProfile.findUnique({
      where: { userId: userAccess.userId },
      include: { addresses: { orderBy: { isDefault: "desc" } } },
    });
    savedAddresses =
      profile?.addresses.map((a) => ({
        id: a.id,
        label: a.label,
        summary: `${a.street}, ${a.barangay}, ${a.city}`,
      })) ?? [];
  }

  // Filter categories and products by search query and category filter
  const flatProducts = categories
    .filter((cat) => !categoryParam || String(cat.id) === categoryParam)
    .flatMap((cat) =>
      cat.products
        .filter((p) => {
          if (!q) return true;
          return (
            p.name.toLowerCase().includes(q) ||
            (p.description?.toLowerCase().includes(q) ?? false) ||
            cat.name.toLowerCase().includes(q)
          );
        })
        .map((p) => ({ cat, product: p })),
    );

  const pagedEntries = flatProducts.slice(skip, skip + take);
  const { meta } = buildPaginatedResult(pagedEntries, flatProducts.length, {
    page,
    pageSize,
  });

  // Regroup paged products by category preserving category order
  const groupedMap = new Map<
    number,
    {
      id: number;
      name: string;
      description: string | null;
      products: {
        id: number;
        name: string;
        description: string | null;
        basePrice: number;
        prepTimeMinutes: number;
        variants: { id: number; name: string; priceDelta: number }[];
        addonGroups: {
          id: number;
          name: string;
          minSelect: number;
          maxSelect: number;
          isRequired: boolean;
          addons: { id: number; name: string; price: number }[];
        }[];
      }[];
    }
  >();

  for (const { cat, product: p } of pagedEntries) {
    let entry = groupedMap.get(cat.id);
    if (!entry) {
      entry = {
        id: cat.id,
        name: cat.name,
        description: cat.description,
        products: [],
      };
      groupedMap.set(cat.id, entry);
    }
    entry.products.push({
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
    });
  }

  const serializedCategories = Array.from(groupedMap.values());

  return (
    <div className="space-y-6">
      <PageHeader
        title="Our Menu"
        description="Freshly prepared dishes with transparent PHP pricing."
      />
      <TableToolbar
        searchPlaceholder="Search dishes by name or description..."
        searchAriaLabel="Search menu dishes"
        filters={[
          {
            key: "category",
            label: "Category",
            allLabel: "All Categories",
            options: categories.map((c) => ({
              value: String(c.id),
              label: c.name,
            })),
          },
        ]}
      />
      <CustomerMenuClient
        categories={serializedCategories}
        hasActiveFilters={Boolean(q || categoryParam)}
        isSignedIn={Boolean(userAccess)}
        savedAddresses={savedAddresses}
        openSessions={openSessions.map((s) => ({
          id: s.id,
          tableNumber: s.diningTable.tableNumber,
        }))}
      />
      <PaginationControls
        meta={meta}
        pathname="/menu"
        searchParams={resolvedSearchParams}
        itemLabel="dishes"
      />
    </div>
  );
}
