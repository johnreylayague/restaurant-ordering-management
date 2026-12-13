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
import { StatusBadge } from "@/components/shared/status-badge";

export default async function AdminStaffPage() {
  await requirePermissionOrRedirect(PERMISSIONS.STAFF_MANAGE, "/admin");

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      userRoles: {
        include: { role: { select: { name: true, slug: true } } },
      },
    },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Staff & RBAC"
        description="View user accounts and assigned role-based access permissions."
      />
      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Assigned Roles</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((u) => (
                <TableRow key={u.id}>
                  <TableCell className="font-medium">{u.name}</TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1.5">
                      {u.userRoles.length === 0 ? (
                        <StatusBadge status="pending" label="Customer" />
                      ) : (
                        u.userRoles.map((ur) => (
                          <StatusBadge
                            key={ur.roleId}
                            status="success"
                            label={ur.role.name}
                          />
                        ))
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
