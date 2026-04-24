// ============================================================================
// Trailer Details Component - Stammdaten
// ============================================================================

"use client";

import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import type { TrailerResponse, TrailerStatus } from "@/types/stammdaten";
import { format } from "date-fns";
import { de, enUS } from "date-fns/locale";
import { useLocale } from "next-intl";
import {
  Truck,
  Package,
  Thermometer,
  Shield,
  Radio,
  FileText,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";

interface TrailerDetailsProps {
  trailer: TrailerResponse;
}

export function TrailerDetails({ trailer }: TrailerDetailsProps) {
  const t = useTranslations("stammdaten.trailers.details");
  const locale = useLocale();
  const dateLocale = locale === "de" ? de : enUS;

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return "—";
    try {
      return format(new Date(dateString), "PPP", { locale: dateLocale });
    } catch {
      return "—";
    }
  };

  const getStatusVariant = (
    status: TrailerStatus
  ): "default" | "secondary" | "destructive" | "outline" => {
    const variants: Record<TrailerStatus, "default" | "secondary" | "destructive" | "outline"> = {
      AVAILABLE: "default",
      IN_USE: "secondary",
      MAINTENANCE: "destructive",
      OUT_OF_SERVICE: "outline",
    };
    return variants[status];
  };

  const specs = trailer.specifications;
  const ldm = trailer.loadingMetresLDM;
  const palletCapacity = trailer.eurPalletCapacity;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight">{trailer.licensePlate}</h2>
          <p className="text-sm text-muted-foreground">
            {trailer.trailerTypeDisplayNameDe} • {trailer.manufacturer} {trailer.model}
            {trailer.yearOfManufacture && ` • ${trailer.yearOfManufacture}`}
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant={getStatusVariant(trailer.status)}>
            {t(`statuses.${trailer.status}`)}
          </Badge>
          {trailer.isCoupled && (
            <Badge variant="secondary">
              <Truck className="mr-1 h-3 w-3" />
              {t("badges.coupled")}
            </Badge>
          )}
        </div>
      </div>

      {/* Status Indicators */}
      {trailer.requiresAttention && (
        <Card className="border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950">
          <CardContent className="flex items-center gap-2 pt-4">
            <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            <p className="text-sm text-amber-900 dark:text-amber-100">
              {t("warnings.requiresAttention")}
            </p>
          </CardContent>
        </Card>
      )}

      {/* General Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            {t("sections.general")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">{t("fields.licensePlate")}</p>
              <p className="font-mono text-sm font-medium">{trailer.licensePlate}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">{t("fields.trailerType")}</p>
              <p className="text-sm">{trailer.trailerTypeDisplayNameDe}</p>
            </div>
            {trailer.manufacturer && (
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">{t("fields.manufacturer")}</p>
                <p className="text-sm">{trailer.manufacturer}</p>
              </div>
            )}
            {trailer.model && (
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">{t("fields.model")}</p>
                <p className="text-sm">{trailer.model}</p>
              </div>
            )}
            {trailer.yearOfManufacture && (
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">{t("fields.year")}</p>
                <p className="text-sm">{trailer.yearOfManufacture}</p>
              </div>
            )}
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">{t("fields.couplingType")}</p>
              <p className="text-sm">{trailer.couplingTypeDisplayName}</p>
            </div>
            {trailer.vin && (
              <div className="space-y-1 sm:col-span-2">
                <p className="text-sm text-muted-foreground">{t("fields.vin")}</p>
                <p className="font-mono text-sm">{trailer.vin}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Specifications & Capacities */}
      <Card>
        <CardHeader>
          <CardTitle>{t("sections.specifications")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Dimensions */}
          <div>
            <h3 className="mb-3 text-sm font-medium">{t("subsections.dimensions")}</h3>
            <div className="grid gap-4 sm:grid-cols-3">
              {trailer.innerLengthCm && (
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">{t("fields.length")}</p>
                  <p className="text-sm font-medium">{(trailer.innerLengthCm / 100).toFixed(2)} m</p>
                </div>
              )}
              {trailer.innerWidthCm && (
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">{t("fields.width")}</p>
                  <p className="text-sm font-medium">{(trailer.innerWidthCm / 100).toFixed(2)} m</p>
                </div>
              )}
              {trailer.innerHeightCm && (
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">{t("fields.height")}</p>
                  <p className="text-sm font-medium">{(trailer.innerHeightCm / 100).toFixed(2)} m</p>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Capacities */}
          <div>
            <h3 className="mb-3 text-sm font-medium">{t("subsections.capacities")}</h3>
            <div className="space-y-4">
              {/* Weight */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{t("fields.maxWeight")}</span>
                  <span className="font-medium">
                    {trailer.maxWeightKg.toLocaleString(locale)} kg
                  </span>
                </div>
                <Progress value={75} className="h-2" />
              </div>

              {/* Volume */}
              {trailer.maxVolumeM3 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{t("fields.maxVolume")}</span>
                    <span className="font-medium">
                      {trailer.maxVolumeM3.toLocaleString(locale)} m³
                    </span>
                  </div>
                  <Progress value={60} className="h-2" />
                </div>
              )}

              {/* LDM */}
              {ldm && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{t("fields.loadingMeters")}</span>
                  <span className="font-medium">{ldm.toFixed(2)} m</span>
                </div>
              )}

              {/* Pallet Capacity */}
              {palletCapacity && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{t("fields.palletCapacity")}</span>
                  <span className="font-medium">{palletCapacity} EUR</span>
                </div>
              )}

              {/* Axles */}
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{t("fields.axleCount")}</span>
                <span className="font-medium">{trailer.axleCount}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Features & Certifications */}
      {specs && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              {t("sections.features")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Temperature Control */}
            {specs.hasRefrigeration && (
              <div>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-medium">
                  <Thermometer className="h-4 w-4" />
                  {t("subsections.temperatureControl")}
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  {specs.minTemperatureCelsius !== undefined && (
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">{t("fields.minTemp")}</p>
                      <p className="text-sm font-medium">{specs.minTemperatureCelsius}°C</p>
                    </div>
                  )}
                  {specs.maxTemperatureCelsius !== undefined && (
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">{t("fields.maxTemp")}</p>
                      <p className="text-sm font-medium">{specs.maxTemperatureCelsius}°C</p>
                    </div>
                  )}
                  {specs.multiTemperatureZones && (
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">{t("fields.tempZones")}</p>
                      <p className="text-sm font-medium">{specs.multiTemperatureZones}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Loading Equipment */}
            {(specs.hasTailLift || specs.hasSideLoading || specs.hasRearDoors) && (
              <>
                <Separator />
                <div>
                  <h3 className="mb-3 text-sm font-medium">{t("subsections.loadingEquipment")}</h3>
                  <div className="flex flex-wrap gap-2">
                    {specs.hasTailLift && (
                      <Badge variant="secondary">
                        <CheckCircle className="mr-1 h-3 w-3" />
                        {t("badges.tailLift")}
                      </Badge>
                    )}
                    {specs.hasSideLoading && (
                      <Badge variant="secondary">
                        <CheckCircle className="mr-1 h-3 w-3" />
                        {t("badges.sideLoading")}
                      </Badge>
                    )}
                    {specs.hasRearDoors && (
                      <Badge variant="secondary">
                        <CheckCircle className="mr-1 h-3 w-3" />
                        {t("badges.rearDoors")}
                      </Badge>
                    )}
                  </div>
                </div>
              </>
            )}

            {/* Certifications */}
            {(specs.isHazmatCertified ||
              specs.isFoodGrade ||
              specs.haccpCertified ||
              specs.gdpCompliant) && (
              <>
                <Separator />
                <div>
                  <h3 className="mb-3 text-sm font-medium">{t("subsections.certifications")}</h3>
                  <div className="flex flex-wrap gap-2">
                    {specs.isHazmatCertified && (
                      <Badge variant="secondary">
                        <CheckCircle className="mr-1 h-3 w-3" />
                        {t("badges.hazmat")}
                      </Badge>
                    )}
                    {specs.isFoodGrade && (
                      <Badge variant="secondary">
                        <CheckCircle className="mr-1 h-3 w-3" />
                        {t("badges.foodGrade")}
                      </Badge>
                    )}
                    {specs.haccpCertified && (
                      <Badge variant="secondary">
                        <CheckCircle className="mr-1 h-3 w-3" />
                        HACCP
                      </Badge>
                    )}
                    {specs.gdpCompliant && (
                      <Badge variant="secondary">
                        <CheckCircle className="mr-1 h-3 w-3" />
                        GDP
                      </Badge>
                    )}
                  </div>
                </div>
              </>
            )}

            {/* Security & Tracking */}
            {(specs.hasGpsTracking || specs.hasTelematics || specs.hasCargoSensors) && (
              <>
                <Separator />
                <div>
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-medium">
                    <Radio className="h-4 w-4" />
                    {t("subsections.security")}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {specs.hasGpsTracking && (
                      <Badge variant="secondary">
                        <CheckCircle className="mr-1 h-3 w-3" />
                        GPS
                      </Badge>
                    )}
                    {specs.hasTelematics && (
                      <Badge variant="secondary">
                        <CheckCircle className="mr-1 h-3 w-3" />
                        {t("badges.telematics")}
                      </Badge>
                    )}
                    {specs.hasCargoSensors && (
                      <Badge variant="secondary">
                        <CheckCircle className="mr-1 h-3 w-3" />
                        {t("badges.cargoSensors")}
                      </Badge>
                    )}
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* Current Combination */}
      {trailer.currentCombination && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Truck className="h-5 w-5" />
              {t("sections.currentCombination")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">{t("fields.tractorLicensePlate")}</p>
                <p className="font-mono text-sm font-medium">
                  {trailer.currentCombination.tractorLicensePlate}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">{t("fields.coupledAt")}</p>
                <p className="text-sm">{formatDate(trailer.currentCombination.coupledAt)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Documents & Compliance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            {t("sections.documents")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">{t("fields.registrationExpiry")}</p>
              <div className="flex items-center gap-2">
                <p className="text-sm">{formatDate(trailer.registrationExpiry)}</p>
                {trailer.hasValidRegistration ? (
                  <CheckCircle className="h-4 w-4 text-green-500" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                )}
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">
                {t("fields.technicalInspectionExpiry")}
              </p>
              <div className="flex items-center gap-2">
                <p className="text-sm">{formatDate(trailer.technicalInspectionExpiry)}</p>
                {trailer.hasValidInspection ? (
                  <CheckCircle className="h-4 w-4 text-green-500" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                )}
              </div>
            </div>
          </div>

          {trailer.externalTrailerId && (
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">{t("fields.externalTrailerId")}</p>
              <p className="font-mono text-sm">{trailer.externalTrailerId}</p>
            </div>
          )}

          {trailer.notes && (
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">{t("fields.notes")}</p>
              <p className="text-sm">{trailer.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Metadata */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm text-muted-foreground">{t("sections.metadata")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">{t("fields.createdAt")}</p>
              <p className="text-sm text-muted-foreground">{formatDate(trailer.createdAt)}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">{t("fields.updatedAt")}</p>
              <p className="text-sm text-muted-foreground">{formatDate(trailer.updatedAt)}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">{t("fields.version")}</p>
              <p className="text-sm text-muted-foreground">v{trailer.version}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
