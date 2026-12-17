"use server";

import { revalidatePath } from "next/cache";
import { PERMISSIONS } from "@/features/authentication/constants/permissions.constants";
import { requirePermission } from "@/features/authentication/services/access-control.service";
import {
  cmsPageIdSchema,
  cmsPageInputSchema,
  type CmsPageFormValues,
} from "@/features/cms/schemas/cms-page.schema";
import {
  createCmsPage,
  deleteCmsPage,
  DuplicateCmsSlugError,
  updateCmsPage,
} from "@/features/cms/services/cms-page.service";
import {
  InvalidPageParentError,
  PageHasChildrenError,
} from "@/features/rbac/services/page-hierarchy.service";

export interface CmsPageActionResult {
  success: boolean;
  error?: string;
  fieldErrors?: Record<string, string[]>;
  pageId?: string;
  slug?: string;
}

function revalidateCmsRoutes(slugs: string[]) {
  revalidatePath("/admin/pages");
  revalidatePath("/admin/rbac");
  revalidatePath("/", "layout");
  for (const slug of slugs) {
    if (slug) {
      revalidatePath(`/${slug}`);
    }
  }
}

export async function createCmsPageAction(
  input: CmsPageFormValues,
): Promise<CmsPageActionResult> {
  const userAccess = await requirePermission(PERMISSIONS.CMS_MANAGE);

  const parsed = cmsPageInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please fix the validation errors and try again.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const created = await createCmsPage(parsed.data, userAccess.userId);
    revalidateCmsRoutes([created.slug]);
    return {
      success: true,
      pageId: created.id,
      slug: created.slug,
    };
  } catch (error) {
    if (error instanceof DuplicateCmsSlugError) {
      return {
        success: false,
        error: error.message,
        fieldErrors: { slug: [error.message] },
      };
    }
    if (error instanceof InvalidPageParentError) {
      return {
        success: false,
        error: error.message,
        fieldErrors: { parentIds: [error.message] },
      };
    }
    return {
      success: false,
      error: "Failed to create page. Please try again.",
    };
  }
}

export async function updateCmsPageAction(
  id: string,
  input: CmsPageFormValues,
): Promise<CmsPageActionResult> {
  const userAccess = await requirePermission(PERMISSIONS.CMS_MANAGE);

  const parsedId = cmsPageIdSchema.safeParse(id);
  if (!parsedId.success) {
    return { success: false, error: "Invalid page ID." };
  }

  const parsed = cmsPageInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please fix the validation errors and try again.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const result = await updateCmsPage(
      parsedId.data,
      parsed.data,
      userAccess.userId,
    );
    if (!result) {
      return { success: false, error: "Page not found." };
    }

    revalidateCmsRoutes([result.previousSlug, result.updated.slug]);
    revalidatePath(`/admin/pages/${result.updated.id}`);
    return {
      success: true,
      pageId: result.updated.id,
      slug: result.updated.slug,
    };
  } catch (error) {
    if (error instanceof DuplicateCmsSlugError) {
      return {
        success: false,
        error: error.message,
        fieldErrors: { slug: [error.message] },
      };
    }
    if (error instanceof InvalidPageParentError) {
      return {
        success: false,
        error: error.message,
        fieldErrors: { parentIds: [error.message] },
      };
    }
    return {
      success: false,
      error: "Failed to update page. Please try again.",
    };
  }
}

export async function deleteCmsPageAction(
  id: string,
): Promise<CmsPageActionResult> {
  const userAccess = await requirePermission(PERMISSIONS.CMS_DELETE);

  const parsedId = cmsPageIdSchema.safeParse(id);
  if (!parsedId.success) {
    return { success: false, error: "Invalid page ID." };
  }

  try {
    const deleted = await deleteCmsPage(parsedId.data, userAccess.userId);
    if (!deleted) {
      return { success: false, error: "Page not found." };
    }

    revalidateCmsRoutes([deleted.slug]);
    return { success: true, pageId: deleted.id, slug: deleted.slug };
  } catch (error) {
    if (error instanceof PageHasChildrenError) {
      return {
        success: false,
        error: error.message,
      };
    }
    return {
      success: false,
      error: "Failed to delete page. Please try again.",
    };
  }
}
