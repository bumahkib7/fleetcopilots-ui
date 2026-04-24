// ============================================================================
// RateCardDetails - Rate card detail view with pricing calculator
// ============================================================================

"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit24Regular } from "@fluentui/react-icons";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useRateCard } from "@/lib/hooks/stammdaten/use-rate-cards";
import type { RateCardStatus } from "@/types/stammdaten";
import { format } from "date-fns";
import { de, enUS } from "date-fns/locale";
import { PricingCalculator } from "./PricingCalculator";

// ----------------------------------------------------------------------------
// Component Props
// ----------------------------------------------------------------------------

interface RateCardDetailsProps {
  locale: "de" | "en";
  rateCardId: string;
}

// ----------------------------------------------------------------------------
// Component
// ----------------------------------------------------------------------------

export function RateCardDetails({ locale, rateCardId }: RateCardDetailsProps) {
  const t = useTranslations("stammdaten.rateCards.details");
  const router = useRouter();
  const dateLocale = locale === "de" ? de : enUS;

  const { data: rateCard, isLoading, error } = useRateCard(rateCardId);

  if (isLoading) {
    return <div className="p-4 text-center">{t("loading")}</div>;
  }

  if (error || !rateCard) {
    return <div className="p-4 text-center text-red-600">{t("error")}</div>;
  }

  const statusStyles = {
    DRAFT: "bg-gray-100 text-gray-800",
    ACTIVE: "bg-green-100 text-green-800",
    EXPIRED: "bg-red-100 text-red-800",
    SUSPENDED: "bg-yellow-100 text-yellow-800",
  };

  const status = rateCard.status as RateCardStatus;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{rateCard.rateCardName}</h1>
          <p className="text-sm text-gray-500">{rateCard.rateCardCode}</p>
        </div>
        <div className="flex items-center gap-4">
          <Badge className={statusStyles[status] || "bg-gray-100 text-gray-800"}>
            {t(status) || status}
          </Badge>
          <Button
            onClick={() =>
              router.push(
                `/${locale}/dashboard/masterdata/rate-cards/${rateCardId}/edit`
              )
            }
          >
            <Edit24Regular className="mr-2 h-4 w-4" />
            {t("edit")}
          </Button>
        </div>
      </div>

      {/* General Information */}
      <Card>
        <CardHeader>
          <CardTitle>{t("generalInfo")}</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <div className="text-sm font-medium text-gray-500">{t("customer")}</div>
            <div className="mt-1">
              {rateCard.customerName || <span className="italic">{t("generalRate")}</span>}
            </div>
          </div>

          <div>
            <div className="text-sm font-medium text-gray-500">{t("effectiveDates")}</div>
            <div className="mt-1">
              {format(new Date(rateCard.effectiveFrom), "dd.MM.yyyy", { locale: dateLocale })} -{" "}
              {rateCard.effectiveTo
                ? format(new Date(rateCard.effectiveTo), "dd.MM.yyyy", { locale: dateLocale })
                : "∞"}
            </div>
          </div>

          <div>
            <div className="text-sm font-medium text-gray-500">{t("currency")}</div>
            <div className="mt-1">{rateCard.currencyCode}</div>
          </div>

          <div>
            <div className="text-sm font-medium text-gray-500">{t("priority")}</div>
            <div className="mt-1">
              <Badge variant="outline">{rateCard.priority}</Badge>
            </div>
          </div>

          {rateCard.description && (
            <div className="col-span-2">
              <div className="text-sm font-medium text-gray-500">{t("description")}</div>
              <div className="mt-1 text-gray-700">{rateCard.description}</div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Rate Lines */}
      <Card>
        <CardHeader>
          <CardTitle>{t("rateLines")}</CardTitle>
          <CardDescription>{rateCard.lines.length} Zeile(n)</CardDescription>
        </CardHeader>
        <CardContent>
          {rateCard.lines.length === 0 ? (
            <p className="text-center text-gray-500 py-8">{t("noLines")}</p>
          ) : (
            <div className="space-y-4">
              {rateCard.lines.map((line) => (
                <div key={line.id} className="border rounded-lg p-4 space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-medium">
                        {line.serviceType} - {line.calculationType}
                      </div>
                      {(line.originZoneName || line.destinationZoneName) && (
                        <div className="text-sm text-gray-600">
                          {line.originZoneName} → {line.destinationZoneName}
                        </div>
                      )}
                    </div>
                    <Badge variant="outline" className="font-mono">
                      {line.baseRate.toFixed(2)} {rateCard.currencyCode}
                    </Badge>
                  </div>

                  {(line.weekendSurcharge > 0 ||
                    line.holidaySurcharge > 0 ||
                    line.nightSurcharge > 0) && (
                    <div className="flex gap-2 text-sm">
                      {line.weekendSurcharge > 0 && (
                        <Badge variant="secondary">
                          {t("weekend")}: +{line.weekendSurcharge.toFixed(2)}
                        </Badge>
                      )}
                      {line.holidaySurcharge > 0 && (
                        <Badge variant="secondary">
                          {t("holiday")}: +{line.holidaySurcharge.toFixed(2)}
                        </Badge>
                      )}
                      {line.nightSurcharge > 0 && (
                        <Badge variant="secondary">
                          {t("night")}: +{line.nightSurcharge.toFixed(2)}
                        </Badge>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pricing Calculator */}
      {rateCard.customerId && <PricingCalculator locale={locale} customerId={rateCard.customerId} />}
    </div>
  );
}
