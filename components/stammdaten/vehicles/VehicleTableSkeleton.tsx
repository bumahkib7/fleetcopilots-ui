// ============================================================================
// Vehicle Table Skeleton - Stammdaten
// ============================================================================

import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";

export function VehicleTableSkeleton() {
  return (
    <div className="space-y-4">
      {/* Filters Skeleton */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        {/* Search Input Skeleton */}
        <Skeleton className="h-10 w-full max-w-sm" />

        {/* Type Filter Skeleton */}
        <Skeleton className="h-10 w-[180px]" />

        {/* Status Filter Skeleton */}
        <Skeleton className="h-10 w-[180px]" />
      </div>

      {/* Table Skeleton */}
      <Card>
        <div className="p-4">
          {/* Table Header Skeleton */}
          <div className="grid grid-cols-[1.5fr_1fr_1.5fr_1fr_1fr_1fr_80px] gap-4 border-b pb-3 mb-4">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-16" />
          </div>

          {/* Table Rows Skeleton */}
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="grid grid-cols-[1.5fr_1fr_1.5fr_1fr_1fr_1fr_80px] gap-4 items-center py-3 border-b last:border-b-0"
            >
              {/* Registration */}
              <Skeleton className="h-5 w-24" />

              {/* Type Badge */}
              <Skeleton className="h-6 w-16 rounded-full" />

              {/* Make/Model */}
              <Skeleton className="h-5 w-32" />

              {/* Status Badge */}
              <Skeleton className="h-6 w-20 rounded-full" />

              {/* Driver */}
              <Skeleton className="h-4 w-24" />

              {/* Location */}
              <Skeleton className="h-4 w-20" />

              {/* Actions */}
              <Skeleton className="h-8 w-8 rounded-md" />
            </div>
          ))}
        </div>

        {/* Pagination Skeleton */}
        <div className="flex items-center justify-between border-t px-4 py-4">
          <Skeleton className="h-4 w-32" />
          <div className="flex items-center gap-2">
            <Skeleton className="h-8 w-8" />
            <Skeleton className="h-8 w-8" />
            <Skeleton className="h-8 w-8" />
            <Skeleton className="h-8 w-8" />
          </div>
        </div>
      </Card>
    </div>
  );
}
