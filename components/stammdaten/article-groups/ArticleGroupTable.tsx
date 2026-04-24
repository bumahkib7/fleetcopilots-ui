// ============================================================================
// ArticleGroupTable - Article group list with filters and search
// ============================================================================

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { GridIcon } from "@/components/icons/fluent-color-icons";
import { Plus, Search } from "lucide-react";
import type { ArticleGroup, ArticleGroupStatus } from "@/types/stammdaten";

// ----------------------------------------------------------------------------
// Mock Data Hook (replace with real API hook later)
// ----------------------------------------------------------------------------

function useArticleGroups() {
  // TODO: Replace with real API call
  const mockData: ArticleGroup[] = [
    {
      id: "1",
      groupCode: "AG-001",
      groupName: "Electronics",
      groupNameDE: "Elektronik",
      description: "Electronic devices and components",
      parentGroupId: null,
      parentGroupName: null,
      level: 0,
      sortOrder: 1,
      status: "ACTIVE",
      companyId: "comp-1",
      createdAt: "2024-01-01T00:00:00Z",
      updatedAt: "2024-01-01T00:00:00Z",
      hasChildren: true,
      articleCount: 45,
    },
    {
      id: "2",
      groupCode: "AG-002",
      groupName: "Furniture",
      groupNameDE: "Möbel",
      description: "Office and home furniture",
      parentGroupId: null,
      parentGroupName: null,
      level: 0,
      sortOrder: 2,
      status: "ACTIVE",
      companyId: "comp-1",
      createdAt: "2024-01-01T00:00:00Z",
      updatedAt: "2024-01-01T00:00:00Z",
      hasChildren: false,
      articleCount: 23,
    },
  ];

  return {
    data: mockData,
    isLoading: false,
  };
}

// ----------------------------------------------------------------------------
// Status Badge Component
// ----------------------------------------------------------------------------

function StatusBadge({ status }: { status: ArticleGroupStatus }) {
  const variantMap: Record<ArticleGroupStatus, "default" | "outline"> = {
    ACTIVE: "default",
    INACTIVE: "outline",
  };

  const labelMap: Record<ArticleGroupStatus, { de: string; en: string }> = {
    ACTIVE: { de: "Aktiv", en: "Active" },
    INACTIVE: { de: "Inaktiv", en: "Inactive" },
  };

  return (
    <Badge variant={variantMap[status]}>
      {labelMap[status].de}
    </Badge>
  );
}

// ----------------------------------------------------------------------------
// ArticleGroupTable Component
// ----------------------------------------------------------------------------

interface ArticleGroupTableProps {
  locale?: string;
}

export function ArticleGroupTable({ locale = "de" }: ArticleGroupTableProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");

  const { data, isLoading } = useArticleGroups();

  const columns: ColumnDef<ArticleGroup>[] = [
    {
      accessorKey: "groupCode",
      header: locale === "de" ? "Gruppencode" : "Group Code",
    },
    {
      accessorKey: locale === "de" ? "groupNameDE" : "groupName",
      header: locale === "de" ? "Gruppenname" : "Group Name",
    },
    {
      accessorKey: "description",
      header: locale === "de" ? "Beschreibung" : "Description",
      cell: ({ row }) => row.original.description || "-",
    },
    {
      accessorKey: "parentGroupName",
      header: locale === "de" ? "Übergeordnete Gruppe" : "Parent Group",
      cell: ({ row }) => row.original.parentGroupName || "-",
    },
    {
      accessorKey: "articleCount",
      header: locale === "de" ? "Artikel" : "Articles",
      cell: ({ row }) => row.original.articleCount.toLocaleString(),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
  ];

  const handleRowClick = (group: ArticleGroup) => {
    router.push(`/${locale}/dashboard/masterdata/article-groups/${group.id}`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <GridIcon width={40} height={40} />
          <div>
            <h2 className="text-2xl font-bold">
              {locale === "de" ? "Artikelgruppen" : "Article Groups"}
            </h2>
            <p className="text-sm text-muted-foreground">
              {locale === "de"
                ? "Verwalten Sie Ihre Artikelgruppenhierarchie"
                : "Manage your article group hierarchy"}
            </p>
          </div>
        </div>
        <Button onClick={() => router.push(`/${locale}/dashboard/masterdata/article-groups/new`)}>
          <Plus className="mr-2 h-4 w-4" />
          {locale === "de" ? "Neue Gruppe" : "New Group"}
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder={locale === "de" ? "Suchen..." : "Search..."}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          {locale === "de" ? "Lädt..." : "Loading..."}
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={data}
          searchKey="groupName"
          onRowClick={handleRowClick}
          searchPlaceholder={locale === "de" ? "Gruppe suchen..." : "Search groups..."}
        />
      )}
    </div>
  );
}
