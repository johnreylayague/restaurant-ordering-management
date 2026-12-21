import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  buildPageHref,
  getVisiblePageNumbers,
  type PaginationMeta,
} from "@/lib/pagination";
import { cn } from "@/lib/utils";
import { PageSizeSelect } from "@/components/shared/page-size-select";

interface PaginationControlsProps {
  meta: PaginationMeta;
  pathname: string;
  searchParams?: Record<string, string | string[] | undefined>;
  className?: string;
  itemLabel?: string;
}

export function PaginationControls({
  meta,
  pathname,
  searchParams,
  className,
  itemLabel = "results",
}: PaginationControlsProps) {
  const { page, pageSize, total, totalPages, hasPreviousPage, hasNextPage } =
    meta;

  if (total === 0) return null;

  const rawPageSize = Array.isArray(searchParams?.pageSize)
    ? searchParams.pageSize[0]
    : searchParams?.pageSize;
  const isAll = meta.isAll || rawPageSize?.toLowerCase() === "all";
  const currentSelectValue = isAll ? "all" : String(pageSize);

  const start = total === 0 ? 0 : isAll ? 1 : (page - 1) * pageSize + 1;
  const end = isAll ? total : Math.min(page * pageSize, total);
  const tokens = getVisiblePageNumbers(page, totalPages);

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-between gap-3 sm:flex-row",
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-4">
        <p className="text-sm text-muted-foreground">
          {total === 0 ? (
            <>No {itemLabel}</>
          ) : (
            <>
              Showing <span className="font-medium text-foreground">{start}</span>
              –<span className="font-medium text-foreground">{end}</span> of{" "}
              <span className="font-medium text-foreground">{total}</span>{" "}
              {itemLabel}
            </>
          )}
        </p>

        <PageSizeSelect
          pathname={pathname}
          searchParams={searchParams}
          currentValue={currentSelectValue}
        />
      </div>

      {!isAll && totalPages > 1 && (
        <Pagination className="mx-0 w-auto">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href={
                  hasPreviousPage
                    ? buildPageHref(pathname, searchParams, page - 1)
                    : undefined
                }
                aria-disabled={!hasPreviousPage}
                tabIndex={hasPreviousPage ? undefined : -1}
                className={
                  !hasPreviousPage ? "pointer-events-none opacity-50" : undefined
                }
              />
            </PaginationItem>

            {tokens.map((token, idx) => (
              <PaginationItem key={token === "ellipsis" ? `ellipsis-${idx}` : token}>
                {token === "ellipsis" ? (
                  <PaginationEllipsis />
                ) : (
                  <PaginationLink
                    href={buildPageHref(pathname, searchParams, token)}
                    isActive={token === page}
                  >
                    {token}
                  </PaginationLink>
                )}
              </PaginationItem>
            ))}

            <PaginationItem>
              <PaginationNext
                href={
                  hasNextPage
                    ? buildPageHref(pathname, searchParams, page + 1)
                    : undefined
                }
                aria-disabled={!hasNextPage}
                tabIndex={hasNextPage ? undefined : -1}
                className={
                  !hasNextPage ? "pointer-events-none opacity-50" : undefined
                }
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
}
