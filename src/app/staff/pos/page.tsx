import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { PERMISSIONS } from "@/features/authentication/constants/permissions";
import { requirePermissionOrRedirect } from "@/features/authentication/services/rbac";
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

export default async function PosPage({ searchParams }: PosPageProps) {
  await requirePermissionOrRedirect(
    PERMISSIONS.POS_ACCESS,
    "/403",
    "/sign-in",
    "/staff/pos",
  );
  const resolvedSearchParams = await searchParams;
  const { page, pageSize, skip, take } = parsePaginationParams(
    resolvedSearchParams,
    { pageSize: 12 },
  );
  const q = getQueryParam(resolvedSearchParams, "q");
  const categoryParam = getQueryParam(resolvedSearchParams, "category");
  const categoryId = /^\d+$/.test(categoryParam) ? Number(categoryParam) : null;

  const productWhere: Prisma.ProductWhereInput = { isAvailable: true };
  if (q) {
    productWhere.OR = [
      { name: { contains: q } },
      { category: { name: { contains: q } } },
    ];
  }
  if (categoryId !== null) {
    productWhere.categoryId = categoryId;
  }

  const [categories, [products, totalProducts], openSessions] =
    await Promise.all([
      prisma.category.findMany({
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        select: { id: true, name: true },
      }),
      prisma.$transaction([
        prisma.product.findMany({
          where: productWhere,
          orderBy: [{ name: "asc" }, { id: "asc" }],
          skip,
          take,
          include: { category: { select: { name: true } } },
        }),
        prisma.product.count({ where: productWhere }),
      ]),
      prisma.diningSession.findMany({
        where: { status: "OPEN" },
        include: { diningTable: { select: { tableNumber: true } } },
        orderBy: { openedAt: "asc" },
      }),
    ]);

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
