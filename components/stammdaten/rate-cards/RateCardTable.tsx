// ============================================================================
// RateCardTable - Rate card list with filters and search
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
import { Add24Regular, Eye24Regular, Edit24Regular, Delete24Regular } from "@fluentui/react-icons";
import { useRateCards, useDeleteRateCard } from "@/lib/hooks/stammdaten/use-rate-cards";
import type { RateCardResponse, RateCardStatus } from "@/types/stammdaten";
import { format } from "date-fns";
import { de, enUS } from "date-fns/locale";

// ----------------------------------------------------------------------------
// Component Props
// ----------------------------------------------------------------------------

interface RateCardTableProps {
  locale: "de" | "en";
}

// ----------------------------------------------------------------------------
// Component
// ----------------------------------------------------------------------------

export function RateCardTable({ locale }: RateCardTableProps) {
  const t = useTranslations("stammdaten.rateCards.table");
  const router = useRouter();
  const dateLocale = locale === "de" ? de : enUS;

  const [page] = useState(0);
  const [pageSize] = useState(20);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<RateCardStatus | "ALL">("ALL");

  const filters = {
    page,
    pageSize,
    ...(search && { search }),
    ...(statusFilter !== "ALL" && { status: statusFilter }),
  } as const;

  const { data, isLoading, error } = useRateCards(filters);
  const deleteRateCard = useDeleteRateCard();

  // --------------------------------------------------------------------------
  // Table Columns
  // --------------------------------------------------------------------------

  const columns: ColumnDef<RateCardResponse>[] = [
    {
      accessorKey: "rateCardCode",
      header: t("code"),
      cell: ({ row }) => (
        <span className="font-medium text-gray-900">{row.original.rateCardCode}</span>
      ),
    },
    {
      accessorKey: "rateCardName",
      header: t("name"),
      cell: ({ row }) => (
        <div>
          <div className="font-medium text-gray-900">{row.original.rateCardName}</div>
          {row.original.description && (
            <div className="text-sm text-gray-500 truncate max-w-xs">
              {row.original.description}
            </div>
          )}
        </div>
      ),
    },
    {
      accessorKey: "customerName",
      header: t("customer"),
      cell: ({ row }) => (
        <span className="text-gray-700">
          {row.original.customerName || <span className="italic">{t("generalRate")}</span>}
        </span>
      ),
    },
    {
      accessorKey: "effectiveDates",
      header: t("effectiveDates"),
      cell: ({ row }) => {
        const from = format(new Date(row.original.effectiveFrom), "dd.MM.yyyy", {
          locale: dateLocale,
        });
        const to = row.original.effectiveTo
          ? format(new Date(row.original.effectiveTo), "dd.MM.yyyy", { locale: dateLocale })
          : "∞";
        return <span className="text-sm text-gray-700">{`${from} - ${to}`}</span>;
      },
    },
    {
      accessorKey: "priority",
      header: t("priority"),
      cell: ({ row }) => (
        <Badge variant="outline" className="font-mono">
          {row.original.priority}
        </Badge>
      ),
    },
    {
      accessorKey: "linesCount",
      header: t("lines"),
      cell: ({ row }) => (
        <Badge variant="secondary" className="font-medium">
          {row.original.linesCount}
        </Badge>
      ),
    },
    {
      accessorKey: "status",
      header: t("status"),
      cell: ({ row }) => {
        const status = row.original.status as RateCardStatus;
        const statusStyles = {
          DRAFT: "bg-gray-100 text-gray-800",
          ACTIVE: "bg-green-100 text-green-800",
          EXPIRED: "bg-red-100 text-red-800",
          SUSPENDED: "bg-yellow-100 text-yellow-800",
        };

        return (
          <Badge className={statusStyles[status] || "bg-gray-100 text-gray-800"}>
            {t(status) || status}
          </Badge>
        );
      },
    },
    {
      id: "actions",
      header: t("actions"),
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push(`/${locale}/dashboard/masterdata/rate-cards/${row.original.id}`)}
          >
            <Eye24Regular className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              router.push(`/${locale}/dashboard/masterdata/rate-cards/${row.original.id}/edit`)
            }
          >
            <Edit24Regular className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (confirm(t("confirmDelete"))) {
                deleteRateCard.mutate(row.original.id);
              }
            }}
          >
            <Delete24Regular className="w-4 h-4 text-red-600" />
          </Button>
        </div>
      ),
    },
  ];

  // --------------------------------------------------------------------------
  // Error Handling
  // --------------------------------------------------------------------------

  if (error) {
    return (
      <div className="p-4 text-center text-red-600">
        Error loading rate cards: {error.message}
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // Render
  // --------------------------------------------------------------------------

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{t("title")}</h1>
        <Button onClick={() => router.push(`/${locale}/dashboard/masterdata/rate-cards/new`)}>
          <Add24Regular className="mr-2 h-4 w-4" />
          {t("addRateCard")}
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <Input
          placeholder={t("search")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
        <Select
          value={statusFilter}
          onValueChange={(value) => setStatusFilter(value as RateCardStatus | "ALL")}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder={t("filterByStatus")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">{t("allStatuses")}</SelectItem>
            <SelectItem value="DRAFT">{t("DRAFT")}</SelectItem>
            <SelectItem value="ACTIVE">{t("ACTIVE")}</SelectItem>
            <SelectItem value="EXPIRED">{t("EXPIRED")}</SelectItem>
            <SelectItem value="SUSPENDED">{t("SUSPENDED")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={data?.data || []}
        isLoading={isLoading}
        emptyStateTitle={t("noRateCards")}
        emptyStateDescription={t("noRateCardsDescription")}
      />
    </div>
  );
}
