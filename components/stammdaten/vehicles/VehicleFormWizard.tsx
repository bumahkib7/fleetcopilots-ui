// ============================================================================
// Vehicle Form Wizard - Multi-step form for vehicle creation
// ============================================================================

"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StepIndicator, type Step } from "@/components/ui/step-indicator";
import {
  vehicleWizardSchema,
  type VehicleWizardInput,
} from "@/lib/validations/vehicle-wizard";
import type { CreateVehicleRequest } from "@/types/stammdaten";
import { ArrowLeft, ArrowRight, Save, Check } from "lucide-react";

interface VehicleFormWizardProps {
  onSubmit: (data: CreateVehicleRequest) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

const STORAGE_KEY = "vehicle-wizard-draft";

export function VehicleFormWizard({
  onSubmit,
  onCancel,
  isSubmitting = false,
}: VehicleFormWizardProps) {
  const t = useTranslations("stammdaten.vehicles.wizard");
  const tForm = useTranslations("stammdaten.vehicles.form");

  const [currentStep, setCurrentStep] = useState(1);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // TODO: Get actual companyId from auth context
  const defaultCompanyId = "00000000-0000-0000-0000-000000000001";

  const steps: Step[] = [
    { id: 1, title: t("steps.basic.title"), description: t("steps.basic.description") },
    { id: 2, title: t("steps.capacity.title"), description: t("steps.capacity.description") },
    { id: 3, title: t("steps.optional.title"), description: t("steps.optional.description") },
    { id: 4, title: t("steps.dates.title"), description: t("steps.dates.description") },
    { id: 5, title: t("steps.review.title"), description: t("steps.review.description") },
  ];

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    trigger,
    getValues,
    formState: { errors },
  } = useForm<any>({
    resolver: zodResolver(vehicleWizardSchema) as any,
    defaultValues: {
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
    mode: "onChange",
  });

  const allValues = watch();

  // Load draft from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const draft = JSON.parse(saved);
        Object.entries(draft.data).forEach(([key, value]) => {
          setValue(key as keyof VehicleWizardInput, value as any);
        });
        setCurrentStep(draft.step || 1);
        setHasUnsavedChanges(true);
      } catch (error) {
        console.error("Failed to load draft:", error);
      }
    }
  }, [setValue]);

  // Save draft to localStorage
  const saveDraft = () => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          data: getValues(),
          step: currentStep,
          timestamp: new Date().toISOString(),
        })
      );
      setHasUnsavedChanges(false);
    } catch (error) {
      console.error("Failed to save draft:", error);
    }
  };

  // Clear draft from localStorage
  const clearDraft = () => {
    localStorage.removeItem(STORAGE_KEY);
    setHasUnsavedChanges(false);
  };

  // Track changes
  useEffect(() => {
    setHasUnsavedChanges(true);
  }, [allValues]);

  // Warn before leaving with unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = "";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedChanges]);

  // Validate current step
  const validateStep = async (step: number): Promise<boolean> => {
    let fields: string[] = [];

    switch (step) {
      case 1:
        fields = ["licensePlate", "make", "model", "vehicleType"];
        break;
      case 2:
        fields = ["maxWeightKg", "maxVolumeM3"];
        break;
      case 3:
      case 4:
        // Optional fields - always valid
        return true;
      default:
        return true;
    }

    const isValid = await trigger(fields as any);
    return isValid;
  };

  // Navigation handlers
  const handleNext = async () => {
    const isValid = await validateStep(currentStep);
    if (isValid && currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleStepClick = (stepId: number) => {
    setCurrentStep(stepId);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Submit handler
  const handleFormSubmit = (data: VehicleWizardInput) => {
    const submitData: CreateVehicleRequest = {
      licensePlate: data.licensePlate,
      make: data.make,
      model: data.model,
      vehicleType: data.vehicleType as any,
      maxWeightKg: data.maxWeightKg,
      maxVolumeM3: data.maxVolumeM3,
      companyId: data.companyId,
      ...(data.year !== undefined && { year: data.year }),
      ...(data.vin && data.vin !== "" && { vin: data.vin }),
      ...(data.fuelType && { fuelType: data.fuelType }),
      ...(data.externalLengthCm !== undefined && { externalLengthCm: data.externalLengthCm }),
      ...(data.externalWidthCm !== undefined && { externalWidthCm: data.externalWidthCm }),
      ...(data.externalHeightCm !== undefined && { externalHeightCm: data.externalHeightCm }),
      ...(data.grossVehicleWeightKg !== undefined && { grossVehicleWeightKg: data.grossVehicleWeightKg }),
      ...(data.payloadCapacityKg !== undefined && { payloadCapacityKg: data.payloadCapacityKg }),
      ...(data.axleCount !== undefined && { axleCount: data.axleCount }),
      ...(data.emissionClass && { emissionClass: data.emissionClass }),
      ...(data.tollClass && { tollClass: data.tollClass }),
      ...(data.isAdrCapable !== undefined && { isAdrCapable: data.isAdrCapable }),
      ...(data.hasTailLift !== undefined && { hasTailLift: data.hasTailLift }),
      ...(data.hasRefrigeration !== undefined && { hasRefrigeration: data.hasRefrigeration }),
      ...(data.palletCapacity !== undefined && { palletCapacity: data.palletCapacity }),
      ...(data.loadingMeters !== undefined && { loadingMeters: data.loadingMeters }),
      ...(data.loadingSide && { loadingSide: data.loadingSide }),
      ...(data.couplingType && { couplingType: data.couplingType }),
      ...(data.mileage !== undefined && { mileage: data.mileage }),
      ...(data.insuranceExpiry && { insuranceExpiry: data.insuranceExpiry }),
      ...(data.inspectionExpiry && { inspectionExpiry: data.inspectionExpiry }),
      ...(data.status && { status: data.status }),
      ...(data.isActive !== undefined && { isActive: data.isActive }),
      ...(data.depotId && { depotId: data.depotId }),
      ...(data.specialNotes && { specialNotes: data.specialNotes }),
      ...(data.externalVehicleId && { externalVehicleId: data.externalVehicleId }),
      ...(data.driverNotes && { driverNotes: data.driverNotes }),
    };

    clearDraft();
    onSubmit(submitData);
  };

  const vehicleType = watch("vehicleType");
  const vinValue = watch("vin");

  return (
    <div className="space-y-6">
      {/* Progress Indicator */}
      <StepIndicator
        steps={steps}
        currentStep={currentStep}
        onStepClick={handleStepClick}
      />

      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
        {/* Step 1: Basic Information */}
        {currentStep === 1 && (
          <Card>
            <CardHeader>
              <CardTitle>{t("steps.basic.title")}</CardTitle>
              <CardDescription>{t("steps.basic.description")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="licensePlate">
                    {tForm("fields.licensePlate")} <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="licensePlate"
                    {...register("licensePlate")}
                    placeholder="B-FC 1234"
                    disabled={isSubmitting}
                    autoFocus
                  />
                  {errors.licensePlate && (
                    <p className="text-sm text-red-500">{errors.licensePlate.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="vehicleType">
                    {tForm("fields.vehicleType")} <span className="text-red-500">*</span>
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
                      <SelectItem value="TRUCK">{t("vehicleTypes.truck")}</SelectItem>
                      <SelectItem value="VAN">{t("vehicleTypes.van")}</SelectItem>
                      <SelectItem value="CAR">{t("vehicleTypes.car")}</SelectItem>
                      <SelectItem value="TRAILER">{t("vehicleTypes.trailer")}</SelectItem>
                      <SelectItem value="SEMI_TRAILER">{t("vehicleTypes.semiTrailer")}</SelectItem>
                      <SelectItem value="FLATBED">{t("vehicleTypes.flatbed")}</SelectItem>
                      <SelectItem value="REFRIGERATED_TRUCK">{t("vehicleTypes.refrigeratedTruck")}</SelectItem>
                      <SelectItem value="TANKER">{t("vehicleTypes.tanker")}</SelectItem>
                      <SelectItem value="BOX_TRUCK">{t("vehicleTypes.boxTruck")}</SelectItem>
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
                    {tForm("fields.make")} <span className="text-red-500">*</span>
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
                    {tForm("fields.model")} <span className="text-red-500">*</span>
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
                  <Label htmlFor="year">{tForm("fields.year")}</Label>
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
                  {tForm("fields.vin")}
                  <span className="text-xs text-muted-foreground ml-2">
                    ({t("optional")} - {t("vinHelp")})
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
                    {vinValue.length}/17 {t("vinProgress")}
                  </p>
                )}
                {errors.vin && <p className="text-sm text-red-500">{errors.vin.message}</p>}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Capacity & Specifications */}
        {currentStep === 2 && (
          <Card>
            <CardHeader>
              <CardTitle>{t("steps.capacity.title")}</CardTitle>
              <CardDescription>{t("steps.capacity.description")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="maxWeightKg">
                    {tForm("fields.maxWeight")} <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="maxWeightKg"
                    type="number"
                    step="0.01"
                    {...register("maxWeightKg", { valueAsNumber: true })}
                    placeholder="24000"
                    disabled={isSubmitting}
                    autoFocus
                  />
                  {errors.maxWeightKg && (
                    <p className="text-sm text-red-500">{errors.maxWeightKg.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="maxVolumeM3">
                    {tForm("fields.maxVolume")} <span className="text-red-500">*</span>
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
                  <Label htmlFor="palletCapacity">{tForm("fields.palletCapacity")}</Label>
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
                  <Label htmlFor="loadingMeters">{tForm("fields.loadingMeters")}</Label>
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
                  <Label htmlFor="grossVehicleWeightKg">{tForm("fields.grossWeight")}</Label>
                  <Input
                    id="grossVehicleWeightKg"
                    type="number"
                    {...register("grossVehicleWeightKg", { valueAsNumber: true })}
                    placeholder="40000"
                    disabled={isSubmitting}
                  />
                  {errors.grossVehicleWeightKg && (
                    <p className="text-sm text-red-500">{errors.grossVehicleWeightKg.message}</p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="externalLengthCm">{tForm("fields.length")}</Label>
                  <Input
                    id="externalLengthCm"
                    type="number"
                    {...register("externalLengthCm", { valueAsNumber: true })}
                    placeholder="1360"
                    disabled={isSubmitting}
                  />
                  {errors.externalLengthCm && (
                    <p className="text-sm text-red-500">{errors.externalLengthCm.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="externalWidthCm">{tForm("fields.width")}</Label>
                  <Input
                    id="externalWidthCm"
                    type="number"
                    {...register("externalWidthCm", { valueAsNumber: true })}
                    placeholder="245"
                    disabled={isSubmitting}
                  />
                  {errors.externalWidthCm && (
                    <p className="text-sm text-red-500">{errors.externalWidthCm.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="externalHeightCm">{tForm("fields.height")}</Label>
                  <Input
                    id="externalHeightCm"
                    type="number"
                    {...register("externalHeightCm", { valueAsNumber: true })}
                    placeholder="270"
                    disabled={isSubmitting}
                  />
                  {errors.externalHeightCm && (
                    <p className="text-sm text-red-500">{errors.externalHeightCm.message}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Optional Details */}
        {currentStep === 3 && (
          <Card>
            <CardHeader>
              <CardTitle>{t("steps.optional.title")}</CardTitle>
              <CardDescription>{t("steps.optional.description")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="fuelType">{tForm("fields.fuelType")}</Label>
                  <Input
                    id="fuelType"
                    {...register("fuelType")}
                    placeholder="Diesel"
                    disabled={isSubmitting}
                    autoFocus
                  />
                  {errors.fuelType && <p className="text-sm text-red-500">{errors.fuelType.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="emissionClass">{tForm("fields.emissionClass")}</Label>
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
                  <Label htmlFor="axleCount">{tForm("fields.axleCount")}</Label>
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

              <div className="space-y-3">
                <Label>{tForm("fields.equipment")}</Label>
                <div className="grid gap-3 sm:grid-cols-3">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      {...register("isAdrCapable")}
                      disabled={isSubmitting}
                      className="h-4 w-4 rounded border-border"
                    />
                    <span className="text-sm">{tForm("fields.adr")}</span>
                  </label>

                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      {...register("hasTailLift")}
                      disabled={isSubmitting}
                      className="h-4 w-4 rounded border-border"
                    />
                    <span className="text-sm">{tForm("fields.tailLift")}</span>
                  </label>

                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      {...register("hasRefrigeration")}
                      disabled={isSubmitting}
                      className="h-4 w-4 rounded border-border"
                    />
                    <span className="text-sm">{tForm("fields.refrigeration")}</span>
                  </label>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="loadingSide">{tForm("fields.loadingSide")}</Label>
                  <Input
                    id="loadingSide"
                    {...register("loadingSide")}
                    placeholder="Rear, Side"
                    disabled={isSubmitting}
                  />
                  {errors.loadingSide && (
                    <p className="text-sm text-red-500">{errors.loadingSide.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="couplingType">{tForm("fields.couplingType")}</Label>
                  <Input
                    id="couplingType"
                    {...register("couplingType")}
                    placeholder="Fifth Wheel"
                    disabled={isSubmitting}
                  />
                  {errors.couplingType && (
                    <p className="text-sm text-red-500">{errors.couplingType.message}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 4: Dates & Notes */}
        {currentStep === 4 && (
          <Card>
            <CardHeader>
              <CardTitle>{t("steps.dates.title")}</CardTitle>
              <CardDescription>{t("steps.dates.description")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="insuranceExpiry">{tForm("fields.insuranceExpiry")}</Label>
                  <Input
                    id="insuranceExpiry"
                    type="date"
                    {...register("insuranceExpiry")}
                    disabled={isSubmitting}
                    autoFocus
                  />
                  {errors.insuranceExpiry && (
                    <p className="text-sm text-red-500">{errors.insuranceExpiry.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="inspectionExpiry">{tForm("fields.inspectionExpiry")}</Label>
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

              <div className="space-y-2">
                <Label htmlFor="mileage">{tForm("fields.mileage")}</Label>
                <Input
                  id="mileage"
                  type="number"
                  {...register("mileage", { valueAsNumber: true })}
                  placeholder="0"
                  disabled={isSubmitting}
                />
                {errors.mileage && <p className="text-sm text-red-500">{errors.mileage.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="specialNotes">{tForm("fields.specialNotes")}</Label>
                <textarea
                  id="specialNotes"
                  {...register("specialNotes")}
                  placeholder={t("specialNotesPlaceholder")}
                  disabled={isSubmitting}
                  rows={4}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                />
                {errors.specialNotes && (
                  <p className="text-sm text-red-500">{errors.specialNotes.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="driverNotes">{tForm("fields.driverNotes")}</Label>
                <textarea
                  id="driverNotes"
                  {...register("driverNotes")}
                  placeholder={t("driverNotesPlaceholder")}
                  disabled={isSubmitting}
                  rows={3}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                />
                {errors.driverNotes && (
                  <p className="text-sm text-red-500">{errors.driverNotes.message}</p>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 5: Review & Submit */}
        {currentStep === 5 && (
          <Card>
            <CardHeader>
              <CardTitle>{t("steps.review.title")}</CardTitle>
              <CardDescription>{t("steps.review.description")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Basic Information Review */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">{t("steps.basic.title")}</h3>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setCurrentStep(1)}
                  >
                    {t("edit")}
                  </Button>
                </div>
                <div className="grid gap-2 text-sm">
                  <div className="grid grid-cols-2">
                    <span className="text-muted-foreground">{tForm("fields.licensePlate")}:</span>
                    <span className="font-medium">{allValues.licensePlate || "-"}</span>
                  </div>
                  <div className="grid grid-cols-2">
                    <span className="text-muted-foreground">{tForm("fields.make")}:</span>
                    <span className="font-medium">{allValues.make || "-"}</span>
                  </div>
                  <div className="grid grid-cols-2">
                    <span className="text-muted-foreground">{tForm("fields.model")}:</span>
                    <span className="font-medium">{allValues.model || "-"}</span>
                  </div>
                  <div className="grid grid-cols-2">
                    <span className="text-muted-foreground">{tForm("fields.vehicleType")}:</span>
                    <span className="font-medium">{allValues.vehicleType || "-"}</span>
                  </div>
                  {allValues.year && (
                    <div className="grid grid-cols-2">
                      <span className="text-muted-foreground">{tForm("fields.year")}:</span>
                      <span className="font-medium">{allValues.year}</span>
                    </div>
                  )}
                  {allValues.vin && (
                    <div className="grid grid-cols-2">
                      <span className="text-muted-foreground">{tForm("fields.vin")}:</span>
                      <span className="font-medium font-mono text-xs">{allValues.vin}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="border-t pt-4" />

              {/* Capacity Review */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">{t("steps.capacity.title")}</h3>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setCurrentStep(2)}
                  >
                    {t("edit")}
                  </Button>
                </div>
                <div className="grid gap-2 text-sm">
                  <div className="grid grid-cols-2">
                    <span className="text-muted-foreground">{tForm("fields.maxWeight")}:</span>
                    <span className="font-medium">{allValues.maxWeightKg} kg</span>
                  </div>
                  <div className="grid grid-cols-2">
                    <span className="text-muted-foreground">{tForm("fields.maxVolume")}:</span>
                    <span className="font-medium">{allValues.maxVolumeM3} m³</span>
                  </div>
                  {allValues.palletCapacity && (
                    <div className="grid grid-cols-2">
                      <span className="text-muted-foreground">{tForm("fields.palletCapacity")}:</span>
                      <span className="font-medium">{allValues.palletCapacity}</span>
                    </div>
                  )}
                  {allValues.loadingMeters && (
                    <div className="grid grid-cols-2">
                      <span className="text-muted-foreground">{tForm("fields.loadingMeters")}:</span>
                      <span className="font-medium">{allValues.loadingMeters} m</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="border-t pt-4" />

              {/* Optional Details Review */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">{t("steps.optional.title")}</h3>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setCurrentStep(3)}
                  >
                    {t("edit")}
                  </Button>
                </div>
                <div className="grid gap-2 text-sm">
                  {allValues.fuelType && (
                    <div className="grid grid-cols-2">
                      <span className="text-muted-foreground">{tForm("fields.fuelType")}:</span>
                      <span className="font-medium">{allValues.fuelType}</span>
                    </div>
                  )}
                  {allValues.emissionClass && (
                    <div className="grid grid-cols-2">
                      <span className="text-muted-foreground">{tForm("fields.emissionClass")}:</span>
                      <span className="font-medium">{allValues.emissionClass}</span>
                    </div>
                  )}
                  <div className="flex gap-2 flex-wrap">
                    {allValues.isAdrCapable && <Badge variant="secondary">{tForm("fields.adr")}</Badge>}
                    {allValues.hasTailLift && <Badge variant="secondary">{tForm("fields.tailLift")}</Badge>}
                    {allValues.hasRefrigeration && <Badge variant="secondary">{tForm("fields.refrigeration")}</Badge>}
                  </div>
                </div>
              </div>

              <div className="border-t pt-4" />

              {/* Dates & Notes Review */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">{t("steps.dates.title")}</h3>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setCurrentStep(4)}
                  >
                    {t("edit")}
                  </Button>
                </div>
                <div className="grid gap-2 text-sm">
                  {allValues.insuranceExpiry && (
                    <div className="grid grid-cols-2">
                      <span className="text-muted-foreground">{tForm("fields.insuranceExpiry")}:</span>
                      <span className="font-medium">{allValues.insuranceExpiry}</span>
                    </div>
                  )}
                  {allValues.inspectionExpiry && (
                    <div className="grid grid-cols-2">
                      <span className="text-muted-foreground">{tForm("fields.inspectionExpiry")}:</span>
                      <span className="font-medium">{allValues.inspectionExpiry}</span>
                    </div>
                  )}
                  {allValues.mileage !== undefined && (
                    <div className="grid grid-cols-2">
                      <span className="text-muted-foreground">{tForm("fields.mileage")}:</span>
                      <span className="font-medium">{allValues.mileage} km</span>
                    </div>
                  )}
                  {allValues.specialNotes && (
                    <div className="space-y-1">
                      <span className="text-muted-foreground">{tForm("fields.specialNotes")}:</span>
                      <p className="text-sm">{allValues.specialNotes}</p>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Navigation Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isSubmitting}
            >
              {t("cancel")}
            </Button>
            {currentStep > 1 && (
              <Button
                type="button"
                variant="outline"
                onClick={handlePrevious}
                disabled={isSubmitting}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                {t("previous")}
              </Button>
            )}
          </div>

          <div className="flex gap-2">
            {currentStep < steps.length && (
              <>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={saveDraft}
                  disabled={isSubmitting}
                >
                  <Save className="mr-2 h-4 w-4" />
                  {t("saveDraft")}
                </Button>
                <Button
                  type="button"
                  onClick={handleNext}
                  disabled={isSubmitting}
                >
                  {t("next")}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </>
            )}
            {currentStep === steps.length && (
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  t("submitting")
                ) : (
                  <>
                    <Check className="mr-2 h-4 w-4" />
                    {t("submit")}
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
