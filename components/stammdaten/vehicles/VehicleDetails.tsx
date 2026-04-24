// ============================================================================
// Vehicle Details Component - Stammdaten
// ============================================================================

"use client";

import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { Vehicle, VehicleStatus } from "@/types/stammdaten";
import { format } from "date-fns";
import { de, enUS } from "date-fns/locale";
import { useLocale } from "next-intl";

interface VehicleDetailsProps {
  vehicle: Vehicle;
}

export function VehicleDetails({ vehicle }: VehicleDetailsProps) {
  const t = useTranslations("stammdaten.vehicles.details");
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
    status: VehicleStatus
  ): "default" | "secondary" | "destructive" | "outline" => {
    const variants: Record<VehicleStatus, "default" | "secondary" | "destructive" | "outline"> = {
      AVAILABLE: "default",
      IN_USE: "secondary",
      MAINTENANCE: "destructive",
      RETIRED: "outline",
    };
    return variants[status];
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight">{vehicle.licensePlate}</h2>
          <p className="text-sm text-muted-foreground">
            {vehicle.make} {vehicle.model} • {vehicle.year}
            {vehicle.vehicleType && ` • ${t(`types.${vehicle.vehicleType}`)}`}
          </p>
        </div>
        {vehicle.status && (
          <Badge variant={getStatusVariant(vehicle.status)}>
            {t(`statuses.${vehicle.status}`)}
          </Badge>
        )}
      </div>

      {/* Main Content Card */}
      <Card>
        <CardHeader>
          <CardTitle>{t("sections.basic")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-8">
          {/* Vehicle Information */}
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">{t("fields.licensePlate")}</p>
              <p className="font-mono text-sm font-medium">{vehicle.licensePlate}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">{t("fields.make")}</p>
              <p className="text-sm">{vehicle.make}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">{t("fields.model")}</p>
              <p className="text-sm">{vehicle.model}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">{t("fields.year")}</p>
              <p className="text-sm">{vehicle.year}</p>
            </div>
            {vehicle.vin && (
              <div className="space-y-1 sm:col-span-2">
                <p className="text-sm text-muted-foreground">{t("fields.vin")}</p>
                <p className="font-mono text-sm">{vehicle.vin}</p>
              </div>
            )}
          </div>

          {/* Capacity */}
          {vehicle.capacity && (
            <>
              <Separator />
              <div>
                <h3 className="mb-4 text-sm font-medium">{t("sections.capacity")}</h3>
                <div className="grid gap-6 sm:grid-cols-3">
                  {vehicle.capacity.weight && (
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">{t("fields.capacityWeight")}</p>
                      <p className="text-sm font-medium">
                        {vehicle.capacity.weight.toLocaleString(locale)} {t("units.kg")}
                      </p>
                    </div>
                  )}
                  {vehicle.capacity.volume && (
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">{t("fields.capacityVolume")}</p>
                      <p className="text-sm font-medium">
                        {vehicle.capacity.volume.toLocaleString(locale)} {t("units.m3")}
                      </p>
                    </div>
                  )}
                  {vehicle.capacity.pallets && (
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">{t("fields.capacityPallets")}</p>
                      <p className="text-sm font-medium">
                        {vehicle.capacity.pallets} {t("units.pallets")}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* Assignment */}
          <Separator />
          <div>
            <h3 className="mb-4 text-sm font-medium">{t("sections.assignment")}</h3>
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">{t("fields.assignedDriver")}</p>
                <p className="text-sm">{vehicle.assignedDriverName || "—"}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">{t("fields.currentLocation")}</p>
                <p className="text-sm">{vehicle.currentLocation || "—"}</p>
              </div>
            </div>
          </div>

          {/* Maintenance & Insurance */}
          <Separator />
          <div>
            <h3 className="mb-4 text-sm font-medium">{t("sections.maintenance")}</h3>
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">{t("fields.maintenanceDue")}</p>
                <p className="text-sm">{formatDate(vehicle.maintenanceDue)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">{t("fields.insuranceExpiry")}</p>
                <p className="text-sm">{formatDate(vehicle.insuranceExpiry)}</p>
              </div>
            </div>
          </div>

          {/* Metadata */}
          <Separator />
          <div>
            <h3 className="mb-4 text-sm font-medium text-muted-foreground">{t("sections.metadata")}</h3>
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">{t("fields.createdAt")}</p>
                <p className="text-sm text-muted-foreground">{formatDate(vehicle.createdAt)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">{t("fields.updatedAt")}</p>
                <p className="text-sm text-muted-foreground">{formatDate(vehicle.updatedAt)}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
