// ============================================================================
// Company Detail Page - Stammdaten > Companies > [id]
// ============================================================================

"use client";

import { useParams } from "next/navigation";
import { CompanyForm } from "@/components/stammdaten/companies/CompanyForm";
import { CompanyDetails } from "@/components/stammdaten/companies/CompanyDetails";
import { useCompany } from "@/hooks/use-companies";
import { Building2, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useTranslations } from "next-intl";

export default function CompanyDetailPage() {
  const params = useParams();
  const locale = (params.locale as string) || "de";
  const id = params.id as string;
  const t = useTranslations();
  const [isEditing, setIsEditing] = useState(false);

  const { data: company, isLoading } = useCompany(id);

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <p className="text-center text-muted-foreground">{t("stammdaten.companies.loading")}</p>
      </div>
    );
  }

  if (!company) {
    return (
      <div className="container mx-auto p-6">
        <p className="text-center text-muted-foreground">{t("stammdaten.companies.notFound")}</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Building2 className="h-6 w-6" />
          <h1 className="text-2xl font-bold">
            {t("stammdaten.companies.title")}: {company.name}
          </h1>
        </div>
        <Button onClick={() => setIsEditing(!isEditing)} variant="outline">
          <Edit className="mr-2 h-4 w-4" />
          {isEditing ? t("stammdaten.companies.view") : t("stammdaten.companies.edit")}
        </Button>
      </div>

      {isEditing ? (
        <CompanyForm company={company} locale={locale as "de" | "en"} />
      ) : (
        <CompanyDetails company={company} locale={locale as "de" | "en"} />
      )}
    </div>
  );
}
