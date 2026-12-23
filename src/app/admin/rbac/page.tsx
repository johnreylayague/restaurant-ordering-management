import { getRouteMetadata } from "@/features/seo/services/seo.service";
import type { Metadata } from "next";
import { PERMISSIONS } from "@/features/authentication/constants/permissions.constants";
import { requirePermissionOrRedirect } from "@/features/authentication/services/access-control.service";
import { getRbacDashboardData } from "@/features/rbac/services/rbac-admin.service";
import { RbacDashboard } from "@/features/rbac/components/rbac-dashboard";
import { PageHeader } from "@/components/shared/page-header";

interface AdminRbacPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function getFirstParamValue(
  value: string | string[] | undefined,
): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export async function generateMetadata(): Promise<Metadata> {
  return getRouteMetadata("/admin/rbac");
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
    tab: getFirstParamValue(sp.tab),
    q: getFirstParamValue(sp.q),
    page: getFirstParamValue(sp.page),
    pageSize: getFirstParamValue(sp.pageSize),
    groupId: getFirstParamValue(sp.groupId),
    roleId: getFirstParamValue(sp.roleId),
    isActive: getFirstParamValue(sp.isActive),
    isPublic: getFirstParamValue(sp.isPublic),
    showInNav: getFirstParamValue(sp.showInNav),
    type: getFirstParamValue(sp.type),
    module: getFirstParamValue(sp.module),
    sort: getFirstParamValue(sp.sort),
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
        canDeactivateUser={userAccess.permissions.has(
          PERMISSIONS.RBAC_USER_DEACTIVATE,
        )}
      />
    </div>
  );
}
