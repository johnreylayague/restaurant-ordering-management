import { z } from "zod";

export const DEFAULT_PAGE = 1;
export const DEFAULT_PAGE_SIZE = 10;
export const MAX_PAGE_SIZE = 100;
export const ALL_PAGE_SIZE_CAP = 500;
export const PAGE_SIZE_OPTIONS = [5, 10, 15, 20, 50] as const;

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).catch(DEFAULT_PAGE),
  pageSize: z.coerce
    .number()
    .int()
    .min(1)
    .max(MAX_PAGE_SIZE)
    .catch(DEFAULT_PAGE_SIZE),
});

export interface PaginationParams {
  page: number;
  pageSize: number;
  skip: number;
  take: number;
  isAll: boolean;
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
  isAll?: boolean;
}

export interface PaginatedResult<T> {
  items: T[];
  meta: PaginationMeta;
}

export type PageToken = number | "ellipsis";

/**
 * Parse and clamp pagination query params from Next.js `searchParams` or `URLSearchParams`.
 */
export function parsePaginationParams(
  input:
    | Record<string, string | string[] | undefined>
    | URLSearchParams
    | undefined,
  defaults?: { pageSize?: number },
): PaginationParams {
  const defaultPageSize = Math.min(
    Math.max(1, defaults?.pageSize ?? DEFAULT_PAGE_SIZE),
    MAX_PAGE_SIZE,
  );

  const rawPage =
    input instanceof URLSearchParams
      ? (input.get("page") ?? undefined)
      : Array.isArray(input?.page)
        ? input.page[0]
        : input?.page;

  const rawPageSize =
    input instanceof URLSearchParams
      ? (input.get("pageSize") ?? undefined)
      : Array.isArray(input?.pageSize)
        ? input.pageSize[0]
        : input?.pageSize;

  if (rawPageSize?.toLowerCase() === "all") {
    return {
      page: 1,
      pageSize: ALL_PAGE_SIZE_CAP,
      skip: 0,
      take: ALL_PAGE_SIZE_CAP,
      isAll: true,
    };
  }

  const parsed = paginationSchema.parse({
    page: rawPage ?? DEFAULT_PAGE,
    pageSize: rawPageSize ?? defaultPageSize,
  });

  return {
    page: parsed.page,
    pageSize: parsed.pageSize,
    skip: (parsed.page - 1) * parsed.pageSize,
    take: parsed.pageSize,
    isAll: false,
  };
}

/**
 * Wrap Prisma `findMany` items and `count` into a standardized paginated response.
 */
export function buildPaginatedResult<T>(
  items: T[],
  total: number,
  params: Pick<PaginationParams, "page" | "pageSize"> & { isAll?: boolean },
): PaginatedResult<T> {
  const safeTotal = Math.max(0, total);
  const isAll = Boolean(params.isAll);
  const totalPages = isAll
    ? 1
    : Math.max(1, Math.ceil(safeTotal / params.pageSize));
  const currentPage = isAll ? 1 : Math.min(Math.max(1, params.page), totalPages);

  return {
    items,
    meta: {
      page: currentPage,
      pageSize: params.pageSize,
      total: safeTotal,
      totalPages,
      hasPreviousPage: !isAll && currentPage > 1,
      hasNextPage: !isAll && currentPage < totalPages,
      isAll,
    },
  };
}

/**
 * Generate compact page number tokens with ellipses for pagination controls.
 */
export function getVisiblePageNumbers(
  currentPage: number,
  totalPages: number,
  siblingCount = 1,
): PageToken[] {
  if (totalPages <= 1) return [1];

  const totalNumbers = siblingCount * 2 + 5; // first, last, current, 2*siblings, 2 ellipses
  if (totalPages <= totalNumbers) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const leftSibling = Math.max(currentPage - siblingCount, 1);
  const rightSibling = Math.min(currentPage + siblingCount, totalPages);

  const showLeftEllipsis = leftSibling > 2;
  const showRightEllipsis = rightSibling < totalPages - 1;

  if (!showLeftEllipsis && showRightEllipsis) {
    const leftCount = 3 + siblingCount * 2;
    const leftRange = Array.from({ length: leftCount }, (_, i) => i + 1);
    return [...leftRange, "ellipsis", totalPages];
  }

  if (showLeftEllipsis && !showRightEllipsis) {
    const rightCount = 3 + siblingCount * 2;
    const rightStart = totalPages - rightCount + 1;
    const rightRange = Array.from(
      { length: rightCount },
      (_, i) => rightStart + i,
    );
    return [1, "ellipsis", ...rightRange];
  }

  const middleRange = Array.from(
    { length: rightSibling - leftSibling + 1 },
    (_, i) => leftSibling + i,
  );
  return [1, "ellipsis", ...middleRange, "ellipsis", totalPages];
}

/**
 * Build a URL preserving existing query params while updating `page` (and optionally `pageSize`).
 */
export function buildPageHref(
  pathname: string,
  searchParams:
    | Record<string, string | string[] | undefined>
    | URLSearchParams
    | undefined,
  page: number,
  pageSize?: number | "all",
): string {
  const next = new URLSearchParams();

  if (searchParams instanceof URLSearchParams) {
    searchParams.forEach((value, key) => {
      next.append(key, value);
    });
  } else if (searchParams) {
    for (const [key, value] of Object.entries(searchParams)) {
      if (typeof value === "string" && value.length > 0) {
        next.set(key, value);
      } else if (Array.isArray(value)) {
        for (const item of value) {
          if (item.length > 0) next.append(key, item);
        }
      }
    }
  }

  if (page <= 1) {
    next.delete("page");
  } else {
    next.set("page", String(page));
  }

  if (pageSize !== undefined) {
    next.set("pageSize", String(pageSize));
  }

  const query = next.toString();
  return query ? `${pathname}?${query}` : pathname;
}

/**
 * Safely extract a single trimmed string query param with a max length cap.
 */
export function getQueryParam(
  searchParams: Record<string, string | string[] | undefined> | undefined,
  key: string,
  maxLength = 100,
): string {
  const raw = searchParams?.[key];
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}
