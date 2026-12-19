import type { Metadata } from "next";
import { getRouteMetadata } from "@/features/seo/services/seo.service";
import Link from "next/link";
import { LuSearchX, LuUsers } from "react-icons/lu";
import { PERMISSIONS } from "@/features/authentication/constants/permissions.constants";
import { requirePermissionOrRedirect } from "@/features/authentication/services/access-control.service";
import { UNASSIGNED_ROLE_FILTER } from "@/features/rbac/constants/rbac.constants";
import { listStaffUsersWithRoles } from "@/features/rbac/services/staff-users.service";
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

export async function generateMetadata(): Promise<Metadata> {
  return getRouteMetadata("/admin/staff");
}

export default async function AdminStaffPage({
  searchParams,
}: AdminStaffPageProps) {
  await requirePermissionOrRedirect(PERMISSIONS.STAFF_VIEW, "/admin/staff");
  const resolvedSearchParams = await searchParams;
  const { page, pageSize, skip, take } = parsePaginationParams(
    resolvedSearchParams,
    { pageSize: 10 },
  );
  const q = getQueryParam(resolvedSearchParams, "q");
  const roleFilter = getQueryParam(resolvedSearchParams, "role");

  const { roles, users, total } = await listStaffUsersWithRoles({
    search: q || undefined,
    roleFilter: roleFilter || undefined,
    skip,
    take,
  });

  const { meta } = buildPaginatedResult(users, total, { page, pageSize });

  const roleOptions = [
    ...roles.map((r) => ({ value: r.slug, label: r.name })),
    { value: UNASSIGNED_ROLE_FILTER, label: "Unassigned (No Roles)" },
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
            searchPlaceholder="Search by name, email, or phone..."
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
                <TableHead>Phone</TableHead>
                <TableHead>Assigned Roles</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="p-4">
                    <EmptyState
                      className="border-0 bg-transparent py-8"
                      icon={
                        q || roleFilter ? (
                          <LuSearchX className="h-6 w-6" />
                        ) : (
                          <LuUsers className="h-6 w-6" />
                        )
                      }
                      title={
                        q || roleFilter
                          ? "No matching staff members"
                          : "No staff members yet"
                      }
                      description={
                        q || roleFilter
                          ? "No staff accounts match your current search or role filter."
                          : "Staff accounts will appear here once created."
                      }
                      action={
                        q || roleFilter ? (
                          <Link
                            href="/admin/staff"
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
                users.map((u) => {
                  const roleMap = new Map<number, { id: number; name: string }>();
                  for (const ur of u.userRoles) {
                    roleMap.set(ur.role.id, { id: ur.role.id, name: ur.role.name });
                  }
                  for (const ug of u.userGroups) {
                    for (const gr of ug.group.groupRoles) {
                      roleMap.set(gr.role.id, { id: gr.role.id, name: gr.role.name });
                    }
                  }
                  const effectiveRoles = Array.from(roleMap.values());
                  return (
                    <TableRow key={u.id}>
                      <TableCell className="font-medium">{u.name}</TableCell>
                      <TableCell>{u.email}</TableCell>
                      <TableCell>
                        {u.userProfile?.phone ?? u.customerProfile?.phone ?? "—"}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1.5">
                          {effectiveRoles.length === 0 ? (
                            <StatusBadge status="pending" label="No Roles" />
                          ) : (
                            effectiveRoles.map((role) => (
                              <StatusBadge
                                key={role.id}
                                status="success"
                                label={role.name}
                              />
                            ))
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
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
