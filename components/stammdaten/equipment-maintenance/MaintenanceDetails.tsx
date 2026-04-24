// ============================================================================
// MaintenanceDetails - Equipment Maintenance details view
// ============================================================================

"use client";

import { useLocale, useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Calendar,
  Truck,
  Wrench,
  DollarSign,
  Clock,
  AlertTriangle,
  CheckCircle2,
  FileText,
} from "lucide-react";
import type { EquipmentMaintenanceResponse, MaintenanceStatus } from "@/types/stammdaten";
import { format } from "date-fns";
import { de } from "date-fns/locale";

// ----------------------------------------------------------------------------
// Component
// ----------------------------------------------------------------------------

interface MaintenanceDetailsProps {
  maintenance: EquipmentMaintenanceResponse;
}

export function MaintenanceDetails({ maintenance }: MaintenanceDetailsProps) {
  const locale = useLocale();
  const t = useTranslations("stammdaten.equipmentMaintenance.details");
  const tTypes = useTranslations("stammdaten.equipmentMaintenance.types");
  const tStatuses = useTranslations("stammdaten.equipmentMaintenance.statuses");

  const formatCurrency = (amount: number | null | undefined) => {
    if (amount == null) return "—";
    return new Intl.NumberFormat(locale === "de" ? "de-DE" : "en-US", {
      style: "currency",
      currency: "EUR",
    }).format(amount);
  };

  const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return "—";
    const options = locale === "de" ? { locale: de } : {};
    return format(new Date(dateString), "dd.MM.yyyy", options);
  };

  const formatDateTime = (dateString: string | null | undefined) => {
    if (!dateString) return "—";
    const options = locale === "de" ? { locale: de } : {};
    return format(new Date(dateString), "dd.MM.yyyy HH:mm", options);
  };

  const getStatusVariant = (status: MaintenanceStatus) => {
    const variants: Record<MaintenanceStatus, "default" | "secondary" | "destructive" | "outline"> = {
      SCHEDULED: "default",
      IN_PROGRESS: "secondary",
      COMPLETED: "outline",
      CANCELLED: "outline",
      OVERDUE: "destructive",
      PENDING_APPROVAL: "secondary",
    };
    return variants[status];
  };

  return (
    <div className="space-y-6">
      {/* Header Card with Status */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Wrench className="h-5 w-5" />
              {t("title")}
            </CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant={getStatusVariant(maintenance.status)}>
                {tStatuses(maintenance.status)}
              </Badge>
              {maintenance.isOverdue && (
                <Badge variant="destructive" className="flex items-center gap-1">
                  <AlertTriangle className="h-3 w-3" />
                  {t("isOverdue")}
                </Badge>
              )}
              {maintenance.isCompleted && (
                <Badge variant="outline" className="flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3" />
                  {t("isCompleted")}
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Equipment Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Truck className="h-4 w-4" />
              {t("equipmentInfo")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <div className="text-sm text-muted-foreground">{t("equipment")}</div>
              <div className="font-medium">{maintenance.equipmentIdentifier}</div>
            </div>
            <Separator />
            <div>
              <div className="text-sm text-muted-foreground">{t("equipmentType")}</div>
              <div className="font-medium">
                {maintenance.equipmentType === "VEHICLE" ? t("vehicle") : t("trailer")}
              </div>
            </div>
            {maintenance.vehicleLicensePlate && (
              <>
                <Separator />
                <div>
                  <div className="text-sm text-muted-foreground">Kennzeichen</div>
                  <div className="font-medium">{maintenance.vehicleLicensePlate}</div>
                </div>
              </>
            )}
            {maintenance.trailerLicensePlate && (
              <>
                <Separator />
                <div>
                  <div className="text-sm text-muted-foreground">Kennzeichen</div>
                  <div className="font-medium">{maintenance.trailerLicensePlate}</div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Maintenance Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Wrench className="h-4 w-4" />
              {t("maintenanceInfo")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <div className="text-sm text-muted-foreground">{t("maintenanceType")}</div>
              <div className="font-medium">
                {tTypes(maintenance.maintenanceType)}
              </div>
            </div>
            <Separator />
            <div>
              <div className="text-sm text-muted-foreground">{t("status")}</div>
              <Badge variant={getStatusVariant(maintenance.status)}>
                {tStatuses(maintenance.status)}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Schedule Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Calendar className="h-4 w-4" />
              {t("statusInfo")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <div className="text-sm text-muted-foreground">{t("scheduledDate")}</div>
              <div className="font-medium">{formatDate(maintenance.scheduledDate)}</div>
            </div>
            {maintenance.completedDate && (
              <>
                <Separator />
                <div>
                  <div className="text-sm text-muted-foreground">{t("completedDate")}</div>
                  <div className="font-medium">{formatDate(maintenance.completedDate)}</div>
                </div>
              </>
            )}
            {maintenance.nextServiceDate && (
              <>
                <Separator />
                <div>
                  <div className="text-sm text-muted-foreground">{t("nextServiceDate")}</div>
                  <div className="font-medium">{formatDate(maintenance.nextServiceDate)}</div>
                </div>
              </>
            )}
            <Separator />
            <div>
              <div className="text-sm text-muted-foreground">
                {maintenance.daysUntilScheduled !== null && maintenance.daysUntilScheduled !== undefined
                  ? t("daysUntilScheduled")
                  : t("daysSinceScheduled")}
              </div>
              <div className="font-medium">
                {maintenance.daysUntilScheduled !== null && maintenance.daysUntilScheduled !== undefined
                  ? `${maintenance.daysUntilScheduled} ${locale === "de" ? "Tage" : "days"}`
                  : `${maintenance.daysSinceScheduled} ${locale === "de" ? "Tage" : "days"}`}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Cost Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <DollarSign className="h-4 w-4" />
              {t("costInfo")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <div className="text-sm text-muted-foreground">{t("cost")}</div>
              <div className="text-2xl font-bold">{formatCurrency(maintenance.cost)}</div>
            </div>
            {maintenance.mileageKm && (
              <>
                <Separator />
                <div>
                  <div className="text-sm text-muted-foreground">{t("mileageKm")}</div>
                  <div className="font-medium">
                    {maintenance.mileageKm.toLocaleString()} km
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Notes */}
      {maintenance.notes && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <FileText className="h-4 w-4" />
              {t("notes")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-sm">{maintenance.notes}</p>
          </CardContent>
        </Card>
      )}

      {/* Audit Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Clock className="h-4 w-4" />
            {t("additionalInfo")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <div className="text-sm text-muted-foreground">{t("createdAt")}</div>
              <div className="text-sm">{formatDateTime(maintenance.createdAt)}</div>
            </div>
            {maintenance.createdBy && (
              <div>
                <div className="text-sm text-muted-foreground">{t("createdBy")}</div>
                <div className="text-sm">{maintenance.createdBy}</div>
              </div>
            )}
            <div>
              <div className="text-sm text-muted-foreground">{t("updatedAt")}</div>
              <div className="text-sm">{formatDateTime(maintenance.updatedAt)}</div>
            </div>
            {maintenance.updatedBy && (
              <div>
                <div className="text-sm text-muted-foreground">{t("updatedBy")}</div>
                <div className="text-sm">{maintenance.updatedBy}</div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
