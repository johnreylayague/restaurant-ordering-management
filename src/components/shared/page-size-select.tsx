"use client";

import { useRouter } from "next/navigation";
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

  const optionStrings = PAGE_SIZE_OPTIONS.map(String);
  const allOptions = optionStrings.includes(currentValue) || currentValue === "all"
    ? optionStrings
    : [...optionStrings, currentValue].sort((a, b) => Number(a) - Number(b));

  function handleChange(value: string | null) {
    if (!value) return;
    const nextSize = value === "all" ? "all" : Number(value);
    const href = buildPageHref(pathname, searchParams, 1, nextSize);
    router.push(href);
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-muted-foreground">Rows per page</span>
      <Select value={currentValue} onValueChange={handleChange}>
        <SelectTrigger
          size="sm"
          className="w-[76px]"
          aria-label="Rows per page"
        >
          <SelectValue />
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
    </div>
  );
}
