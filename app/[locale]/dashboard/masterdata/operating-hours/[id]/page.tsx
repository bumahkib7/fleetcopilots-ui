// ============================================================================
// Operating Hours Details Page - Stammdaten > Operating Hours > [id]
// ============================================================================

"use client";

import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ArrowLeft24Regular } from "@fluentui/react-icons";
import { useOperatingHoursById } from "@/lib/hooks/stammdaten/use-operating-hours";
import { OperatingHoursDetails } from "@/components/stammdaten/operating-hours/OperatingHoursDetails";

export default function OperatingHoursDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const locale = (params.locale as string) || "de";
  const id = params.id as string;

  const { data: operatingHours, isLoading } = useOperatingHoursById(id);

  const t = {
    de: {
      back: "Zurück",
      loading: "Wird geladen...",
    },
    en: {
      back: "Back",
      loading: "Loading...",
    },
  };

  const translations = t[locale as "de" | "en"];

  if (isLoading) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        {translations.loading}
      </div>
    );
  }

  if (!operatingHours) {
    return (
      <div className="p-8 text-center text-destructive">
        Operating hours not found
      </div>
    );
  }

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
      <OperatingHoursDetails
        entityType={operatingHours.entityType}
        entityId={operatingHours.entityId}
        locale={locale as "de" | "en"}
      />
    </div>
  );
}
