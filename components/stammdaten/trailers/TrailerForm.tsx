// ============================================================================
// Trailer Form Component - Stammdaten
// ============================================================================

"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Textarea } from "@/components/ui/textarea";
import { X } from "lucide-react";
import { createTrailerSchema } from "@/lib/validations/api";
import { useFormPersistence } from "@/lib/hooks/use-form-persistence";
import type { z } from "zod";
import type { CreateTrailerRequest, UpdateTrailerRequest, TrailerResponse } from "@/types/stammdaten";

type TrailerFormData = z.infer<typeof createTrailerSchema>;

interface TrailerFormProps {
  onSubmit: (data: CreateTrailerRequest | UpdateTrailerRequest) => void;
  onCancel: () => void;
  initialData?: TrailerResponse;
  isSubmitting?: boolean;
  mode?: "create" | "edit";
}

export function TrailerForm({
  onSubmit,
  onCancel,
  initialData,
  isSubmitting = false,
  mode = "create",
}: TrailerFormProps) {
  const t = useTranslations("stammdaten.trailers.form");
  const [showDraftBanner, setShowDraftBanner] = useState(false);

  // TODO: Get actual companyId from auth context
  const defaultCompanyId = "00000000-0000-0000-0000-000000000001";

  const form = useForm<any>({
    resolver: zodResolver(createTrailerSchema) as any,
    defaultValues: initialData
      ? {
          licensePlate: initialData.licensePlate,
          trailerType: initialData.trailerType,
          maxWeightKg: initialData.maxWeightKg,
          maxVolumeM3: initialData.maxVolumeM3,
          innerLengthCm: initialData.innerLengthCm,
          innerWidthCm: initialData.innerWidthCm,
          innerHeightCm: initialData.innerHeightCm,
          couplingType: initialData.couplingType,
          axleCount: initialData.axleCount,
          axleConfiguration: initialData.axleConfiguration,
          manufacturer: initialData.manufacturer,
          model: initialData.model,
          yearOfManufacture: initialData.yearOfManufacture,
          vin: initialData.vin,
          registrationExpiry: initialData.registrationExpiry,
          technicalInspectionExpiry: initialData.technicalInspectionExpiry,
          notes: initialData.notes,
          externalTrailerId: initialData.externalTrailerId,
          specifications: initialData.specifications || {},
        }
      : {
          licensePlate: "",
          trailerType: "BOX_TRAILER",
          maxWeightKg: 0,
          maxVolumeM3: 0,
          axleCount: 2,
          companyId: defaultCompanyId,
          specifications: {
            hasRefrigeration: false,
            hasTailLift: false,
            hasSideLoading: false,
            hasRearDoors: true,
            isHazmatCertified: false,
            isFoodGrade: false,
            haccpCertified: false,
            isPharmaCertified: false,
            gdpCompliant: false,
            hasGpsTracking: false,
            hasTelematics: false,
            hasSecuritySeals: false,
            hasCargoSensors: false,
            hasTemperatureLogging: false,
            hasDoorSensors: false,
            hasLashingRails: false,
            hasCertifiedLoadBars: false,
            hasAntiSlipMats: false,
            requiresSpecialPermit: false,
          },
        },
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = form;

  // Form persistence - only for create mode
  const { hasCache, clearCache, wasRestored } = useFormPersistence(
    form,
    mode === "create" ? "trailer-form-draft" : null,
    {
      exclude: ["companyId"],
      debounceMs: 1000,
      maxAgeHours: 24,
    }
  );

  // Show notification when draft is restored
  useEffect(() => {
    if (wasRestored && mode === "create") {
      setShowDraftBanner(true);
      toast.info(t("draft.restored"), {
        description: t("draft.restoredDescription"),
        duration: 5000,
      });
    }
  }, [wasRestored, mode, t]);

  // Auto-calculate LDM from dimensions
  useEffect(() => {
    const lengthCm = watch("innerLengthCm");
    if (lengthCm) {
      const ldm = lengthCm / 100; // Convert cm to meters
      setValue("specifications.loadingMeters", ldm);
    }
  }, [watch("innerLengthCm"), setValue, watch]);

  // Auto-determine coupling type from trailer type
  useEffect(() => {
    const trailerType = watch("trailerType");
    const currentCouplingType = watch("couplingType");
    if (trailerType && (!currentCouplingType || currentCouplingType === "")) {
      const couplingMap: Record<string, string> = {
        SEMI_TRAILER: "FIFTH_WHEEL",
        FULL_TRAILER: "DRAWBAR",
        CENTER_AXLE_TRAILER: "BALL_HITCH",
        CURTAINSIDER: "FIFTH_WHEEL",
        BOX_TRAILER: "FIFTH_WHEEL",
        FLATBED: "FIFTH_WHEEL",
        REFRIGERATED: "FIFTH_WHEEL",
        TANKER: "FIFTH_WHEEL",
        SILO_TRAILER: "FIFTH_WHEEL",
        LOW_LOADER: "FIFTH_WHEEL",
        CONTAINER_CHASSIS: "FIFTH_WHEEL",
        SWAP_BODY_TRAILER: "FIFTH_WHEEL",
        MEGA_TRAILER: "FIFTH_WHEEL",
        DOUBLE_DECK: "FIFTH_WHEEL",
        WALKING_FLOOR: "FIFTH_WHEEL",
      };
      setValue("couplingType", couplingMap[trailerType] || "FIFTH_WHEEL");
    }
  }, [watch("trailerType"), watch, setValue]);

  const handleFormSubmit = (data: TrailerFormData) => {
    // Build the request object matching backend DTOs
    const submitData: any = {
      licensePlate: data.licensePlate,
      trailerType: data.trailerType as any,
      maxWeightKg: data.maxWeightKg,
      ...(data.maxVolumeM3 !== undefined && { maxVolumeM3: data.maxVolumeM3 }),
      ...(data.innerLengthCm !== undefined && { innerLengthCm: data.innerLengthCm }),
      ...(data.innerWidthCm !== undefined && { innerWidthCm: data.innerWidthCm }),
      ...(data.innerHeightCm !== undefined && { innerHeightCm: data.innerHeightCm }),
      ...(data.couplingType && { couplingType: data.couplingType as any }),
      ...(data.axleCount !== undefined && { axleCount: data.axleCount }),
      ...(data.axleConfiguration && { axleConfiguration: data.axleConfiguration }),
      ...(data.manufacturer && { manufacturer: data.manufacturer }),
      ...(data.model && { model: data.model }),
      ...(data.yearOfManufacture !== undefined && { yearOfManufacture: data.yearOfManufacture }),
      ...(data.vin && data.vin !== "" && { vin: data.vin }),
      ...(mode === "create" && { companyId: defaultCompanyId }),
      ...(data.depotId && { depotId: data.depotId }),
      ...(data.registrationExpiry && { registrationExpiry: data.registrationExpiry }),
      ...(data.technicalInspectionExpiry && { technicalInspectionExpiry: data.technicalInspectionExpiry }),
      ...(data.notes && { notes: data.notes }),
      ...(data.externalTrailerId && { externalTrailerId: data.externalTrailerId }),
      ...(data.specifications && { specifications: data.specifications }),
    };

    // Clear cache on successful submission
    if (mode === "create") {
      clearCache();
    }

    onSubmit(submitData);
  };

  const handleClearDraft = () => {
    clearCache();
    setShowDraftBanner(false);
    toast.success(t("draft.cleared"), {
      description: t("draft.clearedDescription"),
    });
  };

  const trailerType = watch("trailerType");
  const vinValue = watch("vin");
  const hasRefrigeration = watch("specifications.hasRefrigeration");

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* Draft Restored Banner */}
      {showDraftBanner && mode === "create" && (
        <Alert className="border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950">
          <AlertDescription className="flex items-center justify-between">
            <span className="text-sm text-blue-900 dark:text-blue-100">
              {t("draft.restored")} – {t("draft.restoredDescription")}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowDraftBanner(false)}
              className="h-6 w-6 p-0 text-blue-900 hover:bg-blue-100 dark:text-blue-100 dark:hover:bg-blue-900"
            >
              <X className="h-4 w-4" />
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Step 1: Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle>{t("sections.basic")}</CardTitle>
          <CardDescription>{t("sections.basicDescription")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="licensePlate">
                {t("fields.licensePlate")} <span className="text-red-500">*</span>
              </Label>
              <Input
                id="licensePlate"
                {...register("licensePlate")}
                placeholder="B-FC 1234"
                disabled={isSubmitting}
              />
              {errors.licensePlate && (
                <p className="text-sm text-red-500">{String(errors.licensePlate.message)}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="trailerType">
                {t("fields.trailerType")} <span className="text-red-500">*</span>
              </Label>
              <Select
                value={trailerType || "BOX_TRAILER"}
                onValueChange={(value) => setValue("trailerType", value, { shouldValidate: true })}
                disabled={isSubmitting}
              >
                <SelectTrigger id="trailerType">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="SEMI_TRAILER">Semi-Trailer / Sattelauflieger</SelectItem>
                  <SelectItem value="FULL_TRAILER">Full Trailer / Anhänger</SelectItem>
                  <SelectItem value="CENTER_AXLE_TRAILER">Center Axle / Zentralachsanhänger</SelectItem>
                  <SelectItem value="CURTAINSIDER">Curtainsider / Planenauflieger</SelectItem>
                  <SelectItem value="BOX_TRAILER">Box Trailer / Kofferauflieger</SelectItem>
                  <SelectItem value="FLATBED">Flatbed / Pritsche</SelectItem>
                  <SelectItem value="REFRIGERATED">Refrigerated / Kühlauflieger</SelectItem>
                  <SelectItem value="TANKER">Tanker / Tankauflieger</SelectItem>
                  <SelectItem value="SILO_TRAILER">Silo Trailer / Siloauflieger</SelectItem>
                  <SelectItem value="LOW_LOADER">Low Loader / Tieflader</SelectItem>
                  <SelectItem value="CONTAINER_CHASSIS">Container Chassis</SelectItem>
                  <SelectItem value="SWAP_BODY_TRAILER">Swap Body / Wechselbrücke</SelectItem>
                  <SelectItem value="MEGA_TRAILER">Mega Trailer</SelectItem>
                  <SelectItem value="DOUBLE_DECK">Double Deck / Doppelstock</SelectItem>
                  <SelectItem value="WALKING_FLOOR">Walking Floor / Schubboden</SelectItem>
                </SelectContent>
              </Select>
              {errors.trailerType && (
                <p className="text-sm text-red-500">{String(errors.trailerType.message)}</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="manufacturer">{t("fields.manufacturer")}</Label>
              <Input
                id="manufacturer"
                {...register("manufacturer")}
                placeholder="Schmitz Cargobull"
                disabled={isSubmitting}
              />
              {errors.manufacturer && (
                <p className="text-sm text-red-500">{String(errors.manufacturer.message)}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="model">{t("fields.model")}</Label>
              <Input
                id="model"
                {...register("model")}
                placeholder="S.KO COOL"
                disabled={isSubmitting}
              />
              {errors.model && <p className="text-sm text-red-500">{String(errors.model.message)}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="yearOfManufacture">{t("fields.year")}</Label>
              <Input
                id="yearOfManufacture"
                type="number"
                {...register("yearOfManufacture", { valueAsNumber: true })}
                placeholder={new Date().getFullYear().toString()}
                disabled={isSubmitting}
              />
              {errors.yearOfManufacture && (
                <p className="text-sm text-red-500">{String(errors.yearOfManufacture.message)}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="vin">
              {t("fields.vin")}
              <span className="text-xs text-muted-foreground ml-2">(Optional - 17 characters)</span>
            </Label>
            <Input
              id="vin"
              {...register("vin")}
              placeholder="WKE0000000L123456"
              maxLength={17}
              disabled={isSubmitting}
            />
            {vinValue && vinValue.length > 0 && vinValue.length < 17 && (
              <p className="text-sm text-amber-600">
                {vinValue.length}/17 characters - VIN must be exactly 17 characters
              </p>
            )}
            {errors.vin && <p className="text-sm text-red-500">{String(errors.vin.message)}</p>}
          </div>
        </CardContent>
      </Card>

      {/* Step 2: Specifications (Dimensions, Weight, Axles) */}
      <Card>
        <CardHeader>
          <CardTitle>{t("sections.specifications")}</CardTitle>
          <CardDescription>{t("sections.specificationsDescription")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="maxWeightKg">
                {t("fields.maxWeightKg")} <span className="text-red-500">*</span>
              </Label>
              <Input
                id="maxWeightKg"
                type="number"
                step="1"
                {...register("maxWeightKg", { valueAsNumber: true })}
                placeholder="24000"
                disabled={isSubmitting}
              />
              {errors.maxWeightKg && (
                <p className="text-sm text-red-500">{String(errors.maxWeightKg.message)}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="maxVolumeM3">{t("fields.maxVolumeM3")}</Label>
              <Input
                id="maxVolumeM3"
                type="number"
                step="0.1"
                {...register("maxVolumeM3", { valueAsNumber: true })}
                placeholder="90"
                disabled={isSubmitting}
              />
              {errors.maxVolumeM3 && (
                <p className="text-sm text-red-500">{String(errors.maxVolumeM3.message)}</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="innerLengthCm">{t("fields.innerLengthCm")}</Label>
              <Input
                id="innerLengthCm"
                type="number"
                {...register("innerLengthCm", { valueAsNumber: true })}
                placeholder="1360"
                disabled={isSubmitting}
              />
              {errors.innerLengthCm && (
                <p className="text-sm text-red-500">{String(errors.innerLengthCm.message)}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="innerWidthCm">{t("fields.innerWidthCm")}</Label>
              <Input
                id="innerWidthCm"
                type="number"
                {...register("innerWidthCm", { valueAsNumber: true })}
                placeholder="248"
                disabled={isSubmitting}
              />
              {errors.innerWidthCm && (
                <p className="text-sm text-red-500">{String(errors.innerWidthCm.message)}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="innerHeightCm">{t("fields.innerHeightCm")}</Label>
              <Input
                id="innerHeightCm"
                type="number"
                {...register("innerHeightCm", { valueAsNumber: true })}
                placeholder="270"
                disabled={isSubmitting}
              />
              {errors.innerHeightCm && (
                <p className="text-sm text-red-500">{String(errors.innerHeightCm.message)}</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="axleCount">{t("fields.axleCount")}</Label>
              <Input
                id="axleCount"
                type="number"
                {...register("axleCount", { valueAsNumber: true })}
                placeholder="2"
                disabled={isSubmitting}
              />
              {errors.axleCount && (
                <p className="text-sm text-red-500">{String(errors.axleCount.message)}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="couplingType">{t("fields.couplingType")}</Label>
              <Select
                value={watch("couplingType") || ""}
                onValueChange={(value) => setValue("couplingType", value, { shouldValidate: true })}
                disabled={isSubmitting}
              >
                <SelectTrigger id="couplingType">
                  <SelectValue placeholder="Auto-determined" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="FIFTH_WHEEL">Fifth Wheel / Sattelkupplung</SelectItem>
                  <SelectItem value="BALL_HITCH">Ball Hitch / Kugelkopfkupplung</SelectItem>
                  <SelectItem value="DRAWBAR">Drawbar / Deichselkupplung</SelectItem>
                  <SelectItem value="PINTLE_HOOK">Pintle Hook / Bolzenkupplung</SelectItem>
                  <SelectItem value="AUTOMATIC_COUPLING">Automatic / Automatikkupplung</SelectItem>
                </SelectContent>
              </Select>
              {errors.couplingType && (
                <p className="text-sm text-red-500">{String(errors.couplingType.message)}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Step 3: Features & Certifications */}
      <Card>
        <CardHeader>
          <CardTitle>{t("sections.features")}</CardTitle>
          <CardDescription>{t("sections.featuresDescription")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Temperature Control */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium">{t("sections.temperatureControl")}</h4>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="hasRefrigeration"
                checked={hasRefrigeration}
                onCheckedChange={(checked) =>
                  setValue("specifications.hasRefrigeration", checked as boolean)
                }
                disabled={isSubmitting}
              />
              <Label htmlFor="hasRefrigeration" className="cursor-pointer">
                {t("fields.hasRefrigeration")}
              </Label>
            </div>
            {hasRefrigeration && (
              <div className="grid gap-4 sm:grid-cols-2 ml-6">
                <div className="space-y-2">
                  <Label htmlFor="minTemperatureCelsius">{t("fields.minTemperatureCelsius")}</Label>
                  <Input
                    id="minTemperatureCelsius"
                    type="number"
                    {...register("specifications.minTemperatureCelsius", { valueAsNumber: true })}
                    placeholder="-20"
                    disabled={isSubmitting}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="maxTemperatureCelsius">{t("fields.maxTemperatureCelsius")}</Label>
                  <Input
                    id="maxTemperatureCelsius"
                    type="number"
                    {...register("specifications.maxTemperatureCelsius", { valueAsNumber: true })}
                    placeholder="20"
                    disabled={isSubmitting}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Loading Equipment */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium">{t("sections.loadingEquipment")}</h4>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="hasTailLift"
                  checked={watch("specifications.hasTailLift")}
                  onCheckedChange={(checked) =>
                    setValue("specifications.hasTailLift", checked as boolean)
                  }
                  disabled={isSubmitting}
                />
                <Label htmlFor="hasTailLift" className="cursor-pointer">
                  {t("fields.hasTailLift")}
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="hasSideLoading"
                  checked={watch("specifications.hasSideLoading")}
                  onCheckedChange={(checked) =>
                    setValue("specifications.hasSideLoading", checked as boolean)
                  }
                  disabled={isSubmitting}
                />
                <Label htmlFor="hasSideLoading" className="cursor-pointer">
                  {t("fields.hasSideLoading")}
                </Label>
              </div>
            </div>
          </div>

          {/* Certifications */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium">{t("sections.certifications")}</h4>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="isHazmatCertified"
                  checked={watch("specifications.isHazmatCertified")}
                  onCheckedChange={(checked) =>
                    setValue("specifications.isHazmatCertified", checked as boolean)
                  }
                  disabled={isSubmitting}
                />
                <Label htmlFor="isHazmatCertified" className="cursor-pointer">
                  {t("fields.isHazmatCertified")}
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="isFoodGrade"
                  checked={watch("specifications.isFoodGrade")}
                  onCheckedChange={(checked) =>
                    setValue("specifications.isFoodGrade", checked as boolean)
                  }
                  disabled={isSubmitting}
                />
                <Label htmlFor="isFoodGrade" className="cursor-pointer">
                  {t("fields.isFoodGrade")}
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="haccpCertified"
                  checked={watch("specifications.haccpCertified")}
                  onCheckedChange={(checked) =>
                    setValue("specifications.haccpCertified", checked as boolean)
                  }
                  disabled={isSubmitting}
                />
                <Label htmlFor="haccpCertified" className="cursor-pointer">
                  {t("fields.haccpCertified")}
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="gdpCompliant"
                  checked={watch("specifications.gdpCompliant")}
                  onCheckedChange={(checked) =>
                    setValue("specifications.gdpCompliant", checked as boolean)
                  }
                  disabled={isSubmitting}
                />
                <Label htmlFor="gdpCompliant" className="cursor-pointer">
                  {t("fields.gdpCompliant")}
                </Label>
              </div>
            </div>
          </div>

          {/* Security & Tracking */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium">{t("sections.securityTracking")}</h4>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="hasGpsTracking"
                  checked={watch("specifications.hasGpsTracking")}
                  onCheckedChange={(checked) =>
                    setValue("specifications.hasGpsTracking", checked as boolean)
                  }
                  disabled={isSubmitting}
                />
                <Label htmlFor="hasGpsTracking" className="cursor-pointer">
                  {t("fields.hasGpsTracking")}
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="hasTelematics"
                  checked={watch("specifications.hasTelematics")}
                  onCheckedChange={(checked) =>
                    setValue("specifications.hasTelematics", checked as boolean)
                  }
                  disabled={isSubmitting}
                />
                <Label htmlFor="hasTelematics" className="cursor-pointer">
                  {t("fields.hasTelematics")}
                </Label>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Step 4: Documentation & Compliance */}
      <Card>
        <CardHeader>
          <CardTitle>{t("sections.documentation")}</CardTitle>
          <CardDescription>{t("sections.documentationDescription")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="registrationExpiry">{t("fields.registrationExpiry")}</Label>
              <Input
                id="registrationExpiry"
                type="date"
                {...register("registrationExpiry")}
                disabled={isSubmitting}
              />
              {errors.registrationExpiry && (
                <p className="text-sm text-red-500">{String(errors.registrationExpiry.message)}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="technicalInspectionExpiry">{t("fields.technicalInspectionExpiry")}</Label>
              <Input
                id="technicalInspectionExpiry"
                type="date"
                {...register("technicalInspectionExpiry")}
                disabled={isSubmitting}
              />
              {errors.technicalInspectionExpiry && (
                <p className="text-sm text-red-500">{String(errors.technicalInspectionExpiry.message)}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="externalTrailerId">{t("fields.externalTrailerId")}</Label>
            <Input
              id="externalTrailerId"
              {...register("externalTrailerId")}
              placeholder="EXT-12345"
              disabled={isSubmitting}
            />
            {errors.externalTrailerId && (
              <p className="text-sm text-red-500">{String(errors.externalTrailerId.message)}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">{t("fields.notes")}</Label>
            <Textarea
              id="notes"
              {...register("notes")}
              placeholder={t("fields.notesPlaceholder")}
              rows={4}
              disabled={isSubmitting}
            />
            {errors.notes && <p className="text-sm text-red-500">{String(errors.notes.message)}</p>}
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex items-center justify-between gap-4">
        <div>
          {hasCache && mode === "create" && (
            <Button
              type="button"
              variant="ghost"
              onClick={handleClearDraft}
              disabled={isSubmitting}
              className="text-muted-foreground"
            >
              {t("draft.clearButton")}
            </Button>
          )}
        </div>
        <div className="flex gap-4">
          <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
            {t("actions.cancel")}
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? t("actions.saving")
              : mode === "create"
              ? t("actions.create")
              : t("actions.save")}
          </Button>
        </div>
      </div>
    </form>
  );
}
