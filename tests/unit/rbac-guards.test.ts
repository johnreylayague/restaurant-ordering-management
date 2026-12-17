import { describe, it, expect, vi, beforeEach } from "vitest";

const { mockFindFirst, mockNotFound } = vi.hoisted(() => ({
  mockFindFirst: vi.fn(),
  mockNotFound: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth", () => ({
  auth: {
    api: {
      getSession: vi.fn(),
    },
  },
}));
vi.mock("next/headers", () => ({
  headers: vi.fn(),
  cookies: vi.fn(),
}));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    page: {
      findFirst: mockFindFirst,
    },
  },
}));
vi.mock("next/navigation", () => ({
  redirect: vi.fn(),
  notFound: mockNotFound,
}));

import { requireActivePage } from "@/features/authentication/services/access-control.service";

describe("RBAC Page Guards", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("requireActivePage", () => {
    it("calls notFound() when page is inactive", async () => {
      mockFindFirst.mockResolvedValue({ isActive: false });
      await expect(requireActivePage("/menu")).rejects.toThrow("NEXT_NOT_FOUND");
    });

    it("calls notFound() when page is missing", async () => {
      mockFindFirst.mockResolvedValue(null);
      await expect(requireActivePage("/menu")).rejects.toThrow("NEXT_NOT_FOUND");
    });

    it("resolves when page is active", async () => {
      mockFindFirst.mockResolvedValue({ isActive: true });
      await expect(requireActivePage("/menu")).resolves.toBeUndefined();
    });
  });
});
