import type { Metadata } from "next";
import { getRouteMetadata } from "@/features/seo/services/seo.service";
import { PERMISSIONS } from "@/features/authentication/constants/permissions.constants";
import { requirePermissionOrRedirect } from "@/features/authentication/services/access-control.service";
import { listAllCatalogForAdmin } from "@/features/menu/services/menu.service";
import { AdminMenuManager } from "@/features/menu/components/admin-menu-manager";
import { PageHeader } from "@/components/shared/page-header";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { TableToolbar } from "@/components/shared/table-toolbar";
import {
  buildPaginatedResult,
  getQueryParam,
  parsePaginationParams,
} from "@/lib/pagination";

interface StaffMenuPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata(): Promise<Metadata> {
  return getRouteMetadata("/staff/menu");
}

export default async function StaffMenuPage({
  searchParams,
}: StaffMenuPageProps) {
  await requirePermissionOrRedirect(PERMISSIONS.MENU_VIEW, "/staff/menu");
  const resolvedSearchParams = await searchParams;
  const { page, pageSize, skip, take } = parsePaginationParams(
    resolvedSearchParams,
    { pageSize: 10 },
  );
  const q = getQueryParam(resolvedSearchParams, "q").toLowerCase();
  const categoryParam = getQueryParam(resolvedSearchParams, "category");
  const availabilityParam = getQueryParam(resolvedSearchParams, "availability");

  const { categories, products, addonGroups } = await listAllCatalogForAdmin();

  const filteredProducts = products.filter((p) => {
    if (categoryParam && String(p.category.id) !== categoryParam) return false;
    if (availabilityParam === "AVAILABLE" && !p.isAvailable) return false;
    if (availabilityParam === "UNAVAILABLE" && p.isAvailable) return false;
    if (
      q &&
      !p.name.toLowerCase().includes(q) &&
      !p.slug.toLowerCase().includes(q) &&
      !p.category.name.toLowerCase().includes(q)
    ) {
      return false;
    }
    return true;
  });

  const pagedProducts = filteredProducts.slice(skip, skip + take);
  const { meta } = buildPaginatedResult(pagedProducts, filteredProducts.length, {
    page,
    pageSize,
  });

  const serializedProducts = pagedProducts.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description,
    imageUrl: p.imageUrl,
    basePrice: Number(p.basePrice),
    isAvailable: p.isAvailable,
    isFeatured: p.isFeatured,
    prepTimeMinutes: p.prepTimeMinutes,
    category: p.category,
    images: p.images.map((img) => ({
      id: img.id,
      imageUrl: img.imageUrl,
      publicId: img.publicId,
      isPrimary: img.isPrimary,
      sortOrder: img.sortOrder,
    })),
    variants: p.variants.map((v) => ({
      id: v.id,
      name: v.name,
      priceDelta: Number(v.priceDelta),
      isAvailable: v.isAvailable,
    })),
  }));

  const serializedAddonGroups = addonGroups.map((g) => ({
    id: g.id,
    name: g.name,
    minSelect: g.minSelect,
    maxSelect: g.maxSelect,
    isRequired: g.isRequired,
    addons: g.addons.map((a) => ({
      id: a.id,
      name: a.name,
      price: Number(a.price),
      isAvailable: a.isAvailable,
    })),
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Menu & Catalog"
        description="Manage food categories, products, variants, add-on groups, and availability."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Categories</CardDescription>
            <CardTitle className="font-mono text-2xl tabular-nums">
              {categories.length}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Products</CardDescription>
            <CardTitle className="font-mono text-2xl tabular-nums">
              {products.length}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Add-on Groups</CardDescription>
            <CardTitle className="font-mono text-2xl tabular-nums">
              {addonGroups.length}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <TableToolbar
        searchPlaceholder="Search products by name, slug, or category..."
        searchAriaLabel="Search menu products"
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
          {
            key: "availability",
            label: "Availability",
            allLabel: "All Availability",
            options: [
              { value: "AVAILABLE", label: "Available" },
              { value: "UNAVAILABLE", label: "Unavailable" },
            ],
          },
        ]}
      />

      <AdminMenuManager
        categories={categories}
        products={serializedProducts}
        addonGroups={serializedAddonGroups}
      />

      <PaginationControls
        meta={meta}
        pathname="/staff/menu"
        searchParams={resolvedSearchParams}
        itemLabel="products"
      />
    </div>
  );
}
