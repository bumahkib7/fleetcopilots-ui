// ============================================================================
// Trailer Table Component - Stammdaten
// ============================================================================

"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/shared/DataTable";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { MoreHorizontal, Edit, Trash2, Eye } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { TrailerResponse, TrailerType, TrailerStatus } from "@/types/stammdaten";
import { TrailerTableSkeleton } from "./TrailerTableSkeleton";

interface TrailerTableProps {
  trailers: TrailerResponse[];
  isLoading?: boolean;
  onEdit: (trailer: TrailerResponse) => void;
  onDelete: (trailer: TrailerResponse) => void;
  onView: (trailer: TrailerResponse) => void;
}

export function TrailerTable({
  trailers,
  isLoading = false,
  onEdit,
  onDelete,
  onView,
}: TrailerTableProps) {
  const t = useTranslations("stammdaten.trailers");

  // Show skeleton while loading
  if (isLoading) {
    return <TrailerTableSkeleton />;
  }

  const [typeFilter, setTypeFilter] = useState<TrailerType | "ALL">("ALL");
  const [statusFilter, setStatusFilter] = useState<TrailerStatus | "ALL">("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Filter trailers
  const filteredTrailers = useMemo(() => {
    return trailers.filter((trailer) => {
      const matchesType = typeFilter === "ALL" || trailer.trailerType === typeFilter;
      const matchesStatus = statusFilter === "ALL" || trailer.status === statusFilter;
      const matchesSearch =
        !searchQuery ||
        trailer.licensePlate.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (trailer.manufacturer && trailer.manufacturer.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (trailer.model && trailer.model.toLowerCase().includes(searchQuery.toLowerCase()));

      return matchesType && matchesStatus && matchesSearch;
    });
  }, [trailers, typeFilter, statusFilter, searchQuery]);

  const columns = useMemo<ColumnDef<TrailerResponse>[]>(
    () => [
      {
        accessorKey: "licensePlate",
        header: t("table.licensePlate"),
        cell: ({ row }) => (
          <div className="font-medium">{row.getValue("licensePlate")}</div>
        ),
      },
      {
        accessorKey: "trailerType",
        header: t("table.type"),
        cell: ({ row }) => {
          const type = row.getValue("trailerType") as TrailerType;
          return (
            <Badge variant="outline" className="font-normal">
              {t(`types.${type}`)}
            </Badge>
          );
        },
      },
      {
        accessorKey: "manufacturer",
        header: t("table.manufacturer"),
        cell: ({ row }) => (
          <div>
            {row.original.manufacturer || "—"} {row.original.model || ""}
          </div>
        ),
      },
      {
        accessorKey: "maxWeightKg",
        header: t("table.capacity"),
        cell: ({ row }) => {
          const weight = row.getValue("maxWeightKg") as number;
          return <div>{weight.toLocaleString()} kg</div>;
        },
      },
      {
        accessorKey: "status",
        header: t("table.status"),
        cell: ({ row }) => {
          const status = row.getValue("status") as TrailerStatus;
          const variants: Record<TrailerStatus, "default" | "secondary" | "destructive"> = {
            AVAILABLE: "default",
            IN_USE: "secondary",
            MAINTENANCE: "destructive",
            OUT_OF_SERVICE: "outline" as "default",
          };
          return (
            <Badge variant={variants[status]} className="font-normal">
              {t(`statuses.${status}`)}
            </Badge>
          );
        },
      },
      {
        accessorKey: "isCoupled",
        header: t("table.coupled"),
        cell: ({ row }) => {
          const isCoupled = row.getValue("isCoupled") as boolean;
          return (
            <Badge variant={isCoupled ? "secondary" : "outline"} className="font-normal">
              {isCoupled ? t("coupled.yes") : t("coupled.no")}
            </Badge>
          );
        },
      },
      {
        id: "actions",
        header: t("table.actions"),
        cell: ({ row }) => {
          const trailer = row.original;

          return (
            <DropdownMenu>
              <DropdownMenuTrigger className="inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-muted focus:outline-none focus:ring-2 focus:ring-ring">
                <MoreHorizontal className="h-4 w-4" />
                <span className="sr-only">{t("actions.openMenu")}</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onView(trailer)}>
                  <Eye className="mr-2 h-4 w-4" />
                  {t("actions.view")}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onEdit(trailer)}>
                  <Edit className="mr-2 h-4 w-4" />
                  {t("actions.edit")}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onDelete(trailer)}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  {t("actions.delete")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          );
        },
      },
    ],
    [t, onView, onEdit, onDelete]
  );

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Input
          placeholder={t("filters.searchPlaceholder")}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="max-w-sm"
        />

        <Select value={typeFilter} onValueChange={(value) => setTypeFilter(value as TrailerType | "ALL")}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder={t("filters.type")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">{t("filters.allTypes")}</SelectItem>
            <SelectItem value="SEMI_TRAILER">{t("types.SEMI_TRAILER")}</SelectItem>
            <SelectItem value="CURTAINSIDER">{t("types.CURTAINSIDER")}</SelectItem>
            <SelectItem value="BOX_TRAILER">{t("types.BOX_TRAILER")}</SelectItem>
            <SelectItem value="REFRIGERATED">{t("types.REFRIGERATED")}</SelectItem>
            <SelectItem value="FLATBED">{t("types.FLATBED")}</SelectItem>
            <SelectItem value="TANKER">{t("types.TANKER")}</SelectItem>
          </SelectContent>
        </Select>

        <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as TrailerStatus | "ALL")}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder={t("filters.status")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">{t("filters.allStatuses")}</SelectItem>
            <SelectItem value="AVAILABLE">{t("statuses.AVAILABLE")}</SelectItem>
            <SelectItem value="IN_USE">{t("statuses.IN_USE")}</SelectItem>
            <SelectItem value="MAINTENANCE">{t("statuses.MAINTENANCE")}</SelectItem>
            <SelectItem value="OUT_OF_SERVICE">{t("statuses.OUT_OF_SERVICE")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={filteredTrailers}
        isLoading={isLoading}
        emptyStateTitle={t("empty.title")}
        emptyStateDescription={t("empty.description")}
        onRowClick={onView}
        pagination={true}
      />
    </div>
  );
}
