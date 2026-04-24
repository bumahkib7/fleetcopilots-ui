// ============================================================================
// Maintenance Table Component - Equipment Maintenance
// ============================================================================

"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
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
import { MoreHorizontal, Edit, Trash2, Eye, AlertTriangle } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type {
  EquipmentMaintenanceResponse,
  MaintenanceType,
  MaintenanceStatus,
} from "@/types/stammdaten";
import { MaintenanceTableSkeleton } from "./MaintenanceTableSkeleton";
import { format } from "date-fns";
import { de } from "date-fns/locale";

interface MaintenanceTableProps {
  maintenanceRecords: EquipmentMaintenanceResponse[];
  isLoading?: boolean;
  onEdit: (record: EquipmentMaintenanceResponse) => void;
  onDelete: (record: EquipmentMaintenanceResponse) => void;
  onView: (record: EquipmentMaintenanceResponse) => void;
}

export function MaintenanceTable({
  maintenanceRecords,
  isLoading = false,
  onEdit,
  onDelete,
  onView,
}: MaintenanceTableProps) {
  const t = useTranslations("stammdaten.maintenance");
  const locale = useLocale();

  // Show skeleton while loading
  if (isLoading) {
    return <MaintenanceTableSkeleton />;
  }

  const [typeFilter, setTypeFilter] = useState<MaintenanceType | "ALL">("ALL");
  const [statusFilter, setStatusFilter] = useState<MaintenanceStatus | "ALL">("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Filter maintenance records
  const filteredRecords = useMemo(() => {
    return maintenanceRecords.filter((record) => {
      const matchesType = typeFilter === "ALL" || record.maintenanceType === typeFilter;
      const matchesStatus = statusFilter === "ALL" || record.status === statusFilter;
      const matchesSearch =
        !searchQuery ||
        record.equipmentIdentifier.toLowerCase().includes(searchQuery.toLowerCase()) ||
        record.maintenanceTypeDisplayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (record.vehicleLicensePlate &&
          record.vehicleLicensePlate.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (record.trailerLicensePlate &&
          record.trailerLicensePlate.toLowerCase().includes(searchQuery.toLowerCase()));

      return matchesType && matchesStatus && matchesSearch;
    });
  }, [maintenanceRecords, typeFilter, statusFilter, searchQuery]);

  const formatCurrency = (amount: number | null | undefined) => {
    if (amount == null) return "—";
    return new Intl.NumberFormat(locale === "de" ? "de-DE" : "en-US", {
      style: "currency",
      currency: "EUR",
    }).format(amount);
  };

  const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return "—";
    const options = locale === "de" ? { locale: de } : {};
    return format(new Date(dateString), "dd.MM.yyyy", options);
  };

  const columns = useMemo<ColumnDef<EquipmentMaintenanceResponse>[]>(
    () => [
      {
        accessorKey: "equipmentIdentifier",
        header: t("table.equipment"),
        cell: ({ row }) => (
          <div>
            <div className="font-medium">{row.original.equipmentIdentifier}</div>
            <div className="text-xs text-muted-foreground">
              {row.original.equipmentType === "VEHICLE" ? t("equipmentTypes.vehicle") : t("equipmentTypes.trailer")}
            </div>
          </div>
        ),
      },
      {
        accessorKey: "maintenanceType",
        header: t("table.type"),
        cell: ({ row }) => {
          const type = row.getValue("maintenanceType") as MaintenanceType;
          return (
            <Badge variant="outline" className="font-normal">
              {t(`types.${type}`)}
            </Badge>
          );
        },
      },
      {
        accessorKey: "scheduledDate",
        header: t("table.scheduledDate"),
        cell: ({ row }) => {
          const date = row.getValue("scheduledDate") as string;
          const isOverdue = row.original.isOverdue;
          return (
            <div className="flex items-center gap-2">
              {formatDate(date)}
              {isOverdue && (
                <AlertTriangle className="h-4 w-4 text-destructive" />
              )}
            </div>
          );
        },
      },
      {
        accessorKey: "completedDate",
        header: t("table.completedDate"),
        cell: ({ row }) => {
          const date = row.getValue("completedDate") as string | null;
          return <div className="text-muted-foreground">{formatDate(date)}</div>;
        },
      },
      {
        accessorKey: "status",
        header: t("table.status"),
        cell: ({ row }) => {
          const status = row.getValue("status") as MaintenanceStatus;
          const variants: Record<MaintenanceStatus, "default" | "secondary" | "destructive" | "outline"> = {
            SCHEDULED: "default",
            IN_PROGRESS: "secondary",
            COMPLETED: "outline",
            CANCELLED: "outline",
            OVERDUE: "destructive",
            PENDING_APPROVAL: "secondary",
          };
          return (
            <Badge variant={variants[status]} className="font-normal">
              {t(`statuses.${status}`)}
            </Badge>
          );
        },
      },
      {
        accessorKey: "cost",
        header: t("table.cost"),
        cell: ({ row }) => {
          const cost = row.getValue("cost") as number | null;
          return <div className="font-medium">{formatCurrency(cost)}</div>;
        },
      },
      {
        id: "actions",
        header: t("table.actions"),
        cell: ({ row }) => {
          const record = row.original;

          return (
            <DropdownMenu>
              <DropdownMenuTrigger className="inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-muted focus:outline-none focus:ring-2 focus:ring-ring">
                <MoreHorizontal className="h-4 w-4" />
                <span className="sr-only">{t("actions.openMenu")}</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onView(record)}>
                  <Eye className="mr-2 h-4 w-4" />
                  {t("actions.view")}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onEdit(record)}>
                  <Edit className="mr-2 h-4 w-4" />
                  {t("actions.edit")}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onDelete(record)}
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
    [t, onView, onEdit, onDelete, locale]
  );

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Input
          placeholder={t("filters.searchPlaceholder")}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full sm:w-64"
        />
        <Select value={typeFilter} onValueChange={(val) => setTypeFilter(val as MaintenanceType | "ALL")}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder={t("filters.allTypes")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">{t("filters.allTypes")}</SelectItem>
            <SelectItem value="ROUTINE_SERVICE">{t("types.ROUTINE_SERVICE")}</SelectItem>
            <SelectItem value="OIL_CHANGE">{t("types.OIL_CHANGE")}</SelectItem>
            <SelectItem value="TIRE_REPLACEMENT">{t("types.TIRE_REPLACEMENT")}</SelectItem>
            <SelectItem value="BRAKE_SERVICE">{t("types.BRAKE_SERVICE")}</SelectItem>
            <SelectItem value="INSPECTION">{t("types.INSPECTION")}</SelectItem>
            <SelectItem value="OTHER">{t("types.OTHER")}</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={statusFilter}
          onValueChange={(val) => setStatusFilter(val as MaintenanceStatus | "ALL")}
        >
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder={t("filters.allStatuses")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">{t("filters.allStatuses")}</SelectItem>
            <SelectItem value="SCHEDULED">{t("statuses.SCHEDULED")}</SelectItem>
            <SelectItem value="IN_PROGRESS">{t("statuses.IN_PROGRESS")}</SelectItem>
            <SelectItem value="COMPLETED">{t("statuses.COMPLETED")}</SelectItem>
            <SelectItem value="OVERDUE">{t("statuses.OVERDUE")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <DataTable columns={columns} data={filteredRecords} />
    </div>
  );
}
