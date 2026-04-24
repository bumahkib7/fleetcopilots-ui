// ============================================================================
// Product Table Component - Stammdaten
// ============================================================================

"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/shared/DataTable";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MoreHorizontal, Edit, Trash2, Eye, AlertTriangle, Snowflake } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { ProductResponse } from "@/types/stammdaten";
import { ProductTableSkeleton } from "./ProductTableSkeleton";

interface ProductTableProps {
  products: ProductResponse[];
  isLoading?: boolean;
  onEdit: (product: ProductResponse) => void;
  onDelete: (product: ProductResponse) => void;
  onView: (product: ProductResponse) => void;
}

export function ProductTable({
  products,
  isLoading = false,
  onEdit,
  onDelete,
  onView,
}: ProductTableProps) {
  const t = useTranslations("stammdaten.products");

  if (isLoading) {
    return <ProductTableSkeleton />;
  }

  const [searchQuery, setSearchQuery] = useState("");

  // Filter products
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        !searchQuery ||
        product.productCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.categoryName?.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesSearch;
    });
  }, [products, searchQuery]);

  const columns = useMemo<ColumnDef<ProductResponse>[]>(
    () => [
      {
        accessorKey: "productCode",
        header: t("table.sku"),
        cell: ({ row }) => (
          <div className="font-medium">{row.getValue("productCode")}</div>
        ),
      },
      {
        accessorKey: "productName",
        header: t("table.name"),
        cell: ({ row }) => <div>{row.getValue("productName")}</div>,
      },
      {
        accessorKey: "categoryName",
        header: t("table.category"),
        cell: ({ row }) => {
          const category = row.getValue("categoryName") as string | null;
          return category ? (
            <Badge variant="outline" className="font-normal">
              {category}
            </Badge>
          ) : (
            <span className="text-muted-foreground text-sm">-</span>
          );
        },
      },
      {
        accessorKey: "status",
        header: t("table.status"),
        cell: ({ row }) => {
          const status = row.getValue("status") as string;
          const variant =
            status === "ACTIVE"
              ? "default"
              : status === "INACTIVE"
              ? "secondary"
              : "destructive";
          return <Badge variant={variant}>{t(`status.${status}`)}</Badge>;
        },
      },
      {
        accessorKey: "isHazmat",
        header: t("table.hazmat"),
        cell: ({ row }) => {
          const isHazmat = row.getValue("isHazmat") as boolean;
          return isHazmat ? (
            <div className="flex items-center gap-1 text-orange-600">
              <AlertTriangle className="h-4 w-4" />
              <span className="text-xs font-medium">{t("labels.hazmat")}</span>
            </div>
          ) : (
            <span className="text-muted-foreground text-xs">-</span>
          );
        },
      },
      {
        accessorKey: "requiresRefrigeration",
        header: t("table.tempControl"),
        cell: ({ row }) => {
          const requiresRefrigeration = row.getValue("requiresRefrigeration") as boolean;
          const temperatureMin = row.original.temperatureMin;
          const temperatureMax = row.original.temperatureMax;
          return requiresRefrigeration ? (
            <div className="flex items-center gap-1 text-blue-600">
              <Snowflake className="h-4 w-4" />
              {temperatureMin !== null && temperatureMax !== null && (
                <span className="text-xs font-medium">
                  {temperatureMin}°C - {temperatureMax}°C
                </span>
              )}
            </div>
          ) : (
            <span className="text-muted-foreground text-xs">-</span>
          );
        },
      },
      {
        accessorKey: "weightKg",
        header: t("table.weight"),
        cell: ({ row }) => {
          const weight = row.getValue("weightKg") as number | null;
          return weight ? (
            <span className="text-sm">{weight.toFixed(2)} kg</span>
          ) : (
            <span className="text-muted-foreground text-xs">-</span>
          );
        },
      },
      {
        accessorKey: "volumeM3",
        header: t("table.volume"),
        cell: ({ row }) => {
          const volume = row.getValue("volumeM3") as number | null;
          return volume ? (
            <span className="text-sm">{volume.toFixed(3)} m³</span>
          ) : (
            <span className="text-muted-foreground text-xs">-</span>
          );
        },
      },
      {
        id: "actions",
        cell: ({ row }) => {
          const product = row.original;
          return (
            <DropdownMenu>
              <DropdownMenuTrigger>
                <Button variant="ghost" className="h-8 w-8 p-0">
                  <span className="sr-only">{t("actions.openMenu")}</span>
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onView(product)}>
                  <Eye className="mr-2 h-4 w-4" />
                  {t("actions.view")}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onEdit(product)}>
                  <Edit className="mr-2 h-4 w-4" />
                  {t("actions.edit")}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onDelete(product)}
                  className="text-destructive"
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
      {/* Search Filter */}
      <div className="flex items-center gap-4">
        <Input
          placeholder={t("search.placeholder")}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="max-w-md"
        />
      </div>

      {/* Data Table */}
      <DataTable columns={columns} data={filteredProducts} />
    </div>
  );
}
