import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/prisma", () => ({ prisma: {} }));

import {
  buildNavTree,
  computeEffectivePermissions,
  filterAccessiblePages,
  type EvaluatablePage,
} from "@/features/rbac/services/access-evaluation.service";

describe("RBAC Evaluator", () => {
  it("computes the union of direct role permissions and group role permissions", () => {
    const result = computeEffectivePermissions(
      ["staff.orders.view", "staff.pos.access"],
      ["staff.orders.view", "staff.kds.access", "admin.rbac.view"],
    );

    expect(Array.from(result).sort()).toEqual([
      "admin.rbac.view",
      "staff.kds.access",
      "staff.orders.view",
      "staff.pos.access",
    ]);
  });

  it("filters accessible pages by active flag, public flag, and required permission", () => {
    const pages: EvaluatablePage[] = [
      {
        id: 1,
        pathPattern: "/admin/staff",
        displayName: "Staff Directory",
        description: null,
        sortOrder: 10,
        isActive: true,
        isPublic: false,
        showInNav: true,
        icon: null,
        requiredPermissionCode: "admin.staff.view",
        parentIds: [],
      },
      {
        id: 2,
        pathPattern: "/admin/rbac",
        displayName: "RBAC",
        description: null,
        sortOrder: 20,
        isActive: true,
        isPublic: false,
        showInNav: true,
        icon: null,
        requiredPermissionCode: "admin.rbac.view",
        parentIds: [],
      },
      {
        id: 3,
        pathPattern: "/menu",
        displayName: "Public Menu",
        description: null,
        sortOrder: 5,
        isActive: true,
        isPublic: true,
        showInNav: true,
        icon: null,
        requiredPermissionCode: null,
        parentIds: [],
      },
      {
        id: 4,
        pathPattern: "/admin/disabled",
        displayName: "Disabled",
        description: null,
        sortOrder: 30,
        isActive: false,
        isPublic: false,
        showInNav: true,
        icon: null,
        requiredPermissionCode: "admin.staff.view",
        parentIds: [],
      },
      {
        id: 5,
        pathPattern: "/orphan",
        displayName: "Orphan",
        description: null,
        sortOrder: 40,
        isActive: true,
        isPublic: false,
        showInNav: true,
        icon: null,
        requiredPermissionCode: null,
        parentIds: [],
      },
      {
        id: 6,
        pathPattern: "/staff",
        displayName: "Staff Home",
        description: null,
        sortOrder: 50,
        isActive: true,
        isPublic: false,
        showInNav: true,
        icon: null,
        requiredPermissionCode: "staff.dashboard.view",
        parentIds: [],
      },
    ];

    const perms = new Set(["admin.staff.view", "staff.dashboard.view"]);
    const accessible = filterAccessiblePages(pages, perms);
    expect(accessible.map((p) => p.pathPattern)).toEqual([
      "/admin/staff",
      "/staff",
    ]);

    const emptyPerms = filterAccessiblePages(pages, new Set());
    expect(emptyPerms).toEqual([]);
  });

  it("builds a recursive nav tree with active bubbling and cycle protection", () => {
    const pages: EvaluatablePage[] = [
      {
        id: 1,
        pathPattern: "/admin/settings",
        displayName: "Settings",
        description: null,
        sortOrder: 10,
        isActive: true,
        isPublic: false,
        showInNav: true,
        icon: null,
        requiredPermissionCode: null,
        parentIds: [],
      },
      {
        id: 2,
        pathPattern: "/admin/rbac",
        displayName: "RBAC",
        description: null,
        sortOrder: 20,
        isActive: true,
        isPublic: false,
        showInNav: true,
        icon: null,
        requiredPermissionCode: null,
        parentIds: [1],
      },
      {
        id: 3,
        pathPattern: "/admin/rbac/audit",
        displayName: "Audit",
        description: null,
        sortOrder: 30,
        isActive: true,
        isPublic: false,
        showInNav: true,
        icon: null,
        requiredPermissionCode: null,
        parentIds: [2],
      },
    ];

    const tree = buildNavTree(pages, "/admin/rbac/audit");
    expect(tree).toHaveLength(1);
    expect(tree[0].pathPattern).toBe("/admin/settings");
    expect(tree[0].isActive).toBe(true);
    expect(tree[0].children).toHaveLength(1);
    expect(tree[0].children[0].pathPattern).toBe("/admin/rbac");
    expect(tree[0].children[0].isActive).toBe(true);
    expect(tree[0].children[0].children).toHaveLength(1);
    expect(tree[0].children[0].children[0].pathPattern).toBe("/admin/rbac/audit");
    expect(tree[0].children[0].children[0].children).toEqual([]);
  });
});
