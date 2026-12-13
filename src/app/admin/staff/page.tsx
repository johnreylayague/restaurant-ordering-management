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
import { PaginationControls } from "@/components/shared/pagination-controls";
import {
  buildPaginatedResult,
  parsePaginationParams,
} from "@/lib/pagination";

interface AdminStaffPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminStaffPage({
  searchParams,
}: AdminStaffPageProps) {
  await requirePermissionOrRedirect(PERMISSIONS.STAFF_MANAGE, "/admin");
  const resolvedSearchParams = await searchParams;
  const { page, pageSize, skip, take } = parsePaginationParams(
    resolvedSearchParams,
    { pageSize: 10 },
  );

  const [users, total] = await prisma.$transaction([
    prisma.user.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip,
      take,
      include: {
        userRoles: {
          include: { role: { select: { name: true, slug: true } } },
        },
      },
    }),
    prisma.user.count(),
  ]);

  const { meta } = buildPaginatedResult(users, total, { page, pageSize });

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
          <PaginationControls
            meta={meta}
            pathname="/admin/staff"
            searchParams={resolvedSearchParams}
            itemLabel="staff members"
            className="mt-4"
          />
        </CardContent>
      </Card>
    </div>
  );
}
