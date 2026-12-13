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
import { StatusBadge } from "@/components/shared/status-badge";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { TableToolbar } from "@/components/shared/table-toolbar";
import {
  buildPaginatedResult,
  getQueryParam,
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
  const q = getQueryParam(resolvedSearchParams, "q");
  const roleFilter = getQueryParam(resolvedSearchParams, "role");

  const where: Prisma.UserWhereInput = {};
  if (q) {
    where.OR = [
      { name: { contains: q } },
      { email: { contains: q } },
    ];
  }
  if (roleFilter === "CUSTOMER") {
    where.userRoles = { none: {} };
  } else if (roleFilter) {
    where.userRoles = { some: { role: { slug: roleFilter } } };
  }

  const [roles, [users, total]] = await Promise.all([
    prisma.role.findMany({
      orderBy: { name: "asc" },
      select: { slug: true, name: true },
    }),
    prisma.$transaction([
      prisma.user.findMany({
        where,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        skip,
        take,
        include: {
          userRoles: {
            include: { role: { select: { name: true, slug: true } } },
          },
        },
      }),
      prisma.user.count({ where }),
    ]),
  ]);

  const { meta } = buildPaginatedResult(users, total, { page, pageSize });

  const roleOptions = [
    ...roles.map((r) => ({ value: r.slug, label: r.name })),
    { value: "CUSTOMER", label: "Customer (No Staff Role)" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Staff & RBAC"
        description="View user accounts and assigned role-based access permissions."
      />
      <Card>
        <CardContent className="space-y-4 pt-6">
          <TableToolbar
            searchPlaceholder="Search by name or email..."
            searchAriaLabel="Search staff members"
            filters={[
              {
                key: "role",
                label: "Role",
                allLabel: "All Roles",
                options: roleOptions,
              },
            ]}
          />
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Assigned Roles</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={3}
                    className="py-8 text-center text-sm text-muted-foreground"
                  >
                    No matching staff members found.
                  </TableCell>
                </TableRow>
              ) : (
                users.map((u) => (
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
                ))
              )}
            </TableBody>
          </Table>
          <PaginationControls
            meta={meta}
            pathname="/admin/staff"
            searchParams={resolvedSearchParams}
            itemLabel="staff members"
          />
        </CardContent>
      </Card>
    </div>
  );
}
