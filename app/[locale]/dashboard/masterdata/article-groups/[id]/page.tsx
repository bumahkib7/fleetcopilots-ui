// ============================================================================
// Article Group Detail Page - Stammdaten > Artikelgruppen > [id]
// ============================================================================

"use client";

import { useParams, useRouter } from "next/navigation";
import { MasterdataDetailTemplate } from "@/components/templates/MasterdataDetailTemplate";
import { GridIcon } from "@/components/icons/fluent-color-icons";
import type { DetailSection } from "@/components/templates/MasterdataDetailTemplate";
import type { ArticleGroup } from "@/types/stammdaten";

// Mock data - replace with real API call
function useArticleGroup(id: string) {
  const mockData: ArticleGroup = {
    id,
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
  };

  return {
    data: mockData,
    isLoading: false,
  };
}

export default function ArticleGroupDetailPage() {
  const params = useParams();
  const router = useRouter();
  const locale = (params.locale as string) || "de";
  const id = params.id as string;

  const { data, isLoading } = useArticleGroup(id);

  const handleEdit = () => {
    router.push(`/${locale}/dashboard/masterdata/article-groups/${id}/edit`);
  };

  const handleDelete = async () => {
    if (confirm(locale === "de" ? "Möchten Sie diese Artikelgruppe wirklich löschen?" : "Are you sure you want to delete this article group?")) {
      // TODO: Call delete API
      router.push(`/${locale}/dashboard/masterdata/article-groups`);
    }
  };

  if (isLoading || !data) {
    return <div>{locale === "de" ? "Lädt..." : "Loading..."}</div>;
  }

  const sections: DetailSection[] = [
    {
      titleDE: "Grundinformationen",
      titleEN: "Basic Information",
      fields: [
        {
          labelDE: "Gruppencode",
          labelEN: "Group Code",
          value: data.groupCode,
        },
        {
          labelDE: "Gruppenname (EN)",
          labelEN: "Group Name (EN)",
          value: data.groupName,
        },
        {
          labelDE: "Gruppenname (DE)",
          labelEN: "Group Name (DE)",
          value: data.groupNameDE,
        },
        {
          labelDE: "Ebene",
          labelEN: "Level",
          value: data.level.toString(),
        },
        {
          labelDE: "Sortierreihenfolge",
          labelEN: "Sort Order",
          value: data.sortOrder.toString(),
        },
        {
          labelDE: "Übergeordnete Gruppe",
          labelEN: "Parent Group",
          value: data.parentGroupName || "-",
        },
        {
          labelDE: "Beschreibung",
          labelEN: "Description",
          value: data.description || "-",
          fullWidth: true,
        },
      ],
    },
    {
      titleDE: "Statistiken",
      titleEN: "Statistics",
      fields: [
        {
          labelDE: "Anzahl Artikel",
          labelEN: "Article Count",
          value: data.articleCount.toLocaleString(),
        },
        {
          labelDE: "Hat Untergruppen",
          labelEN: "Has Subgroups",
          value: data.hasChildren ? (locale === "de" ? "Ja" : "Yes") : (locale === "de" ? "Nein" : "No"),
        },
        {
          labelDE: "Erstellt am",
          labelEN: "Created At",
          value: new Date(data.createdAt).toLocaleDateString(locale),
        },
        {
          labelDE: "Aktualisiert am",
          labelEN: "Updated At",
          value: new Date(data.updatedAt).toLocaleDateString(locale),
        },
      ],
    },
  ];

  return (
    <MasterdataDetailTemplate
      title={data.groupName}
      titleDE={data.groupNameDE}
      subtitle={data.groupCode}
      subtitleDE={data.groupCode}
      icon={GridIcon}
      status={{
        labelDE: data.status === "ACTIVE" ? "Aktiv" : "Inaktiv",
        labelEN: data.status === "ACTIVE" ? "Active" : "Inactive",
        variant: data.status === "ACTIVE" ? "default" : "outline",
      }}
      sections={sections}
      onEdit={handleEdit}
      onDelete={handleDelete}
    />
  );
}
