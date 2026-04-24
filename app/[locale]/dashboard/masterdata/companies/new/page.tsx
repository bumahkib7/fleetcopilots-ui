// ============================================================================
// New Company Page - Stammdaten > Companies > New
// ============================================================================

"use client";

import { CompanyForm } from "@/components/stammdaten/companies/CompanyForm";
import { useParams } from "next/navigation";
import { Building2 } from "lucide-react";
import { useTranslations } from "next-intl";

export default function NewCompanyPage() {
  const params = useParams();
  const locale = (params.locale as string) || "de";
  const t = useTranslations();

  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <div className="flex items-center gap-2">
          <Building2 className="h-6 w-6" />
          <h1 className="text-2xl font-bold">{t("stammdaten.companies.createTitle")}</h1>
        </div>
      </div>
      <CompanyForm locale={locale as "de" | "en"} />
    </div>
  );
}
