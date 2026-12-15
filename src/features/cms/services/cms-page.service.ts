import "server-only";
import { cache } from "react";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { CmsPageValidatedInput } from "@/features/cms/schemas/cms-page.schema";
import {
  assertPageHasNoChildren,
  assertValidPageParents,
  resolvePortalScope,
} from "@/features/rbac/services/page-hierarchy";
import type { PageHierarchyItem } from "@/features/rbac/services/page-hierarchy.utils";

function toCmsPathPattern(slug: string): string {
  return `/${slug}`;
}

function extractSlugFromPathPattern(pathPattern: string): string {
  return pathPattern.replace(/^\/+/, "");
}

export interface ListCmsPagesParams {
  search?: string;
  isActive?: boolean;
  page?: number;
  pageSize?: number;
}

export interface CmsPageListItem {
  id: string;
  pageId: number;
  slug: string;
  pathPattern: string;
  title: string;
  heading: string;
  isActive: boolean;
  sortOrder: number;
  parentIds: number[];
  parentNames: string[];
  childCount: number;
  publishedAt: Date | null;
  updatedAt: Date;
}

export interface CmsPageRecord extends CmsPageListItem {
  subtitle: string | null;
  body: string;
  metaTitle: string | null;
  metaDescription: string | null;
  updatedById: string | null;
  createdAt: Date;
}

