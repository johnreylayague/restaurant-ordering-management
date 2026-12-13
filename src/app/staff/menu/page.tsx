import { PERMISSIONS } from "@/features/authentication/constants/permissions";
import { requirePermissionOrRedirect } from "@/features/authentication/services/rbac";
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
import {
  buildPaginatedResult,
  parsePaginationParams,
} from "@/lib/pagination";

interface AdminMenuPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminMenuPage({
  searchParams,
}: AdminMenuPageProps) {
  await requirePermissionOrRedirect(PERMISSIONS.MENU_MANAGE, "/staff");
  const resolvedSearchParams = await searchParams;
  const { page, pageSize, skip, take } = parsePaginationParams(
    resolvedSearchParams,
    { pageSize: 10 },
  );
  const { categories, products, addonGroups } = await listAllCatalogForAdmin();

  const pagedProducts = products.slice(skip, skip + take);
  const { meta } = buildPaginatedResult(pagedProducts, products.length, {
    page,
    pageSize,
  });

  const serializedProducts = pagedProducts.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    basePrice: Number(p.basePrice),
    isAvailable: p.isAvailable,
    isFeatured: p.isFeatured,
    prepTimeMinutes: p.prepTimeMinutes,
    category: p.category,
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
