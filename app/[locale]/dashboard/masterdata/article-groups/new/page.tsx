// ============================================================================
// Create Article Group Page - Stammdaten > Artikelgruppen > Neu
// ============================================================================

"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { MasterdataFormTemplate } from "@/components/templates/MasterdataFormTemplate";
import { GridIcon } from "@/components/icons/fluent-color-icons";
import type { FormSection } from "@/components/templates/MasterdataFormTemplate";
import type { CreateArticleGroupRequest } from "@/types/stammdaten";

export default function NewArticleGroupPage() {
  const router = useRouter();
  const params = useParams();
  const locale = (params.locale as string) || "de";

  const [values, setValues] = useState<Partial<CreateArticleGroupRequest>>({
    groupCode: "",
    groupName: "",
    groupNameDE: "",
    description: "",
    sortOrder: 1,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (field: string, value: unknown) => {
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      // TODO: Call API to create article group
      console.log("Creating article group:", values);
      await new Promise((resolve) => setTimeout(resolve, 1000));
      router.push(`/${locale}/dashboard/masterdata/article-groups`);
    } catch (error) {
      console.error("Error creating article group:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const sections: FormSection[] = [
    {
      titleDE: "Grundinformationen",
      titleEN: "Basic Information",
      descriptionDE: "Geben Sie die grundlegenden Informationen für die Artikelgruppe ein",
      descriptionEN: "Enter the basic information for the article group",
      fields: [
        {
          id: "groupCode",
          labelDE: "Gruppencode",
          labelEN: "Group Code",
          type: "text",
          required: true,
          placeholderDE: "z.B. AG-001",
          placeholderEN: "e.g. AG-001",
        },
        {
          id: "groupName",
          labelDE: "Gruppenname (EN)",
          labelEN: "Group Name (EN)",
          type: "text",
          required: true,
          placeholderDE: "Englischer Name",
          placeholderEN: "English name",
        },
        {
          id: "groupNameDE",
          labelDE: "Gruppenname (DE)",
          labelEN: "Group Name (DE)",
          type: "text",
          required: true,
          placeholderDE: "Deutscher Name",
          placeholderEN: "German name",
        },
        {
          id: "description",
          labelDE: "Beschreibung",
          labelEN: "Description",
          type: "textarea",
          fullWidth: true,
          placeholderDE: "Optionale Beschreibung der Artikelgruppe",
          placeholderEN: "Optional description of the article group",
        },
        {
          id: "sortOrder",
          labelDE: "Sortierreihenfolge",
          labelEN: "Sort Order",
          type: "number",
          placeholderDE: "1",
          placeholderEN: "1",
        },
      ],
    },
  ];

  return (
    <MasterdataFormTemplate
      title="Create Article Group"
      titleDE="Artikelgruppe erstellen"
      description="Create a new article group for organizing products"
      descriptionDE="Erstellen Sie eine neue Artikelgruppe zur Organisation von Produkten"
      mode="create"
      icon={GridIcon}
      sections={sections}
      values={values}
      onChange={handleChange}
      onSubmit={handleSubmit}
      isSubmitting={isSubmitting}
    />
  );
}
