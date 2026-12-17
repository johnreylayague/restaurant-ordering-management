import type { Metadata } from "next";
import { PERMISSIONS } from "@/features/authentication/constants/permissions";
import { requirePermissionOrRedirect } from "@/features/authentication/services/rbac";
import { getRbacDashboardData } from "@/features/rbac/services/rbac-admin.service";
import { RbacDashboard } from "@/features/rbac/components/rbac-dashboard";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = {
  title: "Access Control (RBAC) | Kusina Central Admin",
  description:
    "Manage RBAC groups, roles, permissions, user access, and navigation pages.",
};

interface AdminRbacPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function firstString(
  value: string | string[] | undefined,
): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AdminRbacPage({
  searchParams,
}: AdminRbacPageProps) {
  const userAccess = await requirePermissionOrRedirect(
    PERMISSIONS.RBAC_VIEW,
    "/admin/rbac",
  );
  const sp = await searchParams;

  const data = await getRbacDashboardData({
    tab: firstString(sp.tab),
    q: firstString(sp.q),
    page: firstString(sp.page),
    pageSize: firstString(sp.pageSize),
    groupId: firstString(sp.groupId),
    roleId: firstString(sp.roleId),
    isActive: firstString(sp.isActive),
    isPublic: firstString(sp.isPublic),
    showInNav: firstString(sp.showInNav),
    type: firstString(sp.type),
    module: firstString(sp.module),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Access Control (RBAC)"
        description="Manage groups, roles, permissions, user assignments, and DB-driven navigation pages."
      />
      <RbacDashboard
        data={data}
        currentUserId={userAccess.userId}
        searchParams={sp}
        canCreate={userAccess.permissions.has(PERMISSIONS.RBAC_CREATE)}
        canUpdate={userAccess.permissions.has(PERMISSIONS.RBAC_UPDATE)}
        canDelete={userAccess.permissions.has(PERMISSIONS.RBAC_DELETE)}
      />
    </div>
  );
}
