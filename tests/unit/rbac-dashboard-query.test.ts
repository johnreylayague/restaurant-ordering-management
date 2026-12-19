import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  mockGroupCount,
  mockGroupFindMany,
  mockRoleCount,
  mockRoleFindMany,
  mockPermissionCount,
  mockPermissionFindMany,
  mockUserCount,
  mockUserFindMany,
  mockPageCount,
  mockPageFindMany,
} = vi.hoisted(() => ({
  mockGroupCount: vi.fn(),
  mockGroupFindMany: vi.fn(),
  mockRoleCount: vi.fn(),
  mockRoleFindMany: vi.fn(),
  mockPermissionCount: vi.fn(),
  mockPermissionFindMany: vi.fn(),
  mockUserCount: vi.fn(),
  mockUserFindMany: vi.fn(),
  mockPageCount: vi.fn(),
  mockPageFindMany: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    group: { count: mockGroupCount, findMany: mockGroupFindMany },
    role: { count: mockRoleCount, findMany: mockRoleFindMany },
    permission: {
      count: mockPermissionCount,
      findMany: mockPermissionFindMany,
    },
    user: { count: mockUserCount, findMany: mockUserFindMany },
    page: { count: mockPageCount, findMany: mockPageFindMany },
  },
}));

import { getRbacDashboardData } from "@/features/rbac/services/rbac-admin.service";

describe("getRbacDashboardData active-tab fetching", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGroupCount.mockResolvedValue(2);
    mockRoleCount.mockResolvedValue(4);
    mockPermissionCount.mockResolvedValue(12);
    mockUserCount.mockResolvedValue(6);
    mockPageCount.mockResolvedValue(9);

    mockGroupFindMany.mockResolvedValue([]);
    mockRoleFindMany.mockResolvedValue([]);
    mockPermissionFindMany.mockResolvedValue([]);
    mockUserFindMany.mockResolvedValue([]);
    mockPageFindMany.mockResolvedValue([]);
  });

  it("queries only permissions table on the permissions tab plus all 5 counts", async () => {
    const data = await getRbacDashboardData({ tab: "permissions" });

    expect(data.activeTab).toBe("permissions");
    expect(data.counts).toEqual({
      groups: 2,
      roles: 4,
      permissions: 12,
      users: 6,
      pages: 9,
    });

    expect(mockPermissionFindMany).toHaveBeenCalledTimes(1);
    expect(mockGroupFindMany).not.toHaveBeenCalled();
    expect(mockRoleFindMany).not.toHaveBeenCalled();
    expect(mockUserFindMany).not.toHaveBeenCalled();
    expect(mockPageFindMany).not.toHaveBeenCalled();
  });

  it("queries only groups and role lookups on the groups tab", async () => {
    const data = await getRbacDashboardData({ tab: "groups" });

    expect(data.activeTab).toBe("groups");
    expect(mockGroupFindMany).toHaveBeenCalledTimes(1);
    expect(mockRoleFindMany).toHaveBeenCalledTimes(1);
    expect(mockPermissionFindMany).not.toHaveBeenCalled();
    expect(mockUserFindMany).not.toHaveBeenCalled();
    expect(mockPageFindMany).not.toHaveBeenCalled();
  });

  it("queries only users and role/group lookups on the users tab", async () => {
    const data = await getRbacDashboardData({ tab: "users" });

    expect(data.activeTab).toBe("users");
    expect(mockUserFindMany).toHaveBeenCalledTimes(1);
    expect(mockRoleFindMany).toHaveBeenCalledTimes(1);
    expect(mockGroupFindMany).toHaveBeenCalledTimes(1);
    expect(mockPermissionFindMany).not.toHaveBeenCalled();
    expect(mockPageFindMany).not.toHaveBeenCalled();
  });
});
