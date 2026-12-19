import "server-only";
import type { Metadata } from "next";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  DEFAULT_SITE_DESCRIPTION,
  deriveRouteGroup,
  isNoIndexLockedPath,
  SEO_CACHE_TAG,
  SITE_NAME,
  type SeoRouteGroup,
} from "@/features/seo/constants/seo-routes.constants";
import type { PageSeoParsedInput } from "@/features/seo/schemas/seo.schema";

export interface RouteSeoEntry {
  pageId: number;
  path: string;
  label: string;
  group: SeoRouteGroup;
  isActive: boolean;
  defaultTitle: string;
  defaultDescription: string;
  metaTitle: string | null;
  metaDescription: string | null;
  ogTitle: string | null;
  ogDescription: string | null;
  ogImageUrl: string | null;
  canonicalUrl: string | null;
  noIndex: boolean;
  lockNoIndex: boolean;
  isCustomized: boolean;
  updatedAt: Date | null;
}

export interface RouteMetadataFallback {
  title?: string;
  description?: string;
  noIndex?: boolean;
}

interface CachedPageWithSeo {
  displayName: string;
  description: string | null;
  seo: {
    metaTitle: string | null;
    metaDescription: string | null;
    ogTitle: string | null;
    ogDescription: string | null;
    ogImageUrl: string | null;
    canonicalUrl: string | null;
    noIndex: boolean;
  } | null;
}

const getCachedPageWithSeoByPath = unstable_cache(
  async (path: string): Promise<CachedPageWithSeo | null> => {
    const record = await prisma.page.findUnique({
      where: { pathPattern: path },
      select: {
        displayName: true,
        description: true,
        seo: {
          select: {
            metaTitle: true,
            metaDescription: true,
            ogTitle: true,
            ogDescription: true,
            ogImageUrl: true,
            canonicalUrl: true,
            noIndex: true,
          },
        },
      },
    });
    return record;
  },
  ["page-seo-by-path"],
  { tags: [SEO_CACHE_TAG], revalidate: 300 },
);

export async function getRouteMetadata(
  path: string,
  fallback?: RouteMetadataFallback,
): Promise<Metadata> {
  const lockNoIndex = isNoIndexLockedPath(path);

  let pageRecord: CachedPageWithSeo | null = null;
  try {
    pageRecord = await getCachedPageWithSeoByPath(path);
  } catch {
    pageRecord = null;
  }

  const saved = pageRecord?.seo ?? null;

  const title =
    saved?.metaTitle ??
    fallback?.title ??
    (path === "/"
      ? `${SITE_NAME} — Restaurant Ordering & Management`
      : pageRecord?.displayName) ??
    SITE_NAME;
  const description =
    saved?.metaDescription ??
    fallback?.description ??
    pageRecord?.description ??
    DEFAULT_SITE_DESCRIPTION;

  const ogTitle = saved?.ogTitle ?? title;
  const ogDescription = saved?.ogDescription ?? description;
  const noIndex = lockNoIndex
    ? true
    : (saved?.noIndex ?? fallback?.noIndex ?? false);

  const metadata: Metadata = {
    title: path === "/" ? { absolute: title } : title,
    description,
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      siteName: SITE_NAME,
      type: "website",
      ...(saved?.ogImageUrl ? { images: [{ url: saved.ogImageUrl }] } : {}),
    },
    twitter: {
      card: saved?.ogImageUrl ? "summary_large_image" : "summary",
      title: ogTitle,
      description: ogDescription,
      ...(saved?.ogImageUrl ? { images: [saved.ogImageUrl] } : {}),
    },
    robots: noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };

  if (saved?.canonicalUrl) {
    metadata.alternates = { canonical: saved.canonicalUrl };
  }

  return metadata;
}

export async function listRouteSeoEntries(filters?: {
  search?: string;
  group?: SeoRouteGroup | "all";
}): Promise<RouteSeoEntry[]> {
  const pages = await prisma.page.findMany({
    select: {
      id: true,
      pathPattern: true,
      displayName: true,
      description: true,
      isActive: true,
      seo: true,
      cmsPage: {
        select: {
          heading: true,
          subtitle: true,
          metaTitle: true,
          metaDescription: true,
        },
      },
    },
    orderBy: [{ sortOrder: "asc" }, { pathPattern: "asc" }],
  });

  const entries: RouteSeoEntry[] = pages.map((page) => {
    const path = page.pathPattern;
    const saved = page.seo;
    const cms = page.cmsPage;
    const lockNoIndex = isNoIndexLockedPath(path);
    const metaTitle = saved?.metaTitle ?? cms?.metaTitle ?? null;
    const metaDescription =
      saved?.metaDescription ?? cms?.metaDescription ?? null;

    return {
      pageId: page.id,
      path,
      label: page.displayName,
      group: deriveRouteGroup(path, Boolean(cms)),
      isActive: page.isActive,
      defaultTitle:
        cms?.heading ??
        (path === "/"
          ? `${SITE_NAME} — Restaurant Ordering & Management`
          : page.displayName),
      defaultDescription:
        cms?.subtitle ?? page.description ?? DEFAULT_SITE_DESCRIPTION,
      metaTitle,
      metaDescription,
      ogTitle: saved?.ogTitle ?? null,
      ogDescription: saved?.ogDescription ?? null,
      ogImageUrl: saved?.ogImageUrl ?? null,
      canonicalUrl: saved?.canonicalUrl ?? null,
      noIndex: lockNoIndex ? true : (saved?.noIndex ?? false),
      lockNoIndex,
      isCustomized: Boolean(saved || cms?.metaTitle || cms?.metaDescription),
      updatedAt: saved?.updatedAt ?? null,
    };
  });

  const search = filters?.search?.trim().toLowerCase() ?? "";
  const group = filters?.group;

  return entries.filter((entry) => {
    if (group && group !== "all" && entry.group !== group) {
      return false;
    }
    if (search.length > 0) {
      const haystack = [
        entry.path,
        entry.label,
        entry.metaTitle ?? entry.defaultTitle,
        entry.metaDescription ?? entry.defaultDescription,
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(search)) {
        return false;
      }
    }
    return true;
  });
}

