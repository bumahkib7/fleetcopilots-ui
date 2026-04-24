// ============================================================================
// Vehicle Table Component - Stammdaten
// ============================================================================

"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/shared/DataTable";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import type { Vehicle, VehicleType, VehicleStatus } from "@/types/stammdaten";
import { VehicleTableSkeleton } from "./VehicleTableSkeleton";

interface VehicleTableProps {
  vehicles: Vehicle[];
  isLoading?: boolean;
  onEdit: (vehicle: Vehicle) => void;
  onDelete: (vehicle: Vehicle) => void;
  onView: (vehicle: Vehicle) => void;
}

export function VehicleTable({
  vehicles,
  isLoading = false,
  onEdit,
  onDelete,
  onView,
}: VehicleTableProps) {
  const t = useTranslations("stammdaten.vehicles");
  const router = useRouter();
  const locale = useLocale();

  // Show skeleton while loading
  if (isLoading) {
    return <VehicleTableSkeleton />;
  }

  const [typeFilter, setTypeFilter] = useState<VehicleType | "ALL">("ALL");
  const [statusFilter, setStatusFilter] = useState<VehicleStatus | "ALL">("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Filter vehicles
  const filteredVehicles = useMemo(() => {
    return vehicles.filter((vehicle) => {
      const matchesType = typeFilter === "ALL" || vehicle.vehicleType === typeFilter;
      const matchesStatus = statusFilter === "ALL" || vehicle.status === statusFilter;
      const matchesSearch =
        !searchQuery ||
        vehicle.licensePlate.toLowerCase().includes(searchQuery.toLowerCase()) ||
        vehicle.make.toLowerCase().includes(searchQuery.toLowerCase()) ||
        vehicle.model.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesType && matchesStatus && matchesSearch;
    });
  }, [vehicles, typeFilter, statusFilter, searchQuery]);

  const columns = useMemo<ColumnDef<Vehicle>[]>(
    () => [
      {
        accessorKey: "licensePlate",
        header: t("table.registration"),
        cell: ({ row }) => (
          <div className="font-medium">{row.getValue("licensePlate")}</div>
        ),
      },
      {
        accessorKey: "vehicleType",
        header: t("table.type"),
        cell: ({ row }) => {
          const type = row.getValue("vehicleType") as VehicleType;
          return (
            <Badge variant="outline" className="font-normal">
              {t(`types.${type}`)}
            </Badge>
          );
        },
      },
      {
        accessorKey: "make",
        header: t("table.makeModel"),
        cell: ({ row }) => (
          <div>
            {row.original.make} {row.original.model}
          </div>
        ),
      },
      {
        accessorKey: "status",
        header: t("table.status"),
        cell: ({ row }) => {
          const status = row.getValue("status") as VehicleStatus;
          const variants: Record<VehicleStatus, "default" | "secondary" | "destructive"> = {
            AVAILABLE: "default",
            IN_USE: "secondary",
            MAINTENANCE: "destructive",
            RETIRED: "outline" as "default",
          };
          return (
            <Badge variant={variants[status]} className="font-normal">
              {t(`statuses.${status}`)}
            </Badge>
          );
        },
      },
      {
        accessorKey: "assignedDriverName",
        header: t("table.driver"),
        cell: ({ row }) => {
          const driverName = row.getValue("assignedDriverName") as string | undefined;
          return <div className="text-muted-foreground">{driverName || "—"}</div>;
        },
      },
      {
        accessorKey: "currentLocation",
        header: t("table.location"),
        cell: ({ row }) => {
          const location = row.getValue("currentLocation") as string | undefined;
          return <div className="text-muted-foreground">{location || "—"}</div>;
        },
      },
      {
        id: "actions",
        header: t("table.actions"),
        cell: ({ row }) => {
          const vehicle = row.original;

          return (
            <DropdownMenu>
              <DropdownMenuTrigger className="inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-muted focus:outline-none focus:ring-2 focus:ring-ring">
                <MoreHorizontal className="h-4 w-4" />
                <span className="sr-only">{t("actions.openMenu")}</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onView(vehicle)}>
                  <Eye className="mr-2 h-4 w-4" />
                  {t("actions.view")}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onEdit(vehicle)}>
                  <Edit className="mr-2 h-4 w-4" />
                  {t("actions.edit")}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onDelete(vehicle)}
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

        <Select value={typeFilter} onValueChange={(value) => setTypeFilter(value as VehicleType | "ALL")}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder={t("filters.type")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">{t("filters.allTypes")}</SelectItem>
            <SelectItem value="TRUCK">{t("types.TRUCK")}</SelectItem>
            <SelectItem value="TRAILER">{t("types.TRAILER")}</SelectItem>
            <SelectItem value="TRACTOR">{t("types.TRACTOR")}</SelectItem>
          </SelectContent>
        </Select>

        <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as VehicleStatus | "ALL")}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder={t("filters.status")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">{t("filters.allStatuses")}</SelectItem>
            <SelectItem value="AVAILABLE">{t("statuses.AVAILABLE")}</SelectItem>
            <SelectItem value="IN_USE">{t("statuses.IN_USE")}</SelectItem>
            <SelectItem value="MAINTENANCE">{t("statuses.MAINTENANCE")}</SelectItem>
            <SelectItem value="RETIRED">{t("statuses.RETIRED")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={filteredVehicles}
        isLoading={isLoading}
        emptyStateTitle={t("empty.title")}
        emptyStateDescription={t("empty.description")}
        onRowClick={onView}
        pagination={true}
      />
    </div>
  );
}
