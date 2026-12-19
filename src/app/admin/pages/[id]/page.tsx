import type { Metadata } from "next";
import { getRouteMetadata } from "@/features/seo/services/seo.service";
import { notFound } from "next/navigation";
import { PERMISSIONS } from "@/features/authentication/constants/permissions.constants";
import { requirePermissionOrRedirect } from "@/features/authentication/services/access-control.service";
import { CmsPageForm } from "@/features/cms/components/cms-page-form";
import { cmsPageIdSchema } from "@/features/cms/schemas/cms-page.schema";
import {
  getCmsPageById,
  listCustomerScopeParentOptions,
} from "@/features/cms/services/cms-page.service";

export const dynamic = "force-dynamic";

interface EditCmsPageRouteProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata(): Promise<Metadata> {
  return getRouteMetadata("/admin/pages/[id]");
}

export default async function EditCmsPageRoute({
  params,
}: EditCmsPageRouteProps) {
  const { id } = await params;
  await requirePermissionOrRedirect(
    PERMISSIONS.CMS_MANAGE,
    `/admin/pages/${id}`,
    "/admin/pages/[id]",
  );

  const parsedId = cmsPageIdSchema.safeParse(id);
  if (!parsedId.success) {
    notFound();
  }

  const [cmsPage, parentOptions] = await Promise.all([
    getCmsPageById(parsedId.data),
    listCustomerScopeParentOptions(),
  ]);

  if (!cmsPage) {
    notFound();
  }

  return (
    <CmsPageForm
      mode="edit"
      initialData={{
        id: cmsPage.id,
        pageId: cmsPage.pageId,
        title: cmsPage.title,
        slug: cmsPage.slug,
        heading: cmsPage.heading,
        subtitle: cmsPage.subtitle,
        body: cmsPage.body,
        metaTitle: cmsPage.metaTitle,
        metaDescription: cmsPage.metaDescription,
        isActive: cmsPage.isActive,
        parentIds: cmsPage.parentIds,
        sortOrder: cmsPage.sortOrder,
      }}
      parentOptions={parentOptions}
    />
  );
}
