// ============================================================================
// LocationDetails - Display location information with embedded map
// ============================================================================

"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LocationMap } from "./LocationMap";
import { useRouter } from "next/navigation";
import { MapPin, Phone, Mail, User, Truck, Package, Weight } from "lucide-react";
import { useTranslations } from "next-intl";
import type { Location, LocationType } from "@/types/stammdaten";

// ----------------------------------------------------------------------------
// LocationDetails Component
// ----------------------------------------------------------------------------

interface LocationDetailsProps {
  location: Location;
  locale?: "de" | "en";
}

function LocationTypeBadge({ type, locale = "de" }: { type: LocationType; locale?: "de" | "en" }) {
  const t = useTranslations("stammdaten.locations");

  const variantMap: Record<LocationType, "default" | "secondary" | "outline"> = {
    WAREHOUSE: "default",
    DEPOT: "secondary",
    CUSTOMER: "outline",
    SUPPLIER: "outline",
  };

  return <Badge variant={variantMap[type]}>{t(`types.${type}`)}</Badge>;
}

export function LocationDetails({ location, locale = "de" }: LocationDetailsProps) {
  const router = useRouter();
  const t = useTranslations("stammdaten.locations");

  const fullAddress = `${location.address.street}, ${location.address.postalCode} ${location.address.city}, ${location.address.country}`;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{location.name}</h1>
          <p className="text-muted-foreground">{location.code}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => router.back()}>
            {t("back")}
          </Button>
          <Button onClick={() => router.push(`/${locale}/dashboard/masterdata/locations/${location.id}/edit`)}>
            {t("edit")}
          </Button>
        </div>
      </div>

      {/* Basic Info */}
      <Card>
        <CardHeader>
          <CardTitle>{t("basicInfo")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">{t("code")}</p>
              <p className="font-medium">{location.code}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{t("type")}</p>
              <div className="mt-1">
                <LocationTypeBadge type={location.type} locale={locale} />
              </div>
            </div>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">{t("name")}</p>
            <p className="font-medium">{location.name}</p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">{t("status")}</p>
            <div className="mt-1">
              <Badge variant={location.activeStatus ? "default" : "secondary"}>
                {location.activeStatus ? t("active") : t("inactive")}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Address & Map */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            {t("addressInfo")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="font-medium">{fullAddress}</p>
            {location.address.coordinates && (
              <p className="text-sm text-muted-foreground mt-1">
                {t("coordinates")}: {location.address.coordinates.latitude.toFixed(6)},{" "}
                {location.address.coordinates.longitude.toFixed(6)}
              </p>
            )}
          </div>

          {location.address.coordinates && (
            <LocationMap
              latitude={location.address.coordinates.latitude}
              longitude={location.address.coordinates.longitude}
              address={fullAddress}
              locationName={location.name}
              draggable={false}
              height="400px"
              locale={locale}
            />
          )}
        </CardContent>
      </Card>

      {/* Contact Info */}
      {location.contactInfo && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              {t("contactInfo")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-muted-foreground" />
              <span>{location.contactInfo.name}</span>
            </div>
            {location.contactInfo.phone && (
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <a href={`tel:${location.contactInfo.phone}`} className="hover:underline">
                  {location.contactInfo.phone}
                </a>
              </div>
            )}
            {location.contactInfo.email && (
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <a href={`mailto:${location.contactInfo.email}`} className="hover:underline">
                  {location.contactInfo.email}
                </a>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Capacity Info */}
      {location.capacity && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              {t("capacityInfo")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              {location.capacity.maxVehicles && (
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">{t("maxVehicles")}</p>
                    <p className="font-medium">{location.capacity.maxVehicles}</p>
                  </div>
                </div>
              )}
              {location.capacity.maxPallets && (
                <div className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">{t("maxPallets")}</p>
                    <p className="font-medium">{location.capacity.maxPallets}</p>
                  </div>
                </div>
              )}
              {location.capacity.maxWeight && (
                <div className="flex items-center gap-2">
                  <Weight className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">{t("maxWeight")}</p>
                    <p className="font-medium">{location.capacity.maxWeight} kg</p>
                  </div>
                </div>
              )}
              {location.capacity.maxVolume && (
                <div className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">{t("maxVolume")}</p>
                    <p className="font-medium">{location.capacity.maxVolume} m³</p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