export interface PaginatedCmsPagesResult {
  items: CmsPageListItem[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

function mapCmsPageRecord(record: {
  id: string;
  pageId: number;
  heading: string;
  subtitle: string | null;
  body: string;
  metaTitle: string | null;
  metaDescription: string | null;
  publishedAt: Date | null;
  updatedById: string | null;
  createdAt: Date;
  updatedAt: Date;
  page: {
    pathPattern: string;
    displayName: string;
    isActive: boolean;
    sortOrder: number;
    parents?: { parent: { id: number; displayName: string } }[];
    _count?: { children: number };
  };
}): CmsPageRecord {
  const parents = record.page.parents ?? [];
  return {
    id: record.id,
    pageId: record.pageId,
    slug: extractSlugFromPathPattern(record.page.pathPattern),
    pathPattern: record.page.pathPattern,
    title: record.page.displayName,
    heading: record.heading,
    subtitle: record.subtitle,
    body: record.body,
    metaTitle: record.metaTitle,
    metaDescription: record.metaDescription,
    isActive: record.page.isActive,
    sortOrder: record.page.sortOrder,
    parentIds: parents.map((pr) => pr.parent.id),
    parentNames: parents.map((pr) => pr.parent.displayName),
    childCount: record.page._count?.children ?? 0,
    publishedAt: record.publishedAt,
    updatedById: record.updatedById,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

export async function listCmsPages(
  params: ListCmsPagesParams = {},
): Promise<PaginatedCmsPagesResult> {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, params.pageSize ?? 10));
  const search = params.search?.trim();

  const where: Prisma.CmsPageWhereInput = {};
  if (typeof params.isActive === "boolean") {
    where.page = { isActive: params.isActive };
  }
  if (search) {
    where.OR = [
      { page: { displayName: { contains: search } } },
      { page: { pathPattern: { contains: search } } },
      { heading: { contains: search } },
    ];
  }

  const [rows, totalCount] = await Promise.all([
    prisma.cmsPage.findMany({
      where,
      orderBy: [{ page: { sortOrder: "asc" } }, { updatedAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        pageId: true,
        heading: true,
        publishedAt: true,
        updatedAt: true,
        page: {
          select: {
            pathPattern: true,
            displayName: true,
            isActive: true,
            sortOrder: true,
            parents: {
              select: {
                parent: { select: { id: true, displayName: true } },
              },
            },
            _count: { select: { children: true } },
          },
        },
      },
    }),
    prisma.cmsPage.count({ where }),
  ]);

  const items: CmsPageListItem[] = rows.map((row) => ({
    id: row.id,
    pageId: row.pageId,
    slug: extractSlugFromPathPattern(row.page.pathPattern),
    pathPattern: row.page.pathPattern,
    title: row.page.displayName,
    heading: row.heading,
    isActive: row.page.isActive,
    sortOrder: row.page.sortOrder,
    parentIds: row.page.parents.map((pr) => pr.parent.id),
    parentNames: row.page.parents.map((pr) => pr.parent.displayName),
    childCount: row.page._count.children,
    publishedAt: row.publishedAt,
    updatedAt: row.updatedAt,
  }));

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  return {
    items,
    totalCount,
    page,
    pageSize,
    totalPages,
  };
}

export async function getCmsPageById(id: string): Promise<CmsPageRecord | null> {
  const record = await prisma.cmsPage.findUnique({
    where: { id },
    include: {
      page: {
        select: {
          pathPattern: true,
          displayName: true,
          isActive: true,
          sortOrder: true,
          parents: {
            select: {
              parent: { select: { id: true, displayName: true } },
            },
          },
          _count: { select: { children: true } },
        },
      },
    },
  });

  if (!record) {
    return null;
  }

  return mapCmsPageRecord(record);
}

export const getPublishedCmsPageBySlug = cache(
  async (slug: string): Promise<CmsPageRecord | null> => {
    const page = await prisma.page.findUnique({
      where: {
        pathPattern: toCmsPathPattern(slug),
      },
      include: {
        cmsPage: true,
      },
    });

    if (!page || !page.isActive || !page.cmsPage) {
      return null;
    }

    return mapCmsPageRecord({
      ...page.cmsPage,
      page: {
        pathPattern: page.pathPattern,
        displayName: page.displayName,
        isActive: page.isActive,
        sortOrder: page.sortOrder,
      },
    });
  },
);

export class DuplicateCmsSlugError extends Error {
  constructor() {
    super("A page with this URL slug already exists.");
    this.name = "DuplicateCmsSlugError";
  }
}

export async function listCustomerScopeParentOptions(): Promise<
  PageHierarchyItem[]
> {
  const pages = await prisma.page.findMany({
    where: { showInNav: true },
    orderBy: [{ sortOrder: "asc" }, { displayName: "asc" }],
    select: {
      id: true,
      displayName: true,
      pathPattern: true,
      sortOrder: true,
      parents: { select: { parentId: true } },
      navPermissions: {
        include: { permission: { select: { code: true } } },
      },
    },
  });

  return pages
    .filter(
      (p) =>
        resolvePortalScope(p.navPermissions.map((np) => np.permission.code)) ===
        "customer",
    )
    .map((p) => ({
      id: p.id,
      displayName: p.displayName,
      pathPattern: p.pathPattern,
      parentIds: p.parents.map((pr) => pr.parentId),
      sortOrder: p.sortOrder,
    }));
}

export async function createCmsPage(
  input: CmsPageValidatedInput,
  actorUserId: string,
): Promise<CmsPageRecord> {
  const pathPattern = toCmsPathPattern(input.slug);

  try {
    return await prisma.$transaction(async (tx) => {
      const validParentIds = await assertValidPageParents(tx, {
        parentIds: input.parentIds,
        targetScope: "customer",
      });

      const createdPage = await tx.page.create({
        data: {
          pathPattern,
          displayName: input.title,
          sortOrder: input.sortOrder,
          isActive: input.isActive,
          isPublic: true,
          showInNav: true,
          ...(validParentIds.length > 0
            ? {
                parents: {
                  create: validParentIds.map((parentId) => ({ parentId })),
                },
              }
            : {}),
        },
        include: {
          parents: {
            select: { parent: { select: { id: true, displayName: true } } },
          },
          _count: { select: { children: true } },
        },
      });

      const createdCmsPage = await tx.cmsPage.create({
        data: {
          pageId: createdPage.id,
          heading: input.heading,
          subtitle: input.subtitle,
          body: input.body,
          metaTitle: input.metaTitle,
          metaDescription: input.metaDescription,
          publishedAt: input.isActive ? new Date() : null,
          updatedById: actorUserId,
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: actorUserId,
          action: "cms.page.create",
          entityType: "CmsPage",
          entityId: createdCmsPage.id,
          metadata: {
            pageId: createdPage.id,
            pathPattern: createdPage.pathPattern,
            title: createdPage.displayName,
            isActive: createdPage.isActive,
            parentIds: validParentIds,
          },
        },
      });

      return mapCmsPageRecord({
        ...createdCmsPage,
        page: createdPage,
      });
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new DuplicateCmsSlugError();
    }
    throw error;
  }
}

export async function updateCmsPage(
  id: string,
  input: CmsPageValidatedInput,
  actorUserId: string,
): Promise<{ updated: CmsPageRecord; previousSlug: string } | null> {
  const existing = await prisma.cmsPage.findUnique({
    where: { id },
    include: {
      page: {
        select: {
          id: true,
          pathPattern: true,
          displayName: true,
          isActive: true,
        },
      },
    },
  });
  if (!existing) {
    return null;
  }

  const previousSlug = extractSlugFromPathPattern(existing.page.pathPattern);
  const pathPattern = toCmsPathPattern(input.slug);
  const publishedAt = input.isActive
    ? (existing.publishedAt ?? new Date())
    : null;

  try {
    return await prisma.$transaction(async (tx) => {
      const validParentIds = await assertValidPageParents(tx, {
        pageId: existing.pageId,
        parentIds: input.parentIds,
        targetScope: "customer",
      });

      const updatedPage = await tx.page.update({
        where: { id: existing.pageId },
        data: {
          pathPattern,
          displayName: input.title,
          sortOrder: input.sortOrder,
          isActive: input.isActive,
          parents: {
            deleteMany: {},
            ...(validParentIds.length > 0
              ? {
                  create: validParentIds.map((parentId) => ({ parentId })),
                }
              : {}),
          },
        },
        include: {
          parents: {
            select: { parent: { select: { id: true, displayName: true } } },
          },
          _count: { select: { children: true } },
        },
      });

      const updatedCmsPage = await tx.cmsPage.update({
        where: { id },
        data: {
          heading: input.heading,
          subtitle: input.subtitle,
          body: input.body,
          metaTitle: input.metaTitle,
          metaDescription: input.metaDescription,
          publishedAt,
          updatedById: actorUserId,
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: actorUserId,
          action: "cms.page.update",
          entityType: "CmsPage",
          entityId: updatedCmsPage.id,
          metadata: {
            pageId: updatedPage.id,
            previousPathPattern: existing.page.pathPattern,
            pathPattern: updatedPage.pathPattern,
            title: updatedPage.displayName,
            previousIsActive: existing.page.isActive,
            isActive: updatedPage.isActive,
            parentIds: validParentIds,
          },
        },
      });

      return {
        updated: mapCmsPageRecord({
          ...updatedCmsPage,
          page: updatedPage,
        }),
        previousSlug,
      };
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new DuplicateCmsSlugError();
    }
    throw error;
  }
}

export async function deleteCmsPage(id: string, actorUserId: string) {
  const existing = await prisma.cmsPage.findUnique({
    where: { id },
    include: {
      page: {
        select: {
          id: true,
          pathPattern: true,
          displayName: true,
        },
      },
    },
  });
  if (!existing) {
    return null;
  }

  const slug = extractSlugFromPathPattern(existing.page.pathPattern);

  return prisma.$transaction(async (tx) => {
    await assertPageHasNoChildren(tx, existing.pageId);
    await tx.page.delete({ where: { id: existing.pageId } });

    await tx.auditLog.create({
      data: {
        actorId: actorUserId,
        action: "cms.page.delete",
        entityType: "CmsPage",
        entityId: existing.id,
        metadata: {
          pageId: existing.pageId,
          pathPattern: existing.page.pathPattern,
          title: existing.page.displayName,
        },
      },
    });

    return {
      id: existing.id,
      pageId: existing.pageId,
      slug,
      title: existing.page.displayName,
    };
  });
}