export async function upsertRouteSeo(
  input: PageSeoParsedInput,
  actorId: string,
) {
  const enforcedNoIndex = isNoIndexLockedPath(input.path)
    ? true
    : input.noIndex;

  return prisma.$transaction(async (tx) => {
    const page = await tx.page.findUnique({
      where: { pathPattern: input.path },
      select: { id: true, pathPattern: true, cmsPage: { select: { id: true } } },
    });
    if (!page) {
      throw new Error(`Page not found for route path: ${input.path}`);
    }

    const saved = await tx.pageSeo.upsert({
      where: { pageId: page.id },
      update: {
        metaTitle: input.metaTitle,
        metaDescription: input.metaDescription,
        ogTitle: input.ogTitle,
        ogDescription: input.ogDescription,
        ogImageUrl: input.ogImageUrl,
        canonicalUrl: input.canonicalUrl,
        noIndex: enforcedNoIndex,
        updatedById: actorId,
      },
      create: {
        pageId: page.id,
        metaTitle: input.metaTitle,
        metaDescription: input.metaDescription,
        ogTitle: input.ogTitle,
        ogDescription: input.ogDescription,
        ogImageUrl: input.ogImageUrl,
        canonicalUrl: input.canonicalUrl,
        noIndex: enforcedNoIndex,
        updatedById: actorId,
      },
    });

    if (page.cmsPage) {
      await tx.cmsPage.update({
        where: { id: page.cmsPage.id },
        data: {
          metaTitle: input.metaTitle,
          metaDescription: input.metaDescription,
          updatedById: actorId,
        },
      });
    }

    await tx.auditLog.create({
      data: {
        actorId,
        action: "SEO_UPDATE",
        entityType: "PageSeo",
        entityId: String(saved.id),
        metadata: {
          pageId: page.id,
          path: page.pathPattern,
          noIndex: saved.noIndex,
        },
      },
    });

    return saved;
  });
}

export async function resetRouteSeo(path: string, actorId: string) {
  return prisma.$transaction(async (tx) => {
    const page = await tx.page.findUnique({
      where: { pathPattern: path },
      select: {
        id: true,
        seo: { select: { id: true } },
        cmsPage: { select: { id: true } },
      },
    });
    if (!page) {
      return;
    }

    if (page.seo) {
      await tx.pageSeo.delete({ where: { id: page.seo.id } });
    }

    if (page.cmsPage) {
      await tx.cmsPage.update({
        where: { id: page.cmsPage.id },
        data: {
          metaTitle: null,
          metaDescription: null,
          updatedById: actorId,
        },
      });
    }

    await tx.auditLog.create({
      data: {
        actorId,
        action: "SEO_RESET",
        entityType: "PageSeo",
        entityId: page.seo ? String(page.seo.id) : String(page.id),
        metadata: { pageId: page.id, path },
      },
    });
  });
}

export async function listIndexablePublicPaths(): Promise<
  Array<{ path: string; lastModified: Date }>
> {
  const pages = await prisma.page.findMany({
    where: { isActive: true, isPublic: true },
    select: {
      pathPattern: true,
      updatedAt: true,
      seo: { select: { noIndex: true, updatedAt: true } },
      cmsPage: { select: { updatedAt: true } },
    },
    orderBy: [{ sortOrder: "asc" }, { pathPattern: "asc" }],
  });

  const results: Array<{ path: string; lastModified: Date }> = [];

  for (const page of pages) {
    const path = page.pathPattern;
    if (path.includes("[") || isNoIndexLockedPath(path)) {
      continue;
    }
    if (page.seo?.noIndex) {
      continue;
    }
    results.push({
      path,
      lastModified:
        page.seo?.updatedAt ?? page.cmsPage?.updatedAt ?? page.updatedAt,
    });
  }

  return results;
}
