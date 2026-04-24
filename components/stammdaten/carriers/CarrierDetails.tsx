// ============================================================================
// CarrierDetails - Complete carrier information display
// ============================================================================

"use client";

import { useTranslations } from "next-intl";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CarrierFleet } from "./CarrierFleet";
import { CarrierPerformance } from "./CarrierPerformance";
import type { Carrier, CarrierStatus } from "@/types/stammdaten";

// ----------------------------------------------------------------------------
// CarrierDetails Component
// ----------------------------------------------------------------------------

interface CarrierDetailsProps {
  carrier: Carrier;
  onEdit?: () => void;
  onDelete?: () => void;
  locale?: string;
}

export function CarrierDetails({ carrier, onEdit, onDelete, locale = "de" }: CarrierDetailsProps) {
  const t = useTranslations("stammdaten.carriers.details");
  const tStatuses = useTranslations("stammdaten.carriers.statuses");
  const tActions = useTranslations("stammdaten.carriers.actions");
  const tServiceTypes = useTranslations("stammdaten.carriers.serviceTypes");
  const tQualifications = useTranslations("stammdaten.carriers.qualifications");

  const statusVariant: Record<CarrierStatus, "default" | "secondary" | "destructive" | "outline"> = {
    ACTIVE: "default",
    PENDING_APPROVAL: "secondary",
    SUSPENDED: "destructive",
    INACTIVE: "outline",
  };

  const formatAddress = () => {
    if (!carrier.address) return t("noData");
    const { street, city, postalCode, country } = carrier.address;
    return `${street}, ${postalCode} ${city}, ${country}`;
  };

  const primaryContact = carrier.contacts?.find((c) => c.isPrimary) || carrier.contacts?.[0];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight">{carrier.companyName}</h2>
          <p className="text-sm text-muted-foreground">
            Code: {carrier.carrierCode} • USt-IdNr: {carrier.vatId || "—"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={statusVariant[carrier.status]}>
            {tStatuses(carrier.status)}
          </Badge>
          {onEdit && (
            <Button variant="outline" size="sm" onClick={onEdit}>
              {tActions("edit")}
            </Button>
          )}
          {onDelete && (
            <Button variant="destructive" size="sm" onClick={onDelete}>
              {tActions("delete")}
            </Button>
          )}
        </div>
      </div>

      {/* Main Content Card */}
      <Card>
        <CardHeader>
          <CardTitle>{t("basicInfo")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-8">
          {/* Basic Information */}
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">{t("carrierCode")}</p>
              <p className="text-sm font-medium">{carrier.carrierCode}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">{t("companyName")}</p>
              <p className="text-sm">{carrier.companyName}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">{t("taxId")}</p>
              <p className="text-sm">{carrier.taxId || "—"}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">{t("vatId")}</p>
              <p className="text-sm">{carrier.vatId || "—"}</p>
            </div>
          </div>

          {/* Address */}
          <Separator />
          <div>
            <h3 className="mb-4 text-sm font-medium">{t("address")}</h3>
            <p className="text-sm">{formatAddress()}</p>
          </div>

          {/* Services */}
          <Separator />
          <div>
            <h3 className="mb-4 text-sm font-medium">{t("services")}</h3>
            {carrier.serviceTypes && carrier.serviceTypes.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {carrier.serviceTypes.map((service) => (
                  <Badge key={service} variant="outline">
                    {tServiceTypes(service)}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">{t("noEntries")}</p>
            )}
          </div>

          {/* Regions */}
          <Separator />
          <div>
            <h3 className="mb-4 text-sm font-medium">{t("regions")}</h3>
            {carrier.regions && carrier.regions.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {carrier.regions.map((region) => (
                  <Badge key={region} variant="secondary">
                    {region}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">{t("noEntries")}</p>
            )}
          </div>

          {/* Primary Contact */}
          {primaryContact && (
            <>
              <Separator />
              <div>
                <h3 className="mb-4 text-sm font-medium">{t("contacts")}</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">{t("primaryContact")}</p>
                    <p className="text-sm font-medium">{primaryContact.name}</p>
                    {primaryContact.role && <p className="text-sm text-muted-foreground">{primaryContact.role}</p>}
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Email / Phone</p>
                    <p className="text-sm">{primaryContact.email}</p>
                    <p className="text-sm">{primaryContact.phone}</p>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Rate Card */}
          {carrier.rateCard && (
            <>
              <Separator />
              <div>
                <h3 className="mb-4 text-sm font-medium">{t("rateCard")}</h3>
                <div className="grid gap-6 sm:grid-cols-3">
                  {carrier.rateCard.perKm !== undefined && (
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">{t("perKm")}</p>
                      <p className="text-sm font-medium">{carrier.rateCard.perKm.toFixed(2)} EUR</p>
                    </div>
                  )}
                  {carrier.rateCard.perHour !== undefined && (
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">{t("perHour")}</p>
                      <p className="text-sm font-medium">{carrier.rateCard.perHour.toFixed(2)} EUR</p>
                    </div>
                  )}
                  {carrier.rateCard.baseRate !== undefined && (
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">{t("baseRate")}</p>
                      <p className="text-sm font-medium">{carrier.rateCard.baseRate.toFixed(2)} EUR</p>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* Insurance */}
          {carrier.insurance && (
            <>
              <Separator />
              <div>
                <h3 className="mb-4 text-sm font-medium">{t("insurance")}</h3>
                <div className="grid gap-6 sm:grid-cols-2">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">{t("coverage")}</p>
                    <p className="text-sm font-medium">
                      {carrier.insurance.liabilityCoverage.toLocaleString()} EUR
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">{t("expiryDate")}</p>
                    <p className="text-sm">
                      {t("expiresOn")} {new Date(carrier.insurance.expiryDate).toLocaleDateString(locale)}
                    </p>
                  </div>
                  {carrier.insurance.provider && (
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">{t("provider")}</p>
                      <p className="text-sm">{carrier.insurance.provider}</p>
                    </div>
                  )}
                  {carrier.insurance.policyNumber && (
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">{t("policyNumber")}</p>
                      <p className="text-sm">{carrier.insurance.policyNumber}</p>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* Qualifications */}
          {carrier.qualifications && carrier.qualifications.length > 0 && (
            <>
              <Separator />
              <div>
                <h3 className="mb-4 text-sm font-medium">{t("qualifications")}</h3>
                <div className="flex flex-wrap gap-2">
                  {carrier.qualifications.map((qual) => (
                    <Badge key={qual} variant="default">
                      {tQualifications(qual)}
                    </Badge>
                  ))}
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Performance & Fleet - Keep as separate components */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CarrierPerformance carrier={carrier} locale={locale} />
        <CarrierFleet carrierId={carrier.id} locale={locale} />
      </div>
    </div>
  );
}
