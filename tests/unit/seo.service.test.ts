import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  mockPageSeoUpsert,
  mockPageFindUnique,
  mockCmsPageUpdate,
  mockAuditLogCreate,
  mockTransaction,
} = vi.hoisted(() => {
  const mockPageSeoUpsert = vi.fn();
  const mockPageFindUnique = vi.fn();
  const mockCmsPageUpdate = vi.fn();
  const mockAuditLogCreate = vi.fn();

  const tx = {
    pageSeo: {
      upsert: mockPageSeoUpsert,
    },
    page: {
      findUnique: mockPageFindUnique,
    },
    cmsPage: {
      update: mockCmsPageUpdate,
    },
    auditLog: {
      create: mockAuditLogCreate,
    },
  };

  const mockTransaction = vi.fn(
    async <T>(callback: (client: typeof tx) => Promise<T>) => callback(tx),
  );

  return {
    mockPageSeoUpsert,
    mockPageFindUnique,
    mockCmsPageUpdate,
    mockAuditLogCreate,
    mockTransaction,
  };
});

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({
  unstable_cache: <T extends (...args: never[]) => Promise<unknown>>(fn: T) =>
    fn,
}));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    page: {
      findUnique: mockPageFindUnique,
    },
    $transaction: mockTransaction,
  },
}));

import {
  DEFAULT_SITE_DESCRIPTION,
  SITE_NAME,
} from "@/features/seo/constants/seo-routes.constants";
import {
  getRouteMetadata,
  upsertRouteSeo,
} from "@/features/seo/services/seo.service";

describe("upsertRouteSeo", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPageFindUnique.mockResolvedValue(null);
    mockAuditLogCreate.mockResolvedValue({ id: 1 });
  });

  it("forces noIndex to true for locked private routes even when input.noIndex is false", async () => {
    mockPageFindUnique.mockResolvedValue({
      id: 7,
      pathPattern: "/admin/seo",
      cmsPage: null,
    });
    mockPageSeoUpsert.mockResolvedValue({
      id: 10,
      pageId: 7,
      noIndex: true,
    });

    await upsertRouteSeo(
      {
        path: "/admin/seo",
        metaTitle: "Custom Admin SEO",
        metaDescription: "Admin description",
        ogTitle: null,
        ogDescription: null,
        ogImageUrl: null,
        canonicalUrl: null,
        noIndex: false,
      },
      "admin-user-1",
    );

    expect(mockPageSeoUpsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { pageId: 7 },
        update: expect.objectContaining({ noIndex: true }),
        create: expect.objectContaining({ pageId: 7, noIndex: true }),
      }),
    );
    expect(mockAuditLogCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          actorId: "admin-user-1",
          action: "SEO_UPDATE",
          entityType: "PageSeo",
          entityId: "10",
          metadata: {
            pageId: 7,
            path: "/admin/seo",
            noIndex: true,
          },
        }),
      }),
    );
  });

  it("preserves noIndex value for unlocked public routes and syncs linked CMS page", async () => {
    mockPageFindUnique.mockResolvedValue({
      id: 8,
      pathPattern: "/about",
      cmsPage: { id: 42 },
    });
    mockPageSeoUpsert.mockResolvedValue({
      id: 11,
      pageId: 8,
      noIndex: false,
    });

    await upsertRouteSeo(
      {
        path: "/about",
        metaTitle: "About Us",
        metaDescription: "Learn about Kusina Central",
        ogTitle: null,
        ogDescription: null,
        ogImageUrl: null,
        canonicalUrl: null,
        noIndex: false,
      },
      "admin-user-1",
    );

    expect(mockPageSeoUpsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { pageId: 8 },
        update: expect.objectContaining({ noIndex: false }),
        create: expect.objectContaining({ pageId: 8, noIndex: false }),
      }),
    );
    expect(mockCmsPageUpdate).toHaveBeenCalledWith({
      where: { id: 42 },
      data: {
        metaTitle: "About Us",
        metaDescription: "Learn about Kusina Central",
        updatedById: "admin-user-1",
      },
    });
  });

  it("throws when the route path does not exist in rbac_page", async () => {
    mockPageFindUnique.mockResolvedValue(null);

    await expect(
      upsertRouteSeo(
        {
          path: "/missing-page",
          metaTitle: "Missing",
          metaDescription: null,
          ogTitle: null,
          ogDescription: null,
          ogImageUrl: null,
          canonicalUrl: null,
          noIndex: false,
        },
        "admin-user-1",
      ),
    ).rejects.toThrow("Page not found for route path: /missing-page");
  });
});

