"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { LuLoaderCircle } from "react-icons/lu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { buildPageHref, PAGE_SIZE_OPTIONS } from "@/lib/pagination";

interface PageSizeSelectProps {
  pathname: string;
  searchParams?: Record<string, string | string[] | undefined>;
  currentValue: string;
}

export function PageSizeSelect({
  pathname,
  searchParams,
  currentValue,
}: PageSizeSelectProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const optionStrings = PAGE_SIZE_OPTIONS.map(String);
  const allOptions = optionStrings.includes(currentValue) || currentValue === "all"
    ? optionStrings
    : [...optionStrings, currentValue].sort((a, b) => Number(a) - Number(b));

  function handlePageSizeChange(value: string | null) {
    if (!value) return;
    const nextSize = value === "all" ? "all" : Number(value);
    const href = buildPageHref(pathname, searchParams, 1, nextSize);
    startTransition(() => {
      router.push(href);
    });
  }

  const displayLabel = currentValue === "all" ? "All" : currentValue;

  return (
    <div className="flex items-center gap-2" aria-busy={isPending}>
      <span className="text-sm text-muted-foreground">Rows per page</span>
      <Select
        value={currentValue}
        onValueChange={handlePageSizeChange}
        disabled={isPending}
      >
        <SelectTrigger
          size="sm"
          className="w-19"
          aria-label="Rows per page"
        >
          <SelectValue>{displayLabel}</SelectValue>
        </SelectTrigger>
        <SelectContent align="end">
          {allOptions.map((opt) => (
            <SelectItem key={opt} value={opt}>
              {opt}
            </SelectItem>
          ))}
          <SelectItem value="all">All</SelectItem>
        </SelectContent>
      </Select>
      {isPending && (
        <LuLoaderCircle
          className="h-3.5 w-3.5 animate-spin text-primary"
          aria-hidden="true"
        />
      )}
    </div>
  );
}
