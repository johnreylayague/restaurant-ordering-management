import Link from "next/link";
import { LuSearchX, LuUtensilsCrossed } from "react-icons/lu";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { AddTableForm } from "@/features/tables/components/add-table-form";
import { TableCard, type TableItem } from "@/features/tables/components/table-card";

export function TablesBoard({
  tables,
  canManage = true,
  hasActiveFilters = false,
}: {
  tables: TableItem[];
  canManage?: boolean;
  hasActiveFilters?: boolean;
}) {
  return (
    <div className="space-y-6">
      {canManage && <AddTableForm />}

      {tables.length === 0 ? (
        <EmptyState
          icon={
            hasActiveFilters ? (
              <LuSearchX className="h-6 w-6" />
            ) : (
              <LuUtensilsCrossed className="h-6 w-6" />
            )
          }
          title={hasActiveFilters ? "No matching tables" : "No dining tables yet"}
          description={
            hasActiveFilters
              ? "No dining tables match your current search or status filter."
              : "Add your first dining table using the form above to start opening dine-in sessions."
          }
          action={
            hasActiveFilters ? (
              <Link
                href="/staff/tables"
                className={buttonVariants({ variant: "outline" })}
              >
                Clear filters
              </Link>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tables.map((table) => (
            <TableCard key={table.id} table={table} canManage={canManage} />
          ))}
        </div>
      )}
    </div>
  );
}
