// ============================================================================
// New Operating Hours Page - Stammdaten > Operating Hours > New
// ============================================================================

"use client";

import { OperatingHoursForm } from "@/components/stammdaten/operating-hours/OperatingHoursForm";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { ArrowLeft24Regular } from "@fluentui/react-icons";

export default function NewOperatingHoursPage() {
  const params = useParams();
  const router = useRouter();
  const locale = (params.locale as string) || "de";

  const t = {
    de: {
      back: "Zurück",
    },
    en: {
      back: "Back",
    },
  };

  const translations = t[locale as "de" | "en"];

  return (
    <div className="space-y-6">
      <div>
        <Button
          variant="ghost"
          onClick={() => router.push(`/${locale}/dashboard/masterdata/operating-hours`)}
        >
          <ArrowLeft24Regular className="h-4 w-4 mr-2" />
          {translations.back}
        </Button>
      </div>
      <OperatingHoursForm locale={locale as "de" | "en"} />
    </div>
  );
}
