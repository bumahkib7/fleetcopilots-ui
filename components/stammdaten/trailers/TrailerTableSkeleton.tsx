// ============================================================================
// Trailer Table Skeleton - Loading State
// ============================================================================

import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";

export function TrailerTableSkeleton() {
  return (
    <div className="space-y-4">
      {/* Filters Skeleton */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Skeleton className="h-10 w-full max-w-sm" />
        <Skeleton className="h-10 w-[200px]" />
        <Skeleton className="h-10 w-[180px]" />
      </div>

      {/* Table Skeleton */}
      <Card>
        <div className="p-4">
          {/* Header Row */}
          <div className="mb-4 flex items-center gap-4">
            <Skeleton className="h-4 w-[120px]" />
            <Skeleton className="h-4 w-[100px]" />
            <Skeleton className="h-4 w-[140px]" />
            <Skeleton className="h-4 w-[100px]" />
            <Skeleton className="h-4 w-[80px]" />
            <Skeleton className="h-4 w-[80px]" />
            <Skeleton className="h-4 w-[60px]" />
          </div>

          {/* Data Rows */}
          {[...Array(5)].map((_, i) => (
            <div key={i} className="mb-3 flex items-center gap-4 py-3">
              <Skeleton className="h-4 w-[120px]" />
              <Skeleton className="h-6 w-[100px]" />
              <Skeleton className="h-4 w-[140px]" />
              <Skeleton className="h-4 w-[100px]" />
              <Skeleton className="h-6 w-[80px]" />
              <Skeleton className="h-6 w-[80px]" />
              <Skeleton className="h-8 w-8 rounded-md" />
            </div>
          ))}

          {/* Pagination Skeleton */}
          <div className="mt-4 flex items-center justify-between">
            <Skeleton className="h-4 w-[100px]" />
            <div className="flex items-center gap-2">
              <Skeleton className="h-8 w-8" />
              <Skeleton className="h-8 w-8" />
              <Skeleton className="h-8 w-8" />
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
