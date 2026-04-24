// ============================================================================
// Vehicle Form Component - Stammdaten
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { X } from "lucide-react";
import { createVehicleSchema } from "@/lib/validations/api";
import { useFormPersistence } from "@/lib/hooks/use-form-persistence";
import type { z } from "zod";
import type { CreateVehicleRequest, UpdateVehicleRequest } from "@/types/stammdaten";

type VehicleFormData = z.infer<typeof createVehicleSchema>;

interface VehicleFormProps {
  onSubmit: (data: CreateVehicleRequest | UpdateVehicleRequest) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
  mode?: "create" | "edit";
  vehicle?: any; // Existing vehicle data for edit mode
}

export function VehicleForm({
  onSubmit,
  onCancel,
  isSubmitting = false,
  mode = "create",
  vehicle,
}: VehicleFormProps) {
  const t = useTranslations("stammdaten.vehicles.form");
  const [showDraftBanner, setShowDraftBanner] = useState(false);

  // TODO: Get actual companyId from auth context
  const defaultCompanyId = "00000000-0000-0000-0000-000000000001";

  const form = useForm<any>({
    resolver: zodResolver(createVehicleSchema) as any,
    defaultValues: mode === "edit" && vehicle ? {
      licensePlate: vehicle.licensePlate || "",
      make: vehicle.make || "",
      model: vehicle.model || "",
      vehicleType: vehicle.vehicleType || "TRUCK",
      maxWeightKg: vehicle.maxWeightKg || 0,
      maxVolumeM3: vehicle.maxVolumeM3 || 0,
      companyId: vehicle.companyId || defaultCompanyId,
      year: vehicle.year || new Date().getFullYear(),
      vin: vehicle.vin || "",
      mileage: vehicle.mileage || 0,
      fuelType: vehicle.fuelType || undefined,
      fuelCapacity: vehicle.fuelCapacity || undefined,
      externalLengthCm: vehicle.externalLengthCm || undefined,
      externalWidthCm: vehicle.externalWidthCm || undefined,
      externalHeightCm: vehicle.externalHeightCm || undefined,
      grossVehicleWeightKg: vehicle.grossVehicleWeightKg || undefined,
      payloadCapacityKg: vehicle.payloadCapacityKg || undefined,
      axleCount: vehicle.axleCount || undefined,
      emissionClass: vehicle.emissionClass || undefined,
      tollClass: vehicle.tollClass || undefined,
      isAdrCapable: vehicle.isAdrCapable || false,
      hasTailLift: vehicle.hasTailLift || false,
      hasRefrigeration: vehicle.hasRefrigeration || false,
      palletCapacity: vehicle.palletCapacity || undefined,
      loadingMeters: vehicle.loadingMeters || undefined,
      loadingSide: vehicle.loadingSide || undefined,
      couplingType: vehicle.couplingType || undefined,
      insuranceExpiry: vehicle.insuranceExpiry || undefined,
      inspectionExpiry: vehicle.inspectionExpiry || undefined,
      status: vehicle.status || "ACTIVE",
      isActive: vehicle.isActive !== undefined ? vehicle.isActive : true,
      depotId: vehicle.depotId || undefined,
      specialNotes: vehicle.specialNotes || undefined,
      externalVehicleId: vehicle.externalVehicleId || undefined,
      driverNotes: vehicle.driverNotes || undefined,
    } : {
      licensePlate: "",
      make: "",
      model: "",
      vehicleType: "TRUCK",
      maxWeightKg: 0,
      maxVolumeM3: 0,
      companyId: defaultCompanyId,
      year: new Date().getFullYear(),
      vin: "",
      mileage: 0,
      isActive: true,
      status: "ACTIVE",
    },
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = form;

  // Form persistence - exclude companyId (set from auth context)
  const { hasCache, clearCache, wasRestored } = useFormPersistence(
    form,
    "vehicle-form-draft",
    {
      exclude: ["companyId"],
      debounceMs: 1000,
      maxAgeHours: 24,
    }
  );

  // Show notification when draft is restored
  useEffect(() => {
    if (wasRestored) {
      setShowDraftBanner(true);
      toast.info(t("draft.restored"), {
        description: t("draft.restoredDescription"),
        duration: 5000,
      });
    }
  }, [wasRestored, t]);

  const handleFormSubmit = (data: VehicleFormData) => {
    // Helper function to filter out NaN values and convert them to undefined
    const cleanNumber = (value: any) => {
      if (typeof value === "number" && !isNaN(value)) return value;
      return undefined;
    };

    // Convert empty VIN string to undefined for backend
    // Filter out undefined optional fields to match CreateVehicleRequest exactly
    const submitData: CreateVehicleRequest = {
      licensePlate: data.licensePlate,
      make: data.make,
      model: data.model,
      vehicleType: data.vehicleType as any, // Backend expects enum
      maxWeightKg: data.maxWeightKg,
      maxVolumeM3: data.maxVolumeM3,
      companyId: data.companyId,
      ...(cleanNumber(data.year) !== undefined && { year: cleanNumber(data.year)! }),
      ...(data.vin && data.vin !== "" && { vin: data.vin }),
      ...(data.fuelType && { fuelType: data.fuelType }),
      ...(cleanNumber(data.fuelCapacity) !== undefined && { fuelCapacity: cleanNumber(data.fuelCapacity)! }),
      ...(cleanNumber(data.externalLengthCm) !== undefined && { externalLengthCm: cleanNumber(data.externalLengthCm)! }),
      ...(cleanNumber(data.externalWidthCm) !== undefined && { externalWidthCm: cleanNumber(data.externalWidthCm)! }),
      ...(cleanNumber(data.externalHeightCm) !== undefined && { externalHeightCm: cleanNumber(data.externalHeightCm)! }),
      ...(cleanNumber(data.grossVehicleWeightKg) !== undefined && { grossVehicleWeightKg: cleanNumber(data.grossVehicleWeightKg)! }),
      ...(cleanNumber(data.payloadCapacityKg) !== undefined && { payloadCapacityKg: cleanNumber(data.payloadCapacityKg)! }),
      ...(cleanNumber(data.axleCount) !== undefined && { axleCount: cleanNumber(data.axleCount)! }),
      ...(data.emissionClass && { emissionClass: data.emissionClass }),
      ...(data.tollClass && { tollClass: data.tollClass }),
      ...(data.isAdrCapable !== undefined && { isAdrCapable: data.isAdrCapable }),
      ...(data.hasTailLift !== undefined && { hasTailLift: data.hasTailLift }),
      ...(data.hasRefrigeration !== undefined && { hasRefrigeration: data.hasRefrigeration }),
      ...(cleanNumber(data.palletCapacity) !== undefined && { palletCapacity: cleanNumber(data.palletCapacity)! }),
      ...(cleanNumber(data.loadingMeters) !== undefined && { loadingMeters: cleanNumber(data.loadingMeters)! }),
      ...(data.loadingSide && { loadingSide: data.loadingSide }),
      ...(data.couplingType && { couplingType: data.couplingType }),
      ...(cleanNumber(data.mileage) !== undefined && { mileage: cleanNumber(data.mileage)! }),
      ...(data.insuranceExpiry && { insuranceExpiry: data.insuranceExpiry }),
      ...(data.inspectionExpiry && { inspectionExpiry: data.inspectionExpiry }),
      ...(data.status && { status: data.status }),
      ...(data.isActive !== undefined && { isActive: data.isActive }),
      ...(data.depotId && { depotId: data.depotId }),
      ...(data.specialNotes && { specialNotes: data.specialNotes }),
      ...(data.externalVehicleId && { externalVehicleId: data.externalVehicleId }),
      ...(data.driverNotes && { driverNotes: data.driverNotes }),
    };

    // Clear cache on successful submission
    clearCache();

    onSubmit(submitData);
  };

  const handleClearDraft = () => {
    clearCache();
    setShowDraftBanner(false);
    toast.success(t("draft.cleared"), {
      description: t("draft.clearedDescription"),
    });
  };

  const vehicleType = watch("vehicleType");
  const vinValue = watch("vin");

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* Draft Restored Banner */}
      {showDraftBanner && (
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

      {/* Basic Information */}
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
                <p className="text-sm text-red-500">{errors.licensePlate.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="vehicleType">
                {t("fields.vehicleType")} <span className="text-red-500">*</span>
              </Label>
              <Select
                value={vehicleType || "TRUCK"}
                onValueChange={(value) => setValue("vehicleType", value ?? "TRUCK", { shouldValidate: true })}
                disabled={isSubmitting}
              >
                <SelectTrigger id="vehicleType">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="TRUCK">Truck</SelectItem>
                  <SelectItem value="VAN">Van</SelectItem>
                  <SelectItem value="CAR">Car</SelectItem>
                  <SelectItem value="TRAILER">Trailer</SelectItem>
                  <SelectItem value="SEMI_TRAILER">Semi-Trailer</SelectItem>
                  <SelectItem value="FLATBED">Flatbed</SelectItem>
                  <SelectItem value="REFRIGERATED_TRUCK">Refrigerated Truck</SelectItem>
                  <SelectItem value="TANKER">Tanker</SelectItem>
                  <SelectItem value="BOX_TRUCK">Box Truck</SelectItem>
                </SelectContent>
              </Select>
              {errors.vehicleType && (
                <p className="text-sm text-red-500">{errors.vehicleType.message}</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="make">
                {t("fields.make")} <span className="text-red-500">*</span>
              </Label>
              <Input
                id="make"
                {...register("make")}
                placeholder="Mercedes-Benz"
                disabled={isSubmitting}
              />
              {errors.make && <p className="text-sm text-red-500">{errors.make.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="model">
                {t("fields.model")} <span className="text-red-500">*</span>
              </Label>
              <Input
                id="model"
                {...register("model")}
                placeholder="Actros"
                disabled={isSubmitting}
              />
              {errors.model && <p className="text-sm text-red-500">{errors.model.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="year">{t("fields.year")}</Label>
              <Input
                id="year"
                type="number"
                {...register("year", { valueAsNumber: true })}
                placeholder={new Date().getFullYear().toString()}
                disabled={isSubmitting}
              />
              {errors.year && <p className="text-sm text-red-500">{errors.year.message}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="vin">
              {t("fields.vin")}
              <span className="text-xs text-muted-foreground ml-2">
                (Optional - must be exactly 17 characters if provided)
              </span>
            </Label>
            <Input
              id="vin"
              {...register("vin")}
              placeholder="WDB9630261L123456"
              maxLength={17}
              disabled={isSubmitting}
            />
            {vinValue && vinValue.length > 0 && vinValue.length < 17 && (
              <p className="text-sm text-amber-600">
                {vinValue.length}/17 characters - VIN must be exactly 17 characters
              </p>
            )}
            {errors.vin && <p className="text-sm text-red-500">{errors.vin.message}</p>}
          </div>
        </CardContent>
      </Card>

      {/* Capacity */}
      <Card>
        <CardHeader>
          <CardTitle>{t("sections.capacity")}</CardTitle>
          <CardDescription>{t("sections.capacityDescription")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="maxWeightKg">
                Max Weight (kg) <span className="text-red-500">*</span>
              </Label>
              <Input
                id="maxWeightKg"
                type="number"
                step="0.01"
                {...register("maxWeightKg", { valueAsNumber: true })}
                placeholder="24000"
                disabled={isSubmitting}
              />
              {errors.maxWeightKg && (
                <p className="text-sm text-red-500">{errors.maxWeightKg.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="maxVolumeM3">
                Max Volume (m³) <span className="text-red-500">*</span>
              </Label>
              <Input
                id="maxVolumeM3"
                type="number"
                step="0.01"
                {...register("maxVolumeM3", { valueAsNumber: true })}
                placeholder="90"
                disabled={isSubmitting}
              />
              {errors.maxVolumeM3 && (
                <p className="text-sm text-red-500">{errors.maxVolumeM3.message}</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="palletCapacity">Pallet Capacity</Label>
              <Input
                id="palletCapacity"
                type="number"
                {...register("palletCapacity", { valueAsNumber: true })}
                placeholder="33"
                disabled={isSubmitting}
              />
              {errors.palletCapacity && (
                <p className="text-sm text-red-500">{errors.palletCapacity.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="loadingMeters">Loading Meters</Label>
              <Input
                id="loadingMeters"
                type="number"
                step="0.01"
                {...register("loadingMeters", { valueAsNumber: true })}
                placeholder="13.6"
                disabled={isSubmitting}
              />
              {errors.loadingMeters && (
                <p className="text-sm text-red-500">{errors.loadingMeters.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="mileage">Mileage (km)</Label>
              <Input
                id="mileage"
                type="number"
                {...register("mileage", { valueAsNumber: true })}
                placeholder="0"
                disabled={isSubmitting}
              />
              {errors.mileage && <p className="text-sm text-red-500">{errors.mileage.message}</p>}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Optional Details */}
      <Card>
        <CardHeader>
          <CardTitle>Optional Details</CardTitle>
          <CardDescription>Additional vehicle information and specifications</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="fuelType">Fuel Type</Label>
              <Input
                id="fuelType"
                {...register("fuelType")}
                placeholder="Diesel"
                disabled={isSubmitting}
              />
              {errors.fuelType && <p className="text-sm text-red-500">{errors.fuelType.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="emissionClass">Emission Class</Label>
              <Input
                id="emissionClass"
                {...register("emissionClass")}
                placeholder="Euro 6"
                disabled={isSubmitting}
              />
              {errors.emissionClass && (
                <p className="text-sm text-red-500">{errors.emissionClass.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="axleCount">Axle Count</Label>
              <Input
                id="axleCount"
                type="number"
                {...register("axleCount", { valueAsNumber: true })}
                placeholder="2"
                disabled={isSubmitting}
              />
              {errors.axleCount && (
                <p className="text-sm text-red-500">{errors.axleCount.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="specialNotes">Special Notes</Label>
            <Input
              id="specialNotes"
              {...register("specialNotes")}
              placeholder="Any special notes about this vehicle"
              disabled={isSubmitting}
            />
            {errors.specialNotes && (
              <p className="text-sm text-red-500">{errors.specialNotes.message}</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Optional Dates */}
      <Card>
        <CardHeader>
          <CardTitle>Optional Dates</CardTitle>
          <CardDescription>Insurance and inspection expiry dates</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="insuranceExpiry">Insurance Expiry</Label>
              <Input
                id="insuranceExpiry"
                type="date"
                {...register("insuranceExpiry")}
                disabled={isSubmitting}
              />
              {errors.insuranceExpiry && (
                <p className="text-sm text-red-500">{errors.insuranceExpiry.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="inspectionExpiry">Inspection Expiry</Label>
              <Input
                id="inspectionExpiry"
                type="date"
                {...register("inspectionExpiry")}
                disabled={isSubmitting}
              />
              {errors.inspectionExpiry && (
                <p className="text-sm text-red-500">{errors.inspectionExpiry.message}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex items-center justify-between gap-4">
        <div>
          {hasCache && (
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
            {isSubmitting ? t("actions.saving") : mode === "create" ? t("actions.create") : t("actions.save")}
          </Button>
        </div>
      </div>
    </form>
  );
}
