// ============================================================================
// Edit Operating Hours Page - Stammdaten > Operating Hours > [id] > Edit
// ============================================================================

"use client";

import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ArrowLeft24Regular } from "@fluentui/react-icons";
import { OperatingHoursForm } from "@/components/stammdaten/operating-hours/OperatingHoursForm";

export default function EditOperatingHoursPage() {
  const params = useParams();
  const router = useRouter();
  const locale = (params.locale as string) || "de";
  const id = params.id as string;

  const t = {
    de: {
      back: "Zurück",
      editTitle: "Betriebszeiten bearbeiten",
    },
    en: {
      back: "Back",
      editTitle: "Edit Operating Hours",
    },
  };

  const translations = t[locale as "de" | "en"];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={() => router.push(`/${locale}/dashboard/masterdata/operating-hours/${id}`)}
        >
          <ArrowLeft24Regular className="h-4 w-4 mr-2" />
          {translations.back}
        </Button>
        <h1 className="text-2xl font-bold">{translations.editTitle}</h1>
      </div>
      <OperatingHoursForm locale={locale as "de" | "en"} />
    </div>
  );
}
