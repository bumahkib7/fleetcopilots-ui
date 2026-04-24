// ============================================================================
// LocationTable - Location list with filters and search
// ============================================================================

"use client";

import { useState } from "react";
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
import { Pin24Regular } from "@fluentui/react-icons";
import { useLocations } from "@/lib/hooks/stammdaten/use-locations";
import type { Location, LocationType } from "@/types/stammdaten";
import { useTranslations } from "next-intl";

// ----------------------------------------------------------------------------
// Type Badge Component
// ----------------------------------------------------------------------------

function LocationTypeBadge({ type, locale = "de" }: { type: LocationType; locale?: "de" | "en" }) {
  const t = useTranslations("stammdaten.locations.types");

  const variantMap: Record<LocationType, "default" | "secondary" | "outline"> = {
    WAREHOUSE: "default",
    DEPOT: "secondary",
    CUSTOMER: "outline",
    SUPPLIER: "outline",
  };

  return <Badge variant={variantMap[type]}>{t(type)}</Badge>;
}

// ----------------------------------------------------------------------------
// LocationTable Component
// ----------------------------------------------------------------------------

interface LocationTableProps {
  locale?: "de" | "en";
}

export function LocationTable({ locale = "de" }: LocationTableProps) {
  const router = useRouter();
  const t = useTranslations("stammdaten.locations");

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<LocationType | "ALL">("ALL");

  const filters: { search?: string; type?: LocationType; page: number; pageSize: number } = {
    page: 0,
    pageSize: 50,
  };

  if (search) {
    filters.search = search;
  }

  if (typeFilter !== "ALL") {
    filters.type = typeFilter;
  }

  const { data, isLoading, error } = useLocations(filters);

  const columns: ColumnDef<Location>[] = [
    {
      accessorKey: "code",
      header: t("code"),
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Pin24Regular className="text-muted-foreground" />
          <span className="font-medium">{row.original.code}</span>
        </div>
      ),
    },
    {
      accessorKey: "name",
      header: t("name"),
    },
    {
      accessorKey: "type",
      header: t("type"),
      cell: ({ row }) => <LocationTypeBadge type={row.original.type} locale={locale} />,
    },
    {
      accessorKey: "city",
      header: t("city"),
      cell: ({ row }) => row.original.address.city,
    },
    {
      accessorKey: "country",
      header: t("country"),
      cell: ({ row }) => row.original.address.country,
    },
    {
      accessorKey: "contact",
      header: t("contact"),
      cell: ({ row }) => {
        const contact = row.original.contactInfo;
        if (!contact) return <span className="text-muted-foreground">-</span>;
        return (
          <div className="text-sm">
            <div>{contact.name}</div>
            <div className="text-muted-foreground">{contact.phone}</div>
          </div>
        );
      },
    },
    {
      accessorKey: "activeStatus",
      header: t("status"),
      cell: ({ row }) => (
        <Badge variant={row.original.activeStatus ? "default" : "secondary"}>
          {row.original.activeStatus ? t("active") : t("inactive")}
        </Badge>
      ),
    },
    {
      id: "actions",
      header: t("actions"),
      cell: ({ row }) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push(`/${locale}/dashboard/masterdata/locations/${row.original.id}`)}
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
          <h2 className="text-2xl font-bold">{t("title")}</h2>
        </div>
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4">
          <p className="text-sm text-destructive">Error loading locations</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">{t("title")}</h2>
        <Button onClick={() => router.push(`/${locale}/dashboard/masterdata/locations/new`)}>
          {t("addLocation")}
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex-1">
          <Input
            placeholder={t("search")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
        </div>

        <Select value={typeFilter} onValueChange={(value) => setTypeFilter(value as LocationType | "ALL")}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder={t("filterByType")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">{t("allTypes")}</SelectItem>
            <SelectItem value="WAREHOUSE">{t("types.WAREHOUSE")}</SelectItem>
            <SelectItem value="DEPOT">{t("types.DEPOT")}</SelectItem>
            <SelectItem value="CUSTOMER">{t("types.CUSTOMER")}</SelectItem>
            <SelectItem value="SUPPLIER">{t("types.SUPPLIER")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <DataTable
        columns={columns}
        data={data?.data || []}
        isLoading={isLoading}
        emptyStateTitle={t("noLocations")}
        emptyStateDescription={t("noLocationsDescription")}
      />
    </div>
  );
}
