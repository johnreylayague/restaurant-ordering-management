import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { PERMISSIONS } from "@/features/authentication/constants/permissions";
import { requirePermissionOrRedirect } from "@/features/authentication/services/rbac";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { TableToolbar } from "@/components/shared/table-toolbar";
import {
  buildPaginatedResult,
  getQueryParam,
  parsePaginationParams,
} from "@/lib/pagination";

interface AdminCustomersPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminCustomersPage({
  searchParams,
}: AdminCustomersPageProps) {
  await requirePermissionOrRedirect(PERMISSIONS.CUSTOMERS_VIEW, "/staff");
  const resolvedSearchParams = await searchParams;
  const { page, pageSize, skip, take } = parsePaginationParams(
    resolvedSearchParams,
    { pageSize: 10 },
  );
  const q = getQueryParam(resolvedSearchParams, "q");
  const ordersFilter = getQueryParam(resolvedSearchParams, "orders");

  const where: Prisma.CustomerProfileWhereInput = {};
  if (q) {
    where.OR = [
      { fullName: { contains: q } },
      { user: { name: { contains: q } } },
      { user: { email: { contains: q } } },
    ];
  }
  if (ordersFilter === "WITH_ORDERS") {
    where.orders = { some: {} };
  } else if (ordersFilter === "NO_ORDERS") {
    where.orders = { none: {} };
  }

  const [customers, total] = await prisma.$transaction([
    prisma.customerProfile.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip,
      take,
      include: {
        user: { select: { name: true, email: true } },
        _count: { select: { orders: true, addresses: true } },
      },
    }),
    prisma.customerProfile.count({ where }),
  ]);

  const { meta } = buildPaginatedResult(customers, total, { page, pageSize });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers"
        description="Registered customer accounts, saved addresses, and order counts."
      />
      <Card>
        <CardContent className="space-y-4 pt-6">
          <TableToolbar
            searchPlaceholder="Search by customer name or email..."
            searchAriaLabel="Search customers"
            filters={[
              {
                key: "orders",
                label: "Order Activity",
                allLabel: "All Customers",
                options: [
                  { value: "WITH_ORDERS", label: "With Orders" },
                  { value: "NO_ORDERS", label: "No Orders Yet" },
                ],
              },
            ]}
          />
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Saved Addresses</TableHead>
                <TableHead>Total Orders</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {customers.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="py-8 text-center text-sm text-muted-foreground"
                  >
                    No matching customers found.
                  </TableCell>
                </TableRow>
              ) : (
                customers.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium">
                      {c.user?.name ?? c.fullName}
                    </TableCell>
                    <TableCell>{c.user?.email ?? "—"}</TableCell>
                    <TableCell>{c._count.addresses}</TableCell>
                    <TableCell>{c._count.orders}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
          <PaginationControls
            meta={meta}
            pathname="/staff/customers"
            searchParams={resolvedSearchParams}
            itemLabel="customers"
          />
        </CardContent>
      </Card>
    </div>
  );
}
