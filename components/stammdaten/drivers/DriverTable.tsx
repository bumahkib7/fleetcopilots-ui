// ============================================================================
// DriverTable - Driver list with filters and search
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
import { Person24Regular } from "@fluentui/react-icons";
import { useDrivers } from "@/hooks/use-drivers";
import type { Driver, DriverStatus } from "@/types/api";

// ----------------------------------------------------------------------------
// Status Badge Component
// ----------------------------------------------------------------------------

function DriverStatusBadge({ status, locale = "de" }: { status: DriverStatus; locale?: "de" | "en" }) {
  const tStatuses = useTranslations("stammdaten.drivers.statuses");

  const variantMap: Record<DriverStatus, "default" | "secondary" | "destructive"> = {
    AVAILABLE: "default",
    ON_DUTY: "secondary",
    OFF_DUTY: "secondary",
    ON_LEAVE: "destructive",
  };

  return (
    <Badge variant={variantMap[status]}>
      {tStatuses(status)}
    </Badge>
  );
}

// ----------------------------------------------------------------------------
// DriverTable Component
// ----------------------------------------------------------------------------

interface DriverTableProps {
  locale?: "de" | "en";
}

export function DriverTable({ locale = "de" }: DriverTableProps) {
  const router = useRouter();
  const t = useTranslations("stammdaten.drivers.table");
  const tStatuses = useTranslations("stammdaten.drivers.statuses");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<DriverStatus | "all">("all");

  const filters = {
    page: 0,
    pageSize: 10,
    ...(search && { search }),
    ...(statusFilter !== "all" && { status: statusFilter }),
  };

  const { data, isLoading } = useDrivers(filters);

  const columns: ColumnDef<Driver>[] = [
    {
      accessorKey: "employeeId",
      header: t("employeeId"),
    },
    {
      accessorKey: "name",
      header: t("name"),
      cell: ({ row }) => {
        const driver = row.original;
        return `${driver.firstName} ${driver.lastName}`;
      },
    },
    {
      accessorKey: "email",
      header: t("email"),
    },
    {
      accessorKey: "phone",
      header: t("phone"),
    },
    {
      accessorKey: "status",
      header: t("status"),
      cell: ({ row }) => (
        <DriverStatusBadge status={row.original.status} locale={locale} />
      ),
    },
    {
      accessorKey: "licenses",
      header: t("licenses"),
      cell: ({ row }) => {
        const licenses = row.original.licenses || [];
        return licenses.map((l) => l.type).join(", ") || "-";
      },
    },
    {
      accessorKey: "currentVehicle",
      header: t("currentVehicle"),
      cell: ({ row }) => row.original.currentVehicleId || "-",
    },
  ];

  const handleRowClick = (driver: Driver) => {
    router.push(`/${locale}/dashboard/masterdata/drivers/${driver.id}`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">{t("title")}</h2>
        <Button onClick={() => router.push(`/${locale}/dashboard/masterdata/drivers/new`)}>
          <Person24Regular className="mr-2" />
          {t("addDriver")}
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <Input
          placeholder={t("search")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />

        <Select
          value={statusFilter}
          onValueChange={(value) => setStatusFilter(value as DriverStatus | "all")}
        >
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder={t("filterByStatus")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("allStatuses")}</SelectItem>
            <SelectItem value="AVAILABLE">{tStatuses("AVAILABLE")}</SelectItem>
            <SelectItem value="ON_DUTY">{tStatuses("ON_DUTY")}</SelectItem>
            <SelectItem value="OFF_DUTY">{tStatuses("OFF_DUTY")}</SelectItem>
            <SelectItem value="ON_LEAVE">{tStatuses("ON_LEAVE")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <DataTable
        columns={columns}
        data={data?.data || []}
        isLoading={isLoading}
        onRowClick={handleRowClick}
        emptyStateTitle={t("noDrivers")}
        emptyStateDescription={t("noDriversDescription")}
        pagination={true}
      />
    </div>
  );
}
