"use client";

import { LuTriangleAlert } from "react-icons/lu";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  buildIndentedParentOptions,
  getMaxParentDepth,
  type PageHierarchyItem,
} from "@/features/rbac/services/page-hierarchy.utils";

interface PageParentSelectProps {
  id?: string;
  label?: string;
  pages: readonly PageHierarchyItem[];
  excludePageId?: number | null;
  value: number[];
  onChange: (parentIds: number[]) => void;
  disabled?: boolean;
  error?: string;
}

export function PageParentSelect({
  id = "page-parent-select",
  label = "Parent Pages",
  pages,
  excludePageId,
  value,
  onChange,
  disabled,
  error,
}: PageParentSelectProps) {
  const options = buildIndentedParentOptions(pages, excludePageId);
  const maxDepth = getMaxParentDepth(value, options);

  const toggleParent = (targetId: number) => {
    if (value.includes(targetId)) {
      onChange(value.filter((item) => item !== targetId));
    } else {
      onChange([...value, targetId]);
    }
  };

  return (
    <div className="space-y-2" id={id}>
      <div className="flex items-center justify-between gap-2">
        <Label>{label}</Label>
        <span className="text-xs text-muted-foreground">
          {value.length === 0
            ? "Top level (no parent)"
            : `${value.length} selected`}
        </span>
      </div>
      {options.length === 0 ? (
        <p className="rounded-md border border-dashed p-3 text-xs text-muted-foreground">
          No eligible parent pages available in this scope.
        </p>
      ) : (
        <div
          role="group"
          aria-label={label}
          className="max-h-40 space-y-2 overflow-y-auto rounded-md border p-3"
        >
          {options.map((option) => (
            <label
              key={option.id}
              className="flex cursor-pointer items-center gap-2.5 text-sm"
            >
              <Checkbox
                checked={value.includes(option.id)}
                onCheckedChange={() => toggleParent(option.id)}
                disabled={disabled}
              />
              <span>
                {option.depth > 0 ? `${"— ".repeat(option.depth)}` : ""}
                {option.displayName}{" "}
                <span className="font-mono text-xs text-muted-foreground">
                  ({option.pathPattern})
                </span>
              </span>
            </label>
          ))}
        </div>
      )}
      {maxDepth > 3 && (
        <p className="flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400">
          <LuTriangleAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Nesting deeper than 3 levels can be hard to navigate in dropdown menus.
        </p>
      )}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
