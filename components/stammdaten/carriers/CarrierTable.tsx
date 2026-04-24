// ============================================================================
// CarrierTable - Carrier list with filters and search
// ============================================================================

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BuildingRegular, CheckmarkCircle20Regular, Warning20Regular } from "@fluentui/react-icons";
import { useCarriers } from "@/lib/hooks/stammdaten/use-carriers";
import type { Carrier, CarrierStatus, ServiceType } from "@/types/stammdaten";

// ----------------------------------------------------------------------------
// Status Badge Component
// ----------------------------------------------------------------------------

function CarrierStatusBadge({ status }: { status: CarrierStatus }) {
  const t = useTranslations("stammdaten.carriers.statuses");

  const variantMap: Record<CarrierStatus, "default" | "secondary" | "destructive" | "outline"> = {
    ACTIVE: "default",
    PENDING_APPROVAL: "secondary",
    SUSPENDED: "destructive",
    INACTIVE: "outline",
  };

  return (
    <Badge variant={variantMap[status]}>
      {t(status)}
    </Badge>
  );
}

// ----------------------------------------------------------------------------
// Performance Badge Component
// ----------------------------------------------------------------------------

function PerformanceBadge({ percent }: { percent: number }) {
  const Icon = percent >= 95 ? CheckmarkCircle20Regular : Warning20Regular;
  const color = percent >= 95 ? "text-green-600" : percent >= 85 ? "text-yellow-600" : "text-red-600";

  return (
    <div className={`flex items-center gap-1 ${color}`}>
      <Icon />
      <span className="font-medium">{percent.toFixed(1)}%</span>
    </div>
  );
}

// ----------------------------------------------------------------------------
// CarrierTable Component
// ----------------------------------------------------------------------------

interface CarrierTableProps {
  locale?: string;
}

export function CarrierTable({ locale = "de" }: CarrierTableProps) {
  const router = useRouter();
  const t = useTranslations("stammdaten.carriers");
  const tTable = useTranslations("stammdaten.carriers.table");
  const tFilters = useTranslations("stammdaten.carriers.filters");
  const tStatuses = useTranslations("stammdaten.carriers.statuses");
  const tServiceTypes = useTranslations("stammdaten.carriers.serviceTypes");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<CarrierStatus | "all">("all");
  const [serviceFilter, setServiceFilter] = useState<ServiceType | "all">("all");

  const filters = {
    page: 0,
    pageSize: 10,
    ...(search && { search }),
    ...(statusFilter !== "all" && { status: statusFilter }),
    ...(serviceFilter !== "all" && { serviceType: serviceFilter }),
  };

  const { data, isLoading } = useCarriers(filters);

  const columns: ColumnDef<Carrier>[] = [
    {
      accessorKey: "carrierCode",
      header: tTable("carrierCode"),
    },
    {
      accessorKey: "companyName",
      header: tTable("companyName"),
    },
    {
      accessorKey: "serviceTypes",
      header: tTable("serviceTypes"),
      cell: ({ row }) => {
        const serviceTypes = row.original.serviceTypes || [];
        return serviceTypes.map(st => tServiceTypes(st)).join(", ") || "-";
      },
    },
    {
      accessorKey: "regions",
      header: tTable("regions"),
      cell: ({ row }) => {
        const regions = row.original.regions || [];
        return regions.slice(0, 2).join(", ") + (regions.length > 2 ? ` +${regions.length - 2}` : "");
      },
    },
    {
      accessorKey: "performance.onTimeDeliveryPercent",
      header: tTable("onTimePercent"),
      cell: ({ row }) => {
        const percent = row.original.performance?.onTimeDeliveryPercent;
        return percent !== undefined ? <PerformanceBadge percent={percent} /> : "-";
      },
    },
    {
      accessorKey: "status",
      header: tTable("status"),
      cell: ({ row }) => (
        <CarrierStatusBadge status={row.original.status} />
      ),
    },
  ];

  const handleRowClick = (carrier: Carrier) => {
    router.push(`/${locale}/dashboard/masterdata/carriers/${carrier.id}`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">{t("title")}</h2>
        <Button onClick={() => router.push(`/${locale}/dashboard/masterdata/carriers/new`)}>
          <BuildingRegular className="mr-2" />
          {t("actions.createNew")}
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <Input
          placeholder={tFilters("searchPlaceholder")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />

        <Select
          value={statusFilter}
          onValueChange={(value) => setStatusFilter(value as CarrierStatus | "all")}
        >
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder={tFilters("filterByStatus")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{tFilters("allStatuses")}</SelectItem>
            <SelectItem value="ACTIVE">{tStatuses("ACTIVE")}</SelectItem>
            <SelectItem value="PENDING_APPROVAL">{tStatuses("PENDING_APPROVAL")}</SelectItem>
            <SelectItem value="SUSPENDED">{tStatuses("SUSPENDED")}</SelectItem>
            <SelectItem value="INACTIVE">{tStatuses("INACTIVE")}</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={serviceFilter}
          onValueChange={(value) => setServiceFilter(value as ServiceType | "all")}
        >
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder={tFilters("filterByService")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{tFilters("allServices")}</SelectItem>
            <SelectItem value="FULL_TRUCK_LOAD">{tServiceTypes("FULL_TRUCK_LOAD")}</SelectItem>
            <SelectItem value="PART_LOAD">{tServiceTypes("PART_LOAD")}</SelectItem>
            <SelectItem value="EXPRESS">{tServiceTypes("EXPRESS")}</SelectItem>
            <SelectItem value="SPECIAL_TRANSPORT">{tServiceTypes("SPECIAL_TRANSPORT")}</SelectItem>
            <SelectItem value="REFRIGERATED">{tServiceTypes("REFRIGERATED")}</SelectItem>
            <SelectItem value="HAZMAT">{tServiceTypes("HAZMAT")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <DataTable
        columns={columns}
        data={data?.data || []}
        isLoading={isLoading}
        onRowClick={handleRowClick}
        emptyStateTitle={t("empty.title")}
        emptyStateDescription={t("empty.description")}
        pagination={true}
      />
    </div>
  );
}
