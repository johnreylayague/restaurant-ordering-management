import { PERMISSIONS } from "@/features/authentication/constants/permissions";
import { requirePermissionOrRedirect } from "@/features/authentication/services/rbac";
import { CmsPageForm } from "@/features/cms/components/cms-page-form";
import { listCustomerScopeParentOptions } from "@/features/cms/services/cms-page.service";

export const dynamic = "force-dynamic";

export default async function NewCmsPageRoute() {
  await requirePermissionOrRedirect(
    PERMISSIONS.CMS_MANAGE,
    "/403",
    "/admin/sign-in",
    "/admin/pages",
  );

  const parentOptions = await listCustomerScopeParentOptions();

  return <CmsPageForm mode="create" parentOptions={parentOptions} />;
}
