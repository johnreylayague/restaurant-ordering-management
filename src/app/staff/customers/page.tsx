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

export default async function AdminCustomersPage() {
  await requirePermissionOrRedirect(PERMISSIONS.CUSTOMERS_VIEW, "/staff");

  const customers = await prisma.customerProfile.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      user: { select: { name: true, email: true } },
      _count: { select: { orders: true, addresses: true } },
    },
  });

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
        </CardContent>
      </Card>
    </div>
  );
}
