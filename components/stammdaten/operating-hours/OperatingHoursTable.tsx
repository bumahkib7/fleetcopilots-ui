// ============================================================================
// OperatingHoursTable - Operating hours list with filters
// ============================================================================

"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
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
import { Clock24Regular, Building24Regular } from "@fluentui/react-icons";
import { useAllOperatingHours } from "@/lib/hooks/stammdaten/use-operating-hours";
import type { OperatingHoursResponse, EntityType, DayOfWeek } from "@/types/stammdaten";



// ----------------------------------------------------------------------------
// Entity Type Badge Component
// ----------------------------------------------------------------------------

function EntityTypeBadge({ type, locale = "de" }: { type: EntityType; locale?: "de" | "en" }) {
    const tTable = useTranslations("stammdaten.operatingHours.table");
  const tDays = useTranslations("stammdaten.operatingHours.days");
  const tServiceTypes = useTranslations("stammdaten.operatingHours.serviceTypes");
  const tEntityTypes = useTranslations("stammdaten.operatingHours.entityTypes");

  const variantMap: Record<EntityType, "default" | "secondary" | "outline" | "destructive"> = {
    LOCATION: "default",
    CUSTOMER: "secondary",
    DEPOT: "outline",
    WAREHOUSE: "outline",
  };

  return <Badge variant={variantMap[type]}>{tServiceTypes(type)}</Badge>;
}

// ----------------------------------------------------------------------------
// OperatingHoursTable Component
// ----------------------------------------------------------------------------

interface OperatingHoursTableProps {
  locale?: "de" | "en";
}

export function OperatingHoursTable({ locale = "de" }: OperatingHoursTableProps) {
  const router = useRouter();
    const tTable = useTranslations("stammdaten.operatingHours.table");
  const tDays = useTranslations("stammdaten.operatingHours.days");
  const tServiceTypes = useTranslations("stammdaten.operatingHours.serviceTypes");
  const tEntityTypes = useTranslations("stammdaten.operatingHours.entityTypes");

  const [search, setSearch] = useState("");
  const [entityFilter, setEntityFilter] = useState<EntityType | "ALL">("ALL");

  const { data, isLoading, error } = useAllOperatingHours();

  // Group by entity
  const groupedData = data?.reduce((acc, item) => {
    const key = `${item.entityType}-${item.entityId}`;
    if (!acc[key]) {
      acc[key] = [];
    }
    acc[key].push(item);
    return acc;
  }, {} as Record<string, OperatingHoursResponse[]>);

  // Flatten for table display (one row per day)
  let tableData = data || [];

  // Apply filters
  if (search) {
    tableData = tableData.filter(
      (item) =>
        item.entityId.toLowerCase().includes(search.toLowerCase()) ||
        tDays(item.dayOfWeek).toLowerCase().includes(search.toLowerCase())
    );
  }

  if (entityFilter !== "ALL") {
    tableData = tableData.filter((item) => item.entityType === entityFilter);
  }

  const columns: ColumnDef<OperatingHoursResponse>[] = [
    {
      accessorKey: "entityType",
      header: tTable("entity"),
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Building24Regular className="text-muted-foreground" />
          <div>
            <div className="font-medium">{row.original.entityId.substring(0, 8)}...</div>
            <EntityTypeBadge type={row.original.entityType} locale={locale} />
          </div>
        </div>
      ),
    },
    {
      accessorKey: "dayOfWeek",
      header: tTable("day"),
      cell: ({ row }) => (
        <Badge variant="outline">{tDays(row.original.dayOfWeek as DayOfWeek)}</Badge>
      ),
    },
    {
      accessorKey: "openTime",
      header: tTable("openTime"),
      cell: ({ row }) => {
        if (row.original.isClosed) {
          return <Badge variant="destructive">{tTable("closed")}</Badge>;
        }
        return (
          <div className="flex items-center gap-2">
            <Clock24Regular className="text-green-600 h-4 w-4" />
            <span className="font-mono">{row.original.openTime || "-"}</span>
          </div>
        );
      },
    },
    {
      accessorKey: "closeTime",
      header: tTable("closeTime"),
      cell: ({ row }) => {
        if (row.original.isClosed) return <span className="text-muted-foreground">-</span>;
        return (
          <div className="flex items-center gap-2">
            <Clock24Regular className="text-red-600 h-4 w-4" />
            <span className="font-mono">{row.original.closeTime || "-"}</span>
          </div>
        );
      },
    },
    {
      accessorKey: "maxTrucksPerHour",
      header: tTable("capacity"),
      cell: ({ row }) => {
        if (row.original.isClosed || !row.original.maxTrucksPerHour) {
          return <span className="text-muted-foreground">-</span>;
        }
        return (
          <Badge variant="secondary">
            {row.original.maxTrucksPerHour} {tTable("trucksPerHour")}
          </Badge>
        );
      },
    },
    {
      accessorKey: "serviceTypes",
      header: tTable("serviceTypes"),
      cell: ({ row }) => {
        if (!row.original.serviceTypes || row.original.serviceTypes.length === 0) {
          return <span className="text-muted-foreground">-</span>;
        }
        return (
          <div className="flex flex-wrap gap-1">
            {row.original.serviceTypes.map((type) => (
              <Badge key={type} variant="outline" className="text-xs">
                {tServiceTypes(type)}
              </Badge>
            ))}
          </div>
        );
      },
    },
    {
      accessorKey: "status",
      header: tTable("status"),
      cell: ({ row }) => (
        <Badge variant={row.original.isClosed ? "destructive" : "default"}>
          {row.original.isClosed ? tTable("closed") : tTable("open")}
        </Badge>
      ),
    },
    {
      id: "actions",
      header: tTable("actions"),
      cell: ({ row }) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() =>
            router.push(`/${locale}/dashboard/masterdata/operating-hours/${row.original.id}`)
          }
        >
          Details
        </Button>
      ),
    },
  ];

  if (error) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">{tTable("title")}</h2>
        </div>
        <div className="text-destructive">Error loading operating hours</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">{tTable("title")}</h2>
        <Button onClick={() => router.push(`/${locale}/dashboard/masterdata/operating-hours/new`)}>
          {tTable("addOperatingHours")}
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <Input
          placeholder={tTable("search")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
        <Select
          value={entityFilter}
          onValueChange={(value) => setEntityFilter(value as EntityType | "ALL")}
        >
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder={tTable("filterByEntity")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">{tTable("allEntities")}</SelectItem>
            <SelectItem value="LOCATION">{tEntityTypes("LOCATION")}</SelectItem>
            <SelectItem value="CUSTOMER">{tEntityTypes("CUSTOMER")}</SelectItem>
            <SelectItem value="DEPOT">{tEntityTypes("DEPOT")}</SelectItem>
            <SelectItem value="WAREHOUSE">{tEntityTypes("WAREHOUSE")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <DataTable
        columns={columns}
        data={tableData}
        isLoading={isLoading}
        emptyMessage={tTable("noOperatingHoursDescription")}
        onRowClick={(row) =>
          router.push(`/${locale}/dashboard/masterdata/operating-hours/${row.id}`)
        }
      />
    </div>
  );
}
