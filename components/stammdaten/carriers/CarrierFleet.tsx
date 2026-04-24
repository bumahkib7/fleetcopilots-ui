// ============================================================================
// CarrierFleet - Display carrier's fleet information
// ============================================================================

"use client";

import { useTranslations } from "next-intl";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { VehicleTruck24Regular } from "@fluentui/react-icons";
import { useCarrierFleet } from "@/lib/hooks/stammdaten/use-carriers";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";

// ----------------------------------------------------------------------------
// CarrierFleet Component
// ----------------------------------------------------------------------------

interface CarrierFleetProps {
  carrierId: string;
  locale?: string;
}

export function CarrierFleet({ carrierId, locale = "de" }: CarrierFleetProps) {
  const t = useTranslations("stammdaten.carriers.fleet");
  const { data: fleet, isLoading } = useCarrierFleet(carrierId);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <VehicleTruck24Regular />
            {t("title")}
          </CardTitle>
          <CardDescription>{t("description")}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <LoadingSpinner size="md" label={t("loading")} />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!fleet || fleet.totalVehicles === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <VehicleTruck24Regular />
            {t("title")}
          </CardTitle>
          <CardDescription>{t("description")}</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">{t("noFleetData")}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <VehicleTruck24Regular />
          {t("title")}
        </CardTitle>
        <CardDescription>
          {t("description")} - {t("totalVehicles")}: {fleet.totalVehicles}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {fleet.vehicleTypes.map((vt) => (
            <div key={vt.type} className="flex items-center justify-between border-b pb-2">
              <span className="font-medium">{vt.type}</span>
              <span className="text-muted-foreground">{vt.count}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
