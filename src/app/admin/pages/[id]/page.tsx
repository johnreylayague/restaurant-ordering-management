import { notFound } from "next/navigation";
import { PERMISSIONS } from "@/features/authentication/constants/permissions";
import { requirePermissionOrRedirect } from "@/features/authentication/services/rbac";
import { CmsPageForm } from "@/features/cms/components/cms-page-form";
import {
  getCmsPageById,
  listCustomerScopeParentOptions,
} from "@/features/cms/services/cms-page.service";

export const dynamic = "force-dynamic";

interface EditCmsPageRouteProps {
  params: Promise<{ id: string }>;
}

export default async function EditCmsPageRoute({
  params,
}: EditCmsPageRouteProps) {
  await requirePermissionOrRedirect(
    PERMISSIONS.CMS_MANAGE,
    "/403",
    "/admin/sign-in",
    "/admin/pages",
  );

  const { id } = await params;
  const [page, parentOptions] = await Promise.all([
    getCmsPageById(id),
    listCustomerScopeParentOptions(),
  ]);
  if (!page) {
    notFound();
  }

  return (
    <CmsPageForm
      mode="edit"
      parentOptions={parentOptions}
      initialData={{
        id: page.id,
        pageId: page.pageId,
        title: page.title,
        slug: page.slug,
        heading: page.heading,
        subtitle: page.subtitle,
        body: page.body,
        metaTitle: page.metaTitle,
        metaDescription: page.metaDescription,
        isActive: page.isActive,
        parentIds: page.parentIds,
        sortOrder: page.sortOrder,
      }}
    />
  );
}
