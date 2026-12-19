import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  mockInventoryFindMany,
  mockInventoryCount,
  mockCmsPageFindMany,
  mockCmsPageCount,
  mockPageFindMany,
  mockCategoryFindMany,
  mockProductFindMany,
  mockAddonGroupFindMany,
  mockTransaction,
} = vi.hoisted(() => {
  const mockInventoryFindMany = vi.fn();
  const mockInventoryCount = vi.fn();
  const mockCmsPageFindMany = vi.fn();
  const mockCmsPageCount = vi.fn();
  const mockPageFindMany = vi.fn();
  const mockCategoryFindMany = vi.fn();
  const mockProductFindMany = vi.fn();
  const mockAddonGroupFindMany = vi.fn();
  const mockTransaction = vi.fn(async (queries: Promise<unknown>[]) =>
    Promise.all(queries),
  );

  return {
    mockInventoryFindMany,
    mockInventoryCount,
    mockCmsPageFindMany,
    mockCmsPageCount,
    mockPageFindMany,
    mockCategoryFindMany,
    mockProductFindMany,
    mockAddonGroupFindMany,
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
    inventoryItem: {
      findMany: mockInventoryFindMany,
      count: mockInventoryCount,
    },
    cmsPage: {
      findMany: mockCmsPageFindMany,
      count: mockCmsPageCount,
    },
    page: {
      findMany: mockPageFindMany,
    },
    category: {
      findMany: mockCategoryFindMany,
    },
    product: {
      findMany: mockProductFindMany,
    },
    addonGroup: {
      findMany: mockAddonGroupFindMany,
    },
    $transaction: mockTransaction,
  },
}));

import { listCmsPages } from "@/features/cms/services/cms-page.service";
import { listInventoryItems } from "@/features/inventory/services/inventory-list.service";
import { listAllCatalogForAdmin } from "@/features/menu/services/menu.service";
import { listRouteSeoEntries } from "@/features/seo/services/seo.service";

const NEWEST_FIRST_ORDER = [{ createdAt: "desc" }, { id: "desc" }];

describe("UI table query default sorting", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockInventoryFindMany.mockResolvedValue([]);
    mockInventoryCount.mockResolvedValue(0);
    mockCmsPageFindMany.mockResolvedValue([]);
    mockCmsPageCount.mockResolvedValue(0);
    mockPageFindMany.mockResolvedValue([]);
    mockCategoryFindMany.mockResolvedValue([]);
    mockProductFindMany.mockResolvedValue([]);
    mockAddonGroupFindMany.mockResolvedValue([]);
  });

  it("sorts listInventoryItems newest-first in the default branch", async () => {
    await listInventoryItems({ skip: 0, take: 10 });

    expect(mockInventoryFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        orderBy: NEWEST_FIRST_ORDER,
      }),
    );
  });

  it("sorts listInventoryItems newest-first in the LOW/OK status filter branch", async () => {
    await listInventoryItems({ stockStatus: "LOW", skip: 0, take: 10 });

    expect(mockInventoryFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        orderBy: NEWEST_FIRST_ORDER,
      }),
    );
  });

  it("sorts listCmsPages newest-first", async () => {
    await listCmsPages({ page: 1, pageSize: 10 });

    expect(mockCmsPageFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        orderBy: NEWEST_FIRST_ORDER,
      }),
    );
  });

  it("sorts listRouteSeoEntries newest-first", async () => {
    await listRouteSeoEntries();

    expect(mockPageFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        orderBy: NEWEST_FIRST_ORDER,
      }),
    );
  });

  it("sorts admin catalog products newest-first while preserving category sortOrder", async () => {
    await listAllCatalogForAdmin();

    expect(mockProductFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        orderBy: NEWEST_FIRST_ORDER,
      }),
    );
    expect(mockCategoryFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      }),
    );
  });
});
