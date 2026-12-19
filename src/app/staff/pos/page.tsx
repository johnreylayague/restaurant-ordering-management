import type { Metadata } from "next";
import { getRouteMetadata } from "@/features/seo/services/seo.service";
import { PERMISSIONS } from "@/features/authentication/constants/permissions.constants";
import { requirePermissionOrRedirect } from "@/features/authentication/services/access-control.service";
import { getPosWorkspaceData } from "@/features/orders/services/pos-workspace.service";
import { PageHeader } from "@/components/shared/page-header";
import { PosWorkspace } from "@/features/orders/components/pos-workspace";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { TableToolbar } from "@/components/shared/table-toolbar";
import {
  buildPaginatedResult,
  getQueryParam,
  parsePaginationParams,
} from "@/lib/pagination";

interface PosPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata(): Promise<Metadata> {
  return getRouteMetadata("/staff/pos");
}

export default async function PosPage({ searchParams }: PosPageProps) {
  await requirePermissionOrRedirect(PERMISSIONS.POS_VIEW, "/staff/pos");
  const resolvedSearchParams = await searchParams;
  const { page, pageSize, skip, take } = parsePaginationParams(
    resolvedSearchParams,
    { pageSize: 12 },
  );
  const q = getQueryParam(resolvedSearchParams, "q");
  const categoryParam = getQueryParam(resolvedSearchParams, "category");
  const categoryId = /^\d+$/.test(categoryParam) ? Number(categoryParam) : null;

  const { categories, products, totalProducts, openSessions } =
    await getPosWorkspaceData({
      search: q || undefined,
      categoryId,
      skip,
      take,
    });

  const { meta } = buildPaginatedResult(products, totalProducts, {
    page,
    pageSize,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Point of Sale (POS)"
        description="High-speed order entry for walk-in, phone, and dine-in guests."
      />
      <TableToolbar
        searchPlaceholder="Search available products..."
        searchAriaLabel="Search POS products"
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
      <PosWorkspace
        hasActiveFilters={Boolean(q || categoryParam)}
        products={products}
        openSessions={openSessions}
        pagination={
          <PaginationControls
            meta={meta}
            pathname="/staff/pos"
            searchParams={resolvedSearchParams}
            itemLabel="products"
          />
        }
      />
    </div>
  );
}
