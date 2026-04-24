// ============================================================================
// LocationForm - Location CRUD form with geocoding
// ============================================================================

"use client";

import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslations } from "next-intl";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LocationMap } from "./LocationMap";
import { useCreateLocation, useUpdateLocation, useGeocodeAddressDirect } from "@/lib/hooks/stammdaten/use-locations";
import { Loader2, MapPin } from "lucide-react";
import type {
  Location,
  CreateLocationRequest,
  UpdateLocationRequest,
  LocationType,
} from "@/types/stammdaten";

// ----------------------------------------------------------------------------
// LocationForm Component
// ----------------------------------------------------------------------------

interface LocationFormProps {
  location?: Location;
  locale?: "de" | "en";
}

type FormData = {
  code: string;
  name: string;
  type: LocationType;
  street: string;
  city: string;
  postalCode: string;
  country: string;
  latitude?: number;
  longitude?: number;
  contactName?: string;
  contactPhone?: string;
  contactEmail?: string;
  maxVehicles?: number;
  maxWeight?: number;
  maxVolume?: number;
  maxPallets?: number;
};

export function LocationForm({ location, locale = "de" }: LocationFormProps) {
  const router = useRouter();
  const t = useTranslations("stammdaten.locations.form");
  const tTypes = useTranslations("stammdaten.locations.types");
  const isEdit = !!location;
  const [geocodeError, setGeocodeError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: location
      ? ({
          code: location.code,
          name: location.name,
          type: location.type,
          street: location.address.street,
          city: location.address.city,
          postalCode: location.address.postalCode,
          country: location.address.country,
          latitude: location.address.coordinates?.latitude,
          longitude: location.address.coordinates?.longitude,
          contactName: location.contactInfo?.name,
          contactPhone: location.contactInfo?.phone,
          contactEmail: location.contactInfo?.email,
          maxVehicles: location.capacity?.maxVehicles,
          maxWeight: location.capacity?.maxWeight,
          maxVolume: location.capacity?.maxVolume,
          maxPallets: location.capacity?.maxPallets,
        } as FormData)
      : ({
          code: "",
          name: "",
          type: "WAREHOUSE" as LocationType,
          street: "",
          city: "",
          postalCode: "",
          country: "Deutschland",
        } as FormData),
  });

  const createMutation = useCreateLocation();
  const updateMutation = useUpdateLocation();
  const geocodeMutation = useGeocodeAddressDirect();

  const type = watch("type");
  const latitude = watch("latitude");
  const longitude = watch("longitude");
  const street = watch("street");
  const city = watch("city");
  const postalCode = watch("postalCode");
  const country = watch("country");
  const isPending = createMutation.isPending || updateMutation.isPending;

  const handleGeocode = async () => {
    setGeocodeError(null);
    try {
      const result = await geocodeMutation.mutateAsync({
        street,
        city,
        postalCode,
        country,
      });
      setValue("latitude", result.latitude);
      setValue("longitude", result.longitude);
    } catch (error) {
      setGeocodeError(t("geocodeError"));
    }
  };

  const handleCoordinatesChange = (lat: number, lng: number) => {
    setValue("latitude", lat);
    setValue("longitude", lng);
  };

  const onSubmit = async (data: FormData) => {
    try {
      const payload = {
        code: data.code,
        name: data.name,
        type: data.type,
        address: {
          street: data.street,
          city: data.city,
          postalCode: data.postalCode,
          country: data.country,
          coordinates:
            data.latitude !== undefined && data.longitude !== undefined
              ? {
                  latitude: data.latitude,
                  longitude: data.longitude,
                }
              : undefined,
        },
        contactInfo:
          data.contactName || data.contactPhone || data.contactEmail
            ? {
                name: data.contactName || "",
                phone: data.contactPhone || "",
                email: data.contactEmail || "",
              }
            : undefined,
        capacity:
          data.maxVehicles || data.maxWeight || data.maxVolume || data.maxPallets
            ? {
                maxVehicles: data.maxVehicles,
                maxWeight: data.maxWeight,
                maxVolume: data.maxVolume,
                maxPallets: data.maxPallets,
              }
            : undefined,
      };

      if (isEdit) {
        await updateMutation.mutateAsync({
          id: location.id,
          data: payload as UpdateLocationRequest,
        });
      } else {
        await createMutation.mutateAsync(payload as CreateLocationRequest);
      }
      router.push(`/${locale}/dashboard/masterdata/locations`);
    } catch (error) {
      console.error("Failed to save location:", error);
    }
  };

  return (
    <form onSubmit={(e) => { void handleSubmit(onSubmit)(e); }} className="space-y-6">
      {/* Basic Info */}
      <Card>
        <CardHeader>
          <CardTitle>{t("basicInfo")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="code">{t("code")}</Label>
              <Input
                id="code"
                {...register("code", { required: true })}
                placeholder="WH-001"
                disabled={isPending}
              />
              {errors.code && <p className="text-sm text-destructive">{t("requiredField")}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">{t("type")}</Label>
              <Select
                value={type}
                onValueChange={(value) => setValue("type", value as LocationType)}
                disabled={isPending}
              >
                <SelectTrigger id="type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="WAREHOUSE">{tTypes("WAREHOUSE")}</SelectItem>
                  <SelectItem value="DEPOT">{tTypes("DEPOT")}</SelectItem>
                  <SelectItem value="CUSTOMER">{tTypes("CUSTOMER")}</SelectItem>
                  <SelectItem value="SUPPLIER">{tTypes("SUPPLIER")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">{t("name")}</Label>
            <Input
              id="name"
              {...register("name", { required: true })}
              placeholder="Hauptlager München"
              disabled={isPending}
            />
            {errors.name && <p className="text-sm text-destructive">{t("requiredField")}</p>}
          </div>
        </CardContent>
      </Card>

      {/* Address */}
      <Card>
        <CardHeader>
          <CardTitle>{t("addressInfo")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="street">{t("street")}</Label>
            <Input
              id="street"
              {...register("street", { required: true })}
              placeholder="Musterstraße 123"
              disabled={isPending}
            />
            {errors.street && <p className="text-sm text-destructive">{t("requiredField")}</p>}
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="postalCode">{t("postalCode")}</Label>
              <Input
                id="postalCode"
                {...register("postalCode", { required: true })}
                placeholder="80331"
                disabled={isPending}
              />
              {errors.postalCode && <p className="text-sm text-destructive">{t("requiredField")}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="city">{t("city")}</Label>
              <Input
                id="city"
                {...register("city", { required: true })}
                placeholder="München"
                disabled={isPending}
              />
              {errors.city && <p className="text-sm text-destructive">{t("requiredField")}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="country">{t("country")}</Label>
              <Input
                id="country"
                {...register("country", { required: true })}
                placeholder="Deutschland"
                disabled={isPending}
              />
              {errors.country && <p className="text-sm text-destructive">{t("requiredField")}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label>{t("coordinates")}</Label>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleGeocode}
                disabled={geocodeMutation.isPending || isPending || !street || !city}
              >
                {geocodeMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t("geocoding")}
                  </>
                ) : (
                  <>
                    <MapPin className="mr-2 h-4 w-4" />
                    {t("geocode")}
                  </>
                )}
              </Button>
              {geocodeError && <p className="text-sm text-destructive self-center">{geocodeError}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="latitude">{t("latitude")}</Label>
              <Input
                id="latitude"
                type="number"
                step="any"
                {...register("latitude", {
                  min: -90,
                  max: 90,
                  valueAsNumber: true,
                })}
                placeholder="48.1351"
                disabled={isPending}
              />
              {errors.latitude && <p className="text-sm text-destructive">{t("invalidCoordinates")}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="longitude">{t("longitude")}</Label>
              <Input
                id="longitude"
                type="number"
                step="any"
                {...register("longitude", {
                  min: -180,
                  max: 180,
                  valueAsNumber: true,
                })}
                placeholder="11.5820"
                disabled={isPending}
              />
              {errors.longitude && <p className="text-sm text-destructive">{t("invalidCoordinates")}</p>}
            </div>
          </div>

          {latitude !== undefined && longitude !== undefined && (
            <LocationMap
              latitude={latitude}
              longitude={longitude}
              address={`${street}, ${postalCode} ${city}, ${country}`}
              locationName={watch("name")}
              onCoordinatesChange={handleCoordinatesChange}
              draggable
              height="300px"
              locale={locale}
            />
          )}
        </CardContent>
      </Card>

      {/* Contact Info */}
      <Card>
        <CardHeader>
          <CardTitle>{t("contactInfo")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="contactName">{t("contactName")}</Label>
            <Input
              id="contactName"
              {...register("contactName")}
              placeholder="Max Mustermann"
              disabled={isPending}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="contactPhone">{t("contactPhone")}</Label>
              <Input
                id="contactPhone"
                {...register("contactPhone")}
                placeholder="+49 89 12345678"
                disabled={isPending}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contactEmail">{t("contactEmail")}</Label>
              <Input
                id="contactEmail"
                type="email"
                {...register("contactEmail")}
                placeholder="kontakt@beispiel.de"
                disabled={isPending}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Capacity */}
      <Card>
        <CardHeader>
          <CardTitle>{t("capacityInfo")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="maxVehicles">{t("maxVehicles")}</Label>
              <Input
                id="maxVehicles"
                type="number"
                {...register("maxVehicles", { valueAsNumber: true })}
                placeholder="50"
                disabled={isPending}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="maxPallets">{t("maxPallets")}</Label>
              <Input
                id="maxPallets"
                type="number"
                {...register("maxPallets", { valueAsNumber: true })}
                placeholder="1000"
                disabled={isPending}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="maxWeight">{t("maxWeight")}</Label>
              <Input
                id="maxWeight"
                type="number"
                {...register("maxWeight", { valueAsNumber: true })}
                placeholder="25000"
                disabled={isPending}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="maxVolume">{t("maxVolume")}</Label>
              <Input
                id="maxVolume"
                type="number"
                step="0.1"
                {...register("maxVolume", { valueAsNumber: true })}
                placeholder="500"
                disabled={isPending}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-end gap-4">
        <Button type="button" variant="outline" onClick={() => router.back()} disabled={isPending}>
          {t("cancel")}
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? (isEdit ? t("updating") : t("creating")) : t("save")}
        </Button>
      </div>
    </form>
  );
}
