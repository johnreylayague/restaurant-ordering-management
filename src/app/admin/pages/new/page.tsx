import { PERMISSIONS } from "@/features/authentication/constants/permissions";
import { requirePermissionOrRedirect } from "@/features/authentication/services/rbac";
import { CmsPageForm } from "@/features/cms/components/cms-page-form";

export const dynamic = "force-dynamic";

export default async function NewCmsPageRoute() {
  await requirePermissionOrRedirect(
    PERMISSIONS.CMS_MANAGE,
    "/403",
    "/admin/sign-in",
    "/admin/pages",
  );

  return <CmsPageForm mode="create" />;
}
