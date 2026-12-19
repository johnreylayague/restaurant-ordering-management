import { Skeleton } from "@/components/ui/skeleton";
import { RbacTableSkeleton } from "@/features/rbac/components/rbac-table-skeleton";

export default function AdminRbacLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading RBAC">
      <div className="space-y-2">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <div className="flex flex-wrap gap-2 rounded-xl border bg-card p-2 shadow-xs sm:w-fit">
        <Skeleton className="h-10 w-28 rounded-lg" />
        <Skeleton className="h-10 w-24 rounded-lg" />
        <Skeleton className="h-10 w-32 rounded-lg" />
        <Skeleton className="h-10 w-32 rounded-lg" />
        <Skeleton className="h-10 w-24 rounded-lg" />
      </div>
      <RbacTableSkeleton />
    </div>
  );
}
