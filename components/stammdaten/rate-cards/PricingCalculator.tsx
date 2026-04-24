// ============================================================================
// PricingCalculator - Interactive pricing calculator component
// ============================================================================

"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calculator24Regular } from "@fluentui/react-icons";
import { useTranslations } from "next-intl";
import { useCalculatePrice, usePricingZones } from "@/lib/hooks/stammdaten/use-rate-cards";
import type { PriceCalculationRequest } from "@/types/stammdaten";
import { Badge } from "@/components/ui/badge";

// ----------------------------------------------------------------------------
// Component Props
// ----------------------------------------------------------------------------

interface PricingCalculatorProps {
  locale: "de" | "en";
  customerId?: string;
}

// ----------------------------------------------------------------------------
// Component
// ----------------------------------------------------------------------------

export function PricingCalculator({ customerId }: PricingCalculatorProps) {
  const t = useTranslations("stammdaten.rateCards.calculator");

  const [request, setRequest] = useState<PriceCalculationRequest>({
    customerId: customerId ?? null,
    serviceType: "STANDARD",
    calculationType: "PER_KM",
    originZoneId: null,
    destinationZoneId: null,
    distance: null,
    weight: null,
    volume: null,
    pallets: null,
  });

  const { data: zones } = usePricingZones();
  const calculatePriceMutation = useCalculatePrice();

  const handleCalculate = () => {
    calculatePriceMutation.mutate(request);
  };

  const result = calculatePriceMutation.data;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator24Regular className="w-5 h-5" />
          {t("title")}
        </CardTitle>
        <CardDescription>{t("description")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Input Form */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Origin Zone */}
          <div className="space-y-2">
            <Label>{t("originZone")}</Label>
            <Select
              value={request.originZoneId ?? ""}
              onValueChange={(value) => setRequest({ ...request, originZoneId: value || null })}
            >
              <SelectTrigger>
                <SelectValue placeholder={t("selectZone")} />
              </SelectTrigger>
              <SelectContent>
                {zones?.map((zone) => (
                  <SelectItem key={zone.id} value={zone.id}>
                    {zone.zoneName} ({zone.zoneCode})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Destination Zone */}
          <div className="space-y-2">
            <Label>{t("destinationZone")}</Label>
            <Select
              value={request.destinationZoneId ?? ""}
              onValueChange={(value) =>
                setRequest({ ...request, destinationZoneId: value || null })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder={t("selectZone")} />
              </SelectTrigger>
              <SelectContent>
                {zones?.map((zone) => (
                  <SelectItem key={zone.id} value={zone.id}>
                    {zone.zoneName} ({zone.zoneCode})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Service Type */}
          <div className="space-y-2">
            <Label>{t("serviceType")}</Label>
            <Select
              value={request.serviceType}
              onValueChange={(value) => setRequest({ ...request, serviceType: value as any })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="STANDARD">{t("STANDARD")}</SelectItem>
                <SelectItem value="FULL_TRUCK_LOAD">{t("FULL_TRUCK_LOAD")}</SelectItem>
                <SelectItem value="PART_LOAD">{t("PART_LOAD")}</SelectItem>
                <SelectItem value="EXPRESS">{t("EXPRESS")}</SelectItem>
                <SelectItem value="SPECIAL_TRANSPORT">{t("SPECIAL_TRANSPORT")}</SelectItem>
                <SelectItem value="REFRIGERATED">{t("REFRIGERATED")}</SelectItem>
                <SelectItem value="HAZMAT">{t("HAZMAT")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Calculation Type */}
          <div className="space-y-2">
            <Label>{t("calculationType")}</Label>
            <Select
              value={request.calculationType}
              onValueChange={(value) => setRequest({ ...request, calculationType: value as any })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="FIXED">{t("FIXED")}</SelectItem>
                <SelectItem value="PER_KM">{t("PER_KM")}</SelectItem>
                <SelectItem value="PER_HOUR">{t("PER_HOUR")}</SelectItem>
                <SelectItem value="PER_TON">{t("PER_TON")}</SelectItem>
                <SelectItem value="PER_PALLET">{t("PER_PALLET")}</SelectItem>
                <SelectItem value="PER_M3">{t("PER_M3")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Distance */}
          <div className="space-y-2">
            <Label>{t("distance")}</Label>
            <Input
              type="number"
              value={request.distance || ""}
              onChange={(e) =>
                setRequest({ ...request, distance: e.target.value ? parseFloat(e.target.value) : null })
              }
              placeholder="0"
            />
          </div>

          {/* Weight */}
          <div className="space-y-2">
            <Label>{t("weight")}</Label>
            <Input
              type="number"
              value={request.weight || ""}
              onChange={(e) =>
                setRequest({ ...request, weight: e.target.value ? parseFloat(e.target.value) : null })
              }
              placeholder="0"
            />
          </div>

          {/* Volume */}
          <div className="space-y-2">
            <Label>{t("volume")}</Label>
            <Input
              type="number"
              value={request.volume || ""}
              onChange={(e) =>
                setRequest({ ...request, volume: e.target.value ? parseFloat(e.target.value) : null })
              }
              placeholder="0"
            />
          </div>

          {/* Pallets */}
          <div className="space-y-2">
            <Label>{t("pallets")}</Label>
            <Input
              type="number"
              value={request.pallets || ""}
              onChange={(e) =>
                setRequest({ ...request, pallets: e.target.value ? parseInt(e.target.value) : null })
              }
              placeholder="0"
            />
          </div>
        </div>

        {/* Calculate Button */}
        <Button
          onClick={handleCalculate}
          disabled={calculatePriceMutation.isPending}
          className="w-full"
        >
          <Calculator24Regular className="mr-2 h-4 w-4" />
          {calculatePriceMutation.isPending ? t("calculating") : t("calculate")}
        </Button>

        {/* Results */}
        {result && (
          <div className="space-y-4 pt-4 border-t">
            <div className="flex justify-between items-center">
              <span className="font-medium">{t("baseAmount")}:</span>
              <span className="text-lg">
                {result.baseAmount.toFixed(2)} {result.currency}
              </span>
            </div>

            {result.surcharges.length > 0 && (
              <div className="space-y-2">
                <div className="font-medium">{t("surcharges")}:</div>
                {result.surcharges.map((surcharge, index) => (
                  <div key={index} className="flex justify-between items-center text-sm pl-4">
                    <span>{surcharge.description}</span>
                    <span>
                      +{surcharge.amount.toFixed(2)} {result.currency}
                      {surcharge.percentage && (
                        <span className="text-gray-500 ml-1">({surcharge.percentage}%)</span>
                      )}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {result.fuelSurcharge && (
              <div className="flex justify-between items-center text-sm pl-4">
                <span>{result.fuelSurcharge.description}</span>
                <span>
                  +{result.fuelSurcharge.amount.toFixed(2)} {result.currency}
                </span>
              </div>
            )}

            <div className="flex justify-between items-center pt-2 border-t font-bold text-lg">
              <span>{t("total")}:</span>
              <span>
                {result.totalAmount.toFixed(2)} {result.currency}
              </span>
            </div>

            {result.appliedRateCardCode && (
              <div className="pt-2 text-sm text-gray-600">
                {t("appliedRateCard")}: <Badge variant="outline">{result.appliedRateCardCode}</Badge>
              </div>
            )}
          </div>
        )}

        {calculatePriceMutation.isError && (
          <div className="text-sm text-red-600">{t("noResult")}</div>
        )}
      </CardContent>
    </Card>
  );
}
