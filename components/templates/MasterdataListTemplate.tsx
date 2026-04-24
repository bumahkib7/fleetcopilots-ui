// ============================================================================
// Masterdata List Template - Clean shadcn/Vercel-style
// ============================================================================
// Reusable template for all masterdata list pages
// Features: DataTable, search, filters, actions, clean design
// ============================================================================

"use client";

import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { DataTable } from "@/components/shared/DataTable";
import { Skeleton } from "@/components/ui/skeleton";
import type { ColumnDef } from "@tanstack/react-table";

// ============================================================================
// Types
// ============================================================================

export interface MasterdataListTemplateProps<TData> {
  // Page metadata
  title: string;
  titleDE: string;
  description: string;
  descriptionDE: string;

  // Icon component (Fluent Color Icon)
  icon: React.ComponentType<{ className?: string; width?: number; height?: number }>;

  // Data
  data: TData[];
  isLoading: boolean;

  // Table configuration
  columns: ColumnDef<TData, unknown>[];
  searchKey?: string;
  searchPlaceholderDE?: string;
  searchPlaceholderEN?: string;

  // Actions
  onCreateNew?: () => void;
  onRowClick?: (row: TData) => void;
  createButtonTextDE?: string;
  createButtonTextEN?: string;

  // Optional stats cards
  stats?: Array<{
    labelDE: string;
    labelEN: string;
    value: string | number;
    icon?: React.ComponentType<{ className?: string; width?: number; height?: number }>;
  }>;
}

// ============================================================================
// Component
// ============================================================================

export function MasterdataListTemplate<TData>({
  title,
  titleDE,
  description,
  descriptionDE,
  icon: Icon,
  data,
  isLoading,
  columns,
  searchKey,
  searchPlaceholderDE = "Suchen...",
  searchPlaceholderEN = "Search...",
  onCreateNew,
  onRowClick,
  createButtonTextDE = "Neu erstellen",
  createButtonTextEN = "Create New",
  stats,
}: MasterdataListTemplateProps<TData>) {
  const [searchValue, setSearchValue] = useState("");
  const locale = "de"; // TODO: Get from LocalizationContext when available

  // Localized content
  const pageTitle = locale === "de" ? titleDE : title;
  const pageDescription = locale === "de" ? descriptionDE : description;
  const searchPlaceholder = locale === "de" ? searchPlaceholderDE : searchPlaceholderEN;
  const createButtonText = locale === "de" ? createButtonTextDE : createButtonTextEN;

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 md:p-8">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Icon width={40} height={40} className="shrink-0" />
            <div>
              <h1 className="text-3xl font-semibold tracking-tight">{pageTitle}</h1>
              <p className="text-sm text-muted-foreground mt-1">{pageDescription}</p>
            </div>
          </div>
          {onCreateNew && (
            <Button onClick={onCreateNew} className="gap-2">
              <Plus className="h-4 w-4" />
              {createButtonText}
            </Button>
          )}
        </div>
      </div>

      {/* Stats Cards (Optional) */}
      {stats && stats.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, index) => (
            <Card key={index} className="shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">
                      {locale === "de" ? stat.labelDE : stat.labelEN}
                    </p>
                    <p className="text-2xl font-semibold">{stat.value}</p>
                  </div>
                  {stat.icon && (
                    <stat.icon width={32} height={32} className="opacity-80" />
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Main Content Card */}
      <Card className="shadow-sm">
        <CardContent className="p-6">
          {/* Search Bar */}
          {searchKey && (
            <div className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder={searchPlaceholder}
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
          )}

          {/* Data Table */}
          {isLoading ? (
            <MasterdataListSkeleton />
          ) : (
            <DataTable
              columns={columns}
              data={data}
              {...(searchKey && { searchKey, searchPlaceholder })}
              {...(onRowClick && { onRowClick })}
              emptyStateTitle={locale === "de" ? "Keine Daten" : "No data"}
              emptyStateDescription={
                locale === "de"
                  ? "Es wurden keine Einträge gefunden."
                  : "No entries found."
              }
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// ============================================================================
// Loading Skeleton
// ============================================================================

function MasterdataListSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Skeleton className="h-10 flex-1" />
        <Skeleton className="h-10 w-[120px]" />
      </div>
      <div className="space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    </div>
  );
}
