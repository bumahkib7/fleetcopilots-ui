// ============================================================================
// CarrierPerformance - Display carrier performance metrics and history
// ============================================================================

"use client";

import { useTranslations } from "next-intl";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartMultiple24Regular } from "@fluentui/react-icons";
import { useCarrierPerformance } from "@/lib/hooks/stammdaten/use-carriers";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import type { Carrier } from "@/types/stammdaten";

// ----------------------------------------------------------------------------
// CarrierPerformance Component
// ----------------------------------------------------------------------------

interface CarrierPerformanceProps {
  carrier: Carrier;
  locale?: string;
}

export function CarrierPerformance({ carrier, locale = "de" }: CarrierPerformanceProps) {
  const t = useTranslations("stammdaten.carriers.performance");
  const { data: history, isLoading } = useCarrierPerformance(carrier.id, 12);

  const performance = carrier.performance;

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ChartMultiple24Regular />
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

  if (!performance) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ChartMultiple24Regular />
            {t("title")}
          </CardTitle>
          <CardDescription>{t("description")}</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">{t("noData")}</p>
        </CardContent>
      </Card>
    );
  }

  const onTimeColor = performance.onTimeDeliveryPercent >= 95 ? "text-green-600" : "text-yellow-600";
  const damageColor = performance.damageRate < 2 ? "text-green-600" : "text-red-600";

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ChartMultiple24Regular />
          {t("title")}
        </CardTitle>
        <CardDescription>{t("description")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Current Metrics */}
        <div>
          <h4 className="mb-4 font-semibold">{t("currentMetrics")}</h4>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">{t("onTimeDelivery")}</p>
              <p className={`text-2xl font-bold ${onTimeColor}`}>
                {performance.onTimeDeliveryPercent.toFixed(1)}%
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">{t("damageRate")}</p>
              <p className={`text-2xl font-bold ${damageColor}`}>{performance.damageRate.toFixed(1)}%</p>
            </div>
            {performance.customerSatisfactionScore !== undefined && (
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">{t("satisfaction")}</p>
                <p className="text-2xl font-bold">
                  {performance.customerSatisfactionScore.toFixed(1)}/5
                </p>
              </div>
            )}
            {performance.totalTrips !== undefined && (
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">{t("totalTrips")}</p>
                <p className="text-2xl font-bold">{performance.totalTrips.toLocaleString()}</p>
              </div>
            )}
          </div>
          {performance.totalDistance !== undefined && (
            <div className="mt-4 space-y-1">
              <p className="text-sm text-muted-foreground">{t("totalDistance")}</p>
              <p className="text-2xl font-bold">
                {performance.totalDistance.toLocaleString()} {t("km")}
              </p>
            </div>
          )}
        </div>

        {/* Historical Chart (simplified table for now) */}
        {history && history.length > 0 && (
          <div>
            <h4 className="mb-4 font-semibold">{t("history")}</h4>
            <div className="space-y-2">
              <div className="grid grid-cols-4 gap-2 border-b pb-2 text-sm font-medium">
                <span>{t("month")}</span>
                <span>{t("onTime")}</span>
                <span>{t("damage")}</span>
                <span>{t("trips")}</span>
              </div>
              {history.slice(0, 6).map((record) => (
                <div key={record.month} className="grid grid-cols-4 gap-2 text-sm">
                  <span>{record.month}</span>
                  <span className={record.onTimeDeliveryPercent >= 95 ? "text-green-600" : "text-yellow-600"}>
                    {record.onTimeDeliveryPercent.toFixed(1)}%
                  </span>
                  <span className={record.damageRate < 2 ? "text-green-600" : "text-red-600"}>
                    {record.damageRate.toFixed(1)}%
                  </span>
                  <span>{record.tripCount}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
