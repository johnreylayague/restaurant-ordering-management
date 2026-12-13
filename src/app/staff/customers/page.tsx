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
import {
  buildPaginatedResult,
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

  const [customers, total] = await prisma.$transaction([
    prisma.customerProfile.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip,
      take,
      include: {
        user: { select: { name: true, email: true } },
        _count: { select: { orders: true, addresses: true } },
      },
    }),
    prisma.customerProfile.count(),
  ]);

  const { meta } = buildPaginatedResult(customers, total, { page, pageSize });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers"
        description="Registered customer accounts, saved addresses, and order counts."
      />
      <Card>
        <CardContent className="pt-6">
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
              {customers.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">
                    {c.user?.name ?? c.fullName}
                  </TableCell>
                  <TableCell>{c.user?.email ?? "—"}</TableCell>
                  <TableCell>{c._count.addresses}</TableCell>
                  <TableCell>{c._count.orders}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <PaginationControls
            meta={meta}
            pathname="/staff/customers"
            searchParams={resolvedSearchParams}
            itemLabel="customers"
            className="mt-4"
          />
        </CardContent>
      </Card>
    </div>
  );
}
