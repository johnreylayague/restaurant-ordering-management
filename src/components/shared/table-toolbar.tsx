"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { LuLoaderCircle, LuSearch, LuX } from "react-icons/lu";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export interface TableFilterOption {
  value: string;
  label: string;
}

export interface TableFilterConfig {
  key: string;
  label: string;
  allLabel?: string;
  options: TableFilterOption[];
}

interface TableToolbarProps {
  searchPlaceholder?: string;
  searchAriaLabel?: string;
  searchParamKey?: string;
  debounceMs?: number;
  filters?: TableFilterConfig[];
  className?: string;
}

const ALL_VALUE = "__ALL__";

export function TableToolbar({
  searchPlaceholder = "Search...",
  searchAriaLabel = "Search table",
  searchParamKey = "q",
  debounceMs = 350,
  filters = [],
  className,
}: TableToolbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const currentQuery = searchParams.get(searchParamKey) ?? "";
  const [searchValue, setSearchValue] = useState(currentQuery);
  const lastCommittedRef = useRef(currentQuery);

  // Sync local input when URL changes externally (e.g. back/forward or reset)
  useEffect(() => {
    if (currentQuery !== lastCommittedRef.current) {
      lastCommittedRef.current = currentQuery;
      setSearchValue(currentQuery);
    }
  }, [currentQuery]);

  // Debounced search: navigate after the user stops typing
  useEffect(() => {
    const trimmed = searchValue.trim();
    if (trimmed === lastCommittedRef.current.trim()) {
      return;
    }

    const timer = window.setTimeout(() => {
      const next = new URLSearchParams(searchParams.toString());
      if (trimmed.length > 0) {
        next.set(searchParamKey, trimmed);
      } else {
        next.delete(searchParamKey);
      }
      next.delete("page");
      lastCommittedRef.current = trimmed;
      const qs = next.toString();
      startTransition(() => {
        router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
      });
    }, debounceMs);

    return () => window.clearTimeout(timer);
  }, [searchValue, debounceMs, pathname, router, searchParamKey, searchParams]);

  function handleFilterChange(key: string, value: string | null) {
    const next = new URLSearchParams(searchParams.toString());
    if (!value || value === ALL_VALUE) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    next.delete("page");
    const qs = next.toString();
    startTransition(() => {
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    });
  }

  function handleClearAllFilters() {
    const next = new URLSearchParams(searchParams.toString());
    next.delete(searchParamKey);
    for (const f of filters) {
      next.delete(f.key);
    }
    next.delete("page");
    lastCommittedRef.current = "";
    setSearchValue("");
    const qs = next.toString();
    startTransition(() => {
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    });
  }

  const hasActiveFilters =
    searchValue.trim().length > 0 ||
    filters.some((f) => Boolean(searchParams.get(f.key)));

  return (
    <div
      aria-busy={isPending}
      className={cn(
        "flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center",
        className,
      )}
    >
      <div className="relative flex-1 sm:min-w-[240px] sm:max-w-sm">
        {isPending ? (
          <LuLoaderCircle
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-primary"
            aria-hidden="true"
          />
        ) : (
          <LuSearch
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
        )}
        <Input
          type="text"
          role="searchbox"
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchAriaLabel}
          className="pl-9 pr-8"
        />
        {searchValue.length > 0 && (
          <button
            type="button"
            onClick={() => setSearchValue("")}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-sm p-0.5 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <LuX className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {filters.map((filter) => {
        const currentValue = searchParams.get(filter.key) ?? ALL_VALUE;
        const allLabel = filter.allLabel ?? `All ${filter.label}`;
        const selectedLabel =
          currentValue === ALL_VALUE
            ? allLabel
            : (filter.options.find((opt) => opt.value === currentValue)
                ?.label ?? allLabel);
        return (
          <Select
            key={filter.key}
            value={currentValue}
            onValueChange={(val) => handleFilterChange(filter.key, val)}
          >
            <SelectTrigger
              aria-label={`Filter by ${filter.label}`}
              className="w-full sm:w-[170px]"
            >
              <SelectValue>{selectedLabel}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_VALUE}>{allLabel}</SelectItem>
              {filter.options.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      })}

      {hasActiveFilters && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleClearAllFilters}
          className="h-8 border-destructive/40 bg-destructive/10 px-3 text-xs font-medium text-destructive hover:bg-destructive/20 hover:text-destructive"
        >
          <LuX className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
          Clear
        </Button>
      )}
    </div>
  );
}