describe("getRouteMetadata", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns saved SEO record with Open Graph image, Twitter large card, and canonical URL", async () => {
    mockPageFindUnique.mockResolvedValue({
      displayName: "Menu",
      description: "Browse our menu",
      seo: {
        metaTitle: "Signature Dishes",
        metaDescription: "Explore our signature Filipino dishes.",
        ogTitle: "Signature Dishes OG",
        ogDescription: "OG Description",
        ogImageUrl: "/images/og-menu.png",
        canonicalUrl: "https://kusinacentral.ph/menu",
        noIndex: false,
      },
    });

    const metadata = await getRouteMetadata("/menu");

    expect(metadata.title).toBe("Signature Dishes");
    expect(metadata.description).toBe("Explore our signature Filipino dishes.");
    expect(metadata.robots).toEqual({ index: true, follow: true });
    expect(metadata.alternates).toEqual({
      canonical: "https://kusinacentral.ph/menu",
    });
    expect(metadata.openGraph).toMatchObject({
      title: "Signature Dishes OG",
      description: "OG Description",
      images: [{ url: "/images/og-menu.png" }],
    });
    expect(metadata.twitter).toMatchObject({
      card: "summary_large_image",
      title: "Signature Dishes OG",
      description: "OG Description",
      images: ["/images/og-menu.png"],
    });
  });

  it("locks robots to noindex for private routes even when saved record has noIndex false", async () => {
    mockPageFindUnique.mockResolvedValue({
      displayName: "SEO Manager",
      description: "Manage SEO",
      seo: {
        metaTitle: "SEO Manager",
        metaDescription: "Manage SEO",
        ogTitle: null,
        ogDescription: null,
        ogImageUrl: null,
        canonicalUrl: null,
        noIndex: false,
      },
    });

    const metadata = await getRouteMetadata("/admin/seo", { noIndex: false });

    expect(metadata.robots).toEqual({ index: false, follow: false });
  });

  it("falls back to caller fallback, then page record defaults, then site defaults", async () => {
    mockPageFindUnique.mockResolvedValue(null);

    const withFallback = await getRouteMetadata("/about", {
      title: "About Fallback",
      description: "Fallback Description",
      noIndex: true,
    });
    expect(withFallback.title).toBe("About Fallback");
    expect(withFallback.description).toBe("Fallback Description");
    expect(withFallback.robots).toEqual({ index: false, follow: false });

    const builtInRoot = await getRouteMetadata("/");
    expect(builtInRoot.title).toEqual({
      absolute: "Kusina Central — Restaurant Ordering & Management",
    });
    expect(builtInRoot.robots).toEqual({ index: true, follow: true });

    mockPageFindUnique.mockResolvedValue({
      displayName: "Menu",
      description: "Browse our menu",
      seo: null,
    });
    const fromPageRecord = await getRouteMetadata("/menu");
    expect(fromPageRecord.title).toBe("Menu");
    expect(fromPageRecord.description).toBe("Browse our menu");

    mockPageFindUnique.mockResolvedValue(null);
    const unknownPath = await getRouteMetadata("/unknown-custom-page");
    expect(unknownPath.title).toBe(SITE_NAME);
    expect(unknownPath.description).toBe(DEFAULT_SITE_DESCRIPTION);
    expect(unknownPath.robots).toEqual({ index: true, follow: true });
  });

  it("falls back gracefully when the database query throws", async () => {
    mockPageFindUnique.mockRejectedValue(new Error("DB unavailable"));

    const metadata = await getRouteMetadata("/menu");

    expect(metadata.title).toBe(SITE_NAME);
    expect(metadata.description).toBe(DEFAULT_SITE_DESCRIPTION);
    expect(metadata.robots).toEqual({ index: true, follow: true });
  });
});
