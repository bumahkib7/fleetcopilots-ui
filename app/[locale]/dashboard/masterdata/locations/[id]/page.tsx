// ============================================================================
// Location Detail Page - Stammdaten > Locations > Detail
// ============================================================================

"use client";

import { useParams, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { LocationDetails } from "@/components/stammdaten/locations/LocationDetails";
import { useLocation } from "@/lib/hooks/stammdaten/use-locations";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

// ----------------------------------------------------------------------------
// Location Detail Page
// ----------------------------------------------------------------------------

export default function LocationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const locationId = params.id as string;
  const locale = (params.locale as string) || "de";
  const t = useTranslations("stammdaten.locations.page");

  const { data: location, isLoading, error } = useLocation(locationId);

  if (isLoading) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <LoadingSpinner size="lg" label={t("loading")} />
      </div>
    );
  }

  if (error || !location) {
    return (
      <div className="container mx-auto p-6">
        <EmptyState title={t("notFound")} description={t("notFoundDescription")} />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-6xl p-6">
      <div className="mb-6">
        <Button variant="ghost" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t("back")}
        </Button>
      </div>

      <LocationDetails location={location} locale={locale as "de" | "en"} />
    </div>
  );
}
