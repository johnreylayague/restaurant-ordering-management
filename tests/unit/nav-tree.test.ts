import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/prisma", () => ({ prisma: {} }));

import {
  buildNavTree,
  type EvaluatablePage,
} from "@/features/rbac/services/evaluator";
import {
  buildIndentedParentOptions,
  getDescendantIds,
  getMaxParentDepth,
} from "@/features/rbac/services/page-hierarchy.utils";

function makePage(
  overrides: Partial<EvaluatablePage> & {
    id: number;
    pathPattern: string;
    displayName: string;
  },
): EvaluatablePage {
  return {
    description: null,
    sortOrder: 0,
    isActive: true,
    isPublic: true,
    showInNav: true,
    icon: null,
    requiredPermissionCode: null,
    parentIds: [],
    navPermissionCodes: [],
    ...overrides,
  };
}

describe("buildNavTree (multi-parent & pruning)", () => {
  it("orders siblings by sortOrder and supports a child under multiple parents", () => {
    const pages = [
      makePage({ id: 1, pathPattern: "/b", displayName: "B", sortOrder: 20 }),
      makePage({ id: 2, pathPattern: "/a", displayName: "A", sortOrder: 10 }),
      makePage({
        id: 3,
        pathPattern: "/shared",
        displayName: "Shared",
        sortOrder: 10,
        parentIds: [1, 2],
      }),
      makePage({
        id: 4,
        pathPattern: "/shared/deep",
        displayName: "Deep",
        sortOrder: 1,
        parentIds: [3],
      }),
    ];

    const tree = buildNavTree(pages, "/shared/deep");
    expect(tree.map((n) => n.displayName)).toEqual(["A", "B"]);
    expect(tree[0].children.map((n) => n.displayName)).toEqual(["Shared"]);
    expect(tree[1].children.map((n) => n.displayName)).toEqual(["Shared"]);
    expect(tree[0].children[0].children[0].displayName).toBe("Deep");
    expect(tree[0].isActive).toBe(true);
    expect(tree[1].isActive).toBe(true);
  });

  it("prunes children whose parents are all missing (inactive or hidden)", () => {
    const pages = [
      makePage({ id: 1, pathPattern: "/", displayName: "Home", sortOrder: 1 }),
      makePage({
        id: 3,
        pathPattern: "/research/papers",
        displayName: "Papers",
        sortOrder: 2,
        parentIds: [2],
      }),
      makePage({
        id: 4,
        pathPattern: "/research/papers/2026",
        displayName: "2026",
        sortOrder: 3,
        parentIds: [3],
      }),
    ];

    const tree = buildNavTree(pages, "/");
    expect(tree.map((n) => n.displayName)).toEqual(["Home"]);
  });
});

describe("page-hierarchy.utils", () => {
  const items = [
    { id: 1, displayName: "Research", pathPattern: "/research", parentIds: [], sortOrder: 1 },
    { id: 2, displayName: "For Researchers", pathPattern: "/research/for-researchers", parentIds: [1], sortOrder: 2 },
    { id: 3, displayName: "Napolyon", pathPattern: "/research/for-researchers/napolyon", parentIds: [2], sortOrder: 3 },
    { id: 4, displayName: "Leo", pathPattern: "/research/for-researchers/napolyon/leo", parentIds: [3], sortOrder: 4 },
    { id: 5, displayName: "About", pathPattern: "/about", parentIds: [], sortOrder: 5 },
  ];

  it("collects all descendant IDs", () => {
    expect(Array.from(getDescendantIds(1, items)).sort()).toEqual([2, 3, 4]);
    expect(Array.from(getDescendantIds(3, items))).toEqual([4]);
    expect(Array.from(getDescendantIds(5, items))).toEqual([]);
  });

  it("excludes self and descendants from indented parent options", () => {
    const options = buildIndentedParentOptions(items, 2);
    expect(options.map((o) => ({ id: o.id, depth: o.depth }))).toEqual([
      { id: 1, depth: 0 },
      { id: 5, depth: 0 },
    ]);
  });

  it("computes max resulting nesting depth for warning check", () => {
    const options = buildIndentedParentOptions(items, null);
    expect(getMaxParentDepth([], options)).toBe(0);
    expect(getMaxParentDepth([1], options)).toBe(1);
    expect(getMaxParentDepth([1, 4], options)).toBe(4);
  });
});
