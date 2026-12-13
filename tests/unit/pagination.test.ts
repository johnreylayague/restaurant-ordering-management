import { describe, expect, it } from "vitest";
import {
  ALL_PAGE_SIZE_CAP,
  buildPageHref,
  buildPaginatedResult,
  DEFAULT_PAGE,
  DEFAULT_PAGE_SIZE,
  getVisiblePageNumbers,
  parsePaginationParams,
} from "@/lib/pagination";

describe("parsePaginationParams", () => {
  it("returns defaults when input is empty", () => {
    expect(parsePaginationParams(undefined)).toEqual({
      page: DEFAULT_PAGE,
      pageSize: DEFAULT_PAGE_SIZE,
      skip: 0,
      take: DEFAULT_PAGE_SIZE,
      isAll: false,
    });
  });

  it("parses valid page and pageSize from record", () => {
    expect(parsePaginationParams({ page: "3", pageSize: "10" })).toEqual({
      page: 3,
      pageSize: 10,
      skip: 20,
      take: 10,
      isAll: false,
    });
  });

  it("parses from URLSearchParams", () => {
    const params = new URLSearchParams("page=2&pageSize=25");
    expect(parsePaginationParams(params)).toEqual({
      page: 2,
      pageSize: 25,
      skip: 25,
      take: 25,
      isAll: false,
    });
  });

  it("supports pageSize=all with safe server cap", () => {
    expect(parsePaginationParams({ page: "3", pageSize: "all" })).toEqual({
      page: 1,
      pageSize: ALL_PAGE_SIZE_CAP,
      skip: 0,
      take: ALL_PAGE_SIZE_CAP,
      isAll: true,
    });
  });

  it("falls back safely on invalid or out-of-bounds values", () => {
    expect(parsePaginationParams({ page: "-5", pageSize: "9999" })).toEqual({
      page: DEFAULT_PAGE,
      pageSize: DEFAULT_PAGE_SIZE,
      skip: 0,
      take: DEFAULT_PAGE_SIZE,
      isAll: false,
    });
  });
});

describe("buildPaginatedResult", () => {
  it("computes pagination metadata accurately", () => {
    const result = buildPaginatedResult(["a", "b"], 45, {
      page: 2,
      pageSize: 20,
    });

    expect(result.meta).toEqual({
      page: 2,
      pageSize: 20,
      total: 45,
      totalPages: 3,
      hasPreviousPage: true,
      hasNextPage: true,
      isAll: false,
    });
  });

  it("handles empty totals cleanly", () => {
    const result = buildPaginatedResult([], 0, { page: 1, pageSize: 20 });
    expect(result.meta).toEqual({
      page: 1,
      pageSize: 20,
      total: 0,
      totalPages: 1,
      hasPreviousPage: false,
      hasNextPage: false,
      isAll: false,
    });
  });
});

describe("getVisiblePageNumbers", () => {
  it("returns all pages when totalPages is small", () => {
    expect(getVisiblePageNumbers(2, 5)).toEqual([1, 2, 3, 4, 5]);
  });

  it("shows right ellipsis near the start", () => {
    expect(getVisiblePageNumbers(2, 10)).toEqual([1, 2, 3, 4, 5, "ellipsis", 10]);
  });

  it("shows both ellipses in the middle", () => {
    expect(getVisiblePageNumbers(5, 10)).toEqual([
      1,
      "ellipsis",
      4,
      5,
      6,
      "ellipsis",
      10,
    ]);
  });

  it("shows left ellipsis near the end", () => {
    expect(getVisiblePageNumbers(9, 10)).toEqual([1, "ellipsis", 6, 7, 8, 9, 10]);
  });
});

describe("buildPageHref", () => {
  it("preserves existing query params and omits page=1", () => {
    expect(
      buildPageHref("/admin/orders", { status: "PENDING", page: "3" }, 1),
    ).toBe("/admin/orders?status=PENDING");
  });

  it("sets page param for pages > 1", () => {
    expect(
      buildPageHref("/admin/orders", { status: "PENDING" }, 2),
    ).toBe("/admin/orders?status=PENDING&page=2");
  });
});
