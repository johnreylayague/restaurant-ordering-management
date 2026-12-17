import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { LuSearchX, LuUsers } from "react-icons/lu";
import { prisma } from "@/lib/prisma";
import { PERMISSIONS } from "@/features/authentication/constants/permissions.constants";
import { requirePermissionOrRedirect } from "@/features/authentication/services/access-control.service";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { buttonVariants } from "@/components/ui/button";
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

interface StaffCustomersPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function StaffCustomersPage({
  searchParams,
}: StaffCustomersPageProps) {
  await requirePermissionOrRedirect(
    PERMISSIONS.CUSTOMERS_VIEW,
    "/staff/customers",
  );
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
                  <TableCell colSpan={4} className="p-4">
                    <EmptyState
                      className="border-0 bg-transparent py-8"
                      icon={
                        q || ordersFilter ? (
                          <LuSearchX className="h-6 w-6" />
                        ) : (
                          <LuUsers className="h-6 w-6" />
                        )
                      }
                      title={
                        q || ordersFilter
                          ? "No matching customers"
                          : "No customers yet"
                      }
                      description={
                        q || ordersFilter
                          ? "No customers match your current search or order filter."
                          : "Registered customers will appear here once they sign up."
                      }
                      action={
                        q || ordersFilter ? (
                          <Link
                            href="/staff/customers"
                            className={buttonVariants({ variant: "outline" })}
                          >
                            Clear filters
                          </Link>
                        ) : undefined
                      }
                    />
                  </TableCell>
                </TableRow>
              ) : (
                customers.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium">
                      {c.user?.name ?? c.fullName}
                    </TableCell>
                    <TableCell>{c.user?.email ?? "â€”"}</TableCell>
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
