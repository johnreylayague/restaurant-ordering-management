import { describe, it, expect, vi, beforeEach } from "vitest";

const { mockgetCurrentUserAccess, mockFindFirst, mockRedirect, mockNotFound } =
  vi.hoisted(() => ({
    mockgetCurrentUserAccess: vi.fn(),
    mockFindFirst: vi.fn(),
    mockRedirect: vi.fn((url: string) => {
      throw new Error(`NEXT_REDIRECT:${url}`);
    }),
    mockNotFound: vi.fn(() => {
      throw new Error("NEXT_NOT_FOUND");
    }),
  }));

vi.mock("server-only", () => ({}));
vi.mock("@/features/authentication/services/rbac", () => ({
  getCurrentUserAccess: mockgetCurrentUserAccess,
}));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    page: {
      findFirst: mockFindFirst,
    },
  },
}));
vi.mock("next/navigation", () => ({
  redirect: mockRedirect,
  notFound: mockNotFound,
}));

import {
  normalizePathCandidates,
  requireActionPermission,
  requireActivePage,
  requirePagePermission,
} from "@/features/rbac/services/guards";
import { PERMISSIONS } from "@/features/authentication/constants/permissions";

describe("RBAC Guards", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("normalizePathCandidates", () => {
    it("returns both raw and trailing-slash-normalized paths", () => {
      expect(normalizePathCandidates("/admin/rbac")).toEqual([
        "/admin/rbac",
        "/admin/rbac/",
      ]);
      expect(normalizePathCandidates("/admin/rbac/")).toEqual([
        "/admin/rbac/",
        "/admin/rbac",
      ]);
      expect(normalizePathCandidates("/")).toEqual(["/"]);
    });
  });

  describe("requireActionPermission", () => {
    it("returns 401 JSON when unauthenticated", async () => {
      mockgetCurrentUserAccess.mockResolvedValue(null);
      const res = await requireActionPermission(PERMISSIONS.ADMIN_ACCESS);
      expect(res.userAccess).toBeUndefined();
      expect(res.error?.status).toBe(401);
      const body = await res.error?.json();
      expect(body).toEqual({
        success: false,
        error: "Authentication required. Please sign in.",
        login_url: "/sign-in",
      });
    });

    it("returns 403 JSON when missing permission", async () => {
      mockgetCurrentUserAccess.mockResolvedValue({
        userId: "u1",
        email: "a@b.com",
        name: "Test",
        roles: ["customer"],
        permissions: new Set(["portal.customer.access"]),
      });
      const res = await requireActionPermission(PERMISSIONS.ADMIN_ACCESS);
      expect(res.userAccess).toBeUndefined();
      expect(res.error?.status).toBe(403);
      const body = await res.error?.json();
      expect(body).toEqual({
        success: false,
        error: `Permission denied: '${PERMISSIONS.ADMIN_ACCESS}' is required to perform this action.`,
      });
    });

    it("returns userAccess when authorized", async () => {
      const userAccess = {
        userId: "u1",
        email: "a@b.com",
        name: "Test",
        roles: ["admin"],
        permissions: new Set([PERMISSIONS.ADMIN_ACCESS]),
      };
      mockgetCurrentUserAccess.mockResolvedValue(userAccess);
      const res = await requireActionPermission(PERMISSIONS.ADMIN_ACCESS);
      expect(res.error).toBeUndefined();
      expect(res.userAccess).toEqual(userAccess);
    });
  });

  describe("requirePagePermission", () => {
    it("calls notFound() when matching page is inactive", async () => {
      mockFindFirst.mockResolvedValue({ isActive: false });
      await expect(
        requirePagePermission(PERMISSIONS.ADMIN_ACCESS, "/admin/rbac"),
      ).rejects.toThrow("NEXT_NOT_FOUND");
      expect(mockNotFound).toHaveBeenCalledTimes(1);
    });

    it("redirects to /sign-in?next=... when unauthenticated", async () => {
      mockFindFirst.mockResolvedValue({ isActive: true });
      mockgetCurrentUserAccess.mockResolvedValue(null);
      await expect(
        requirePagePermission(
          PERMISSIONS.ADMIN_ACCESS,
          "/admin/rbac",
          "tab=groups",
        ),
      ).rejects.toThrow("NEXT_REDIRECT:/sign-in?next=%2Fadmin%2Frbac%3Ftab%3Dgroups");
    });

    it("redirects to /403 when missing permission", async () => {
      mockFindFirst.mockResolvedValue({ isActive: true });
      mockgetCurrentUserAccess.mockResolvedValue({
        userId: "u1",
        email: "a@b.com",
        name: "Test",
        roles: ["customer"],
        permissions: new Set(),
      });
      await expect(
        requirePagePermission(PERMISSIONS.ADMIN_ACCESS, "/admin/rbac"),
      ).rejects.toThrow("NEXT_REDIRECT:/403");
    });

    it("returns userAccess when page is active and user has permission", async () => {
      const userAccess = {
        userId: "u1",
        email: "a@b.com",
        name: "Test",
        roles: ["admin"],
        permissions: new Set([PERMISSIONS.ADMIN_ACCESS]),
      };
      mockFindFirst.mockResolvedValue({ isActive: true });
      mockgetCurrentUserAccess.mockResolvedValue(userAccess);
      await expect(
        requirePagePermission(PERMISSIONS.ADMIN_ACCESS, "/admin/rbac"),
      ).resolves.toEqual(userAccess);
    });
  });

  describe("requireActivePage", () => {
    it("calls notFound() when public page is inactive", async () => {
      mockFindFirst.mockResolvedValue({ isActive: false });
      await expect(requireActivePage("/menu")).rejects.toThrow("NEXT_NOT_FOUND");
    });

    it("resolves when page is active or unregistered", async () => {
      mockFindFirst.mockResolvedValue(null);
      await expect(requireActivePage("/menu")).resolves.toBeUndefined();
    });
  });
});
