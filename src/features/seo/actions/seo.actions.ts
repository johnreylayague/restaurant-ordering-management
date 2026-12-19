"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { PERMISSIONS } from "@/features/authentication/constants/permissions.constants";
import { requirePermission } from "@/features/authentication/services/access-control.service";
import { SEO_CACHE_TAG } from "@/features/seo/constants/seo-routes.constants";
import {
  pageSeoInputSchema,
  seoPathSchema,
  type PageSeoFormValues,
} from "@/features/seo/schemas/seo.schema";
import {
  resetRouteSeo,
  upsertRouteSeo,
} from "@/features/seo/services/seo.service";

export interface SeoActionResult {
  success: boolean;
  error?: string;
  fieldErrors?: Record<string, string[]>;
}

function revalidateSeoCaches(path: string) {
  revalidateTag(SEO_CACHE_TAG, { expire: 0 });
  revalidatePath("/admin/seo");
  revalidatePath("/admin/pages");
  revalidatePath("/sitemap.xml");
  if (!path.includes("[")) {
    revalidatePath(path);
  }
}

export async function saveRouteSeoAction(
  input: PageSeoFormValues,
): Promise<SeoActionResult> {
  const userAccess = await requirePermission(PERMISSIONS.SEO_SAVE);

  const parsed = pageSeoInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please fix the validation errors and try again.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await upsertRouteSeo(parsed.data, userAccess.userId);
    revalidateSeoCaches(parsed.data.path);
    return { success: true };
  } catch {
    return {
      success: false,
      error: "Failed to save SEO meta tags. Please try again.",
    };
  }
}

export async function resetRouteSeoAction(
  path: string,
): Promise<SeoActionResult> {
  const userAccess = await requirePermission(PERMISSIONS.SEO_RESET);

  const parsed = seoPathSchema.safeParse(path);
  if (!parsed.success) {
    return {
      success: false,
      error: "Invalid route path.",
    };
  }

  try {
    await resetRouteSeo(parsed.data, userAccess.userId);
    revalidateSeoCaches(parsed.data);
    return { success: true };
  } catch {
    return {
      success: false,
      error: "Failed to reset SEO meta tags. Please try again.",
    };
  }
}
