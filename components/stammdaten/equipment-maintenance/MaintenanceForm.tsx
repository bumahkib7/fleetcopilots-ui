// ============================================================================
// MaintenanceForm - Equipment Maintenance CRUD form
// ============================================================================

"use client";

import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  useCreateMaintenance,
  useUpdateMaintenance,
} from "@/lib/hooks/stammdaten/use-equipment-maintenance";
import { useVehicles } from "@/lib/hooks/stammdaten/use-vehicles";
import { useTrailers } from "@/lib/hooks/stammdaten/use-trailers";
import type {
  EquipmentMaintenanceResponse,
  CreateEquipmentMaintenanceRequest,
  UpdateEquipmentMaintenanceRequest,
  MaintenanceType,
  MaintenanceStatus,
} from "@/types/stammdaten";
import { toast } from "sonner";
import { format } from "date-fns";

// ----------------------------------------------------------------------------
// Component
// ----------------------------------------------------------------------------

interface MaintenanceFormProps {
  maintenance?: EquipmentMaintenanceResponse;
  companyId: string;
}

interface FormData {
  equipmentType?: "vehicle" | "trailer";
  vehicleId?: string;
  trailerId?: string;
  maintenanceType?: MaintenanceType;
  scheduledDate?: string;
  completedDate?: string;
  status?: MaintenanceStatus;
  mileageKm?: number;
  cost?: number;
  notes?: string;
  nextServiceDate?: string;
}

export function MaintenanceForm({ maintenance, companyId }: MaintenanceFormProps) {
  const locale = useLocale();
  const t = useTranslations("stammdaten.equipmentMaintenance.form");
  const tTypes = useTranslations("stammdaten.equipmentMaintenance.types");
  const tStatuses = useTranslations("stammdaten.equipmentMaintenance.statuses");
  const tMessages = useTranslations("stammdaten.equipmentMaintenance.messages");
  const router = useRouter();

  const createMutation = useCreateMaintenance();
  const updateMutation = useUpdateMaintenance();
  const { data: vehiclesData } = useVehicles();
  const { data: trailersData } = useTrailers();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    defaultValues: (maintenance
      ? {
          equipmentType: maintenance.vehicleId ? "vehicle" : "trailer",
          vehicleId: maintenance.vehicleId || undefined,
          trailerId: maintenance.trailerId || undefined,
          maintenanceType: maintenance.maintenanceType,
          scheduledDate: format(new Date(maintenance.scheduledDate), "yyyy-MM-dd"),
          completedDate: maintenance.completedDate
            ? format(new Date(maintenance.completedDate), "yyyy-MM-dd")
            : undefined,
          status: maintenance.status,
          mileageKm: maintenance.mileageKm || undefined,
          cost: maintenance.cost || undefined,
          notes: maintenance.notes || undefined,
          nextServiceDate: maintenance.nextServiceDate
            ? format(new Date(maintenance.nextServiceDate), "yyyy-MM-dd")
            : undefined,
        }
      : {
          equipmentType: "vehicle",
          status: "SCHEDULED",
        }) as FormData,
  });

  const equipmentType = watch("equipmentType");

  const onSubmit = handleSubmit(async (data) => {
    try {
      if (maintenance) {
        // Update
        const updateData: UpdateEquipmentMaintenanceRequest = {
          maintenanceType: data.maintenanceType,
          scheduledDate: data.scheduledDate,
          completedDate: data.completedDate || null,
          status: data.status,
          mileageKm: data.mileageKm || null,
          cost: data.cost || null,
          notes: data.notes || null,
          nextServiceDate: data.nextServiceDate || null,
        };

        await updateMutation.mutateAsync({ id: maintenance.id, data: updateData });
        toast.success(tMessages("updateSuccess"));
        router.push(`/${locale}/dashboard/masterdata/equipment-maintenance/${maintenance.id}`);
      } else {
        // Create
        const createData: CreateEquipmentMaintenanceRequest = {
          vehicleId: data.equipmentType === "vehicle" ? data.vehicleId || null : null,
          trailerId: data.equipmentType === "trailer" ? data.trailerId || null : null,
          maintenanceType: data.maintenanceType!,
          scheduledDate: data.scheduledDate!,
          completedDate: data.completedDate || null,
          status: data.status,
          mileageKm: data.mileageKm || null,
          cost: data.cost || null,
          notes: data.notes || null,
          nextServiceDate: data.nextServiceDate || null,
          companyId,
        };

        const result = await createMutation.mutateAsync(createData);
        toast.success(tMessages("createSuccess"));
        router.push(`/${locale}/dashboard/masterdata/equipment-maintenance/${result.id}`);
      }
    } catch (error) {
      toast.error(tMessages(maintenance ? "updateError" : "createError"));
      console.error("Save maintenance error:", error);
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{t("equipmentInfo")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>{t("equipmentType")}</Label>
              <Select
                value={equipmentType}
                onValueChange={(val) => setValue("equipmentType", val as "vehicle" | "trailer")}
                disabled={!!maintenance}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="vehicle">{t("vehicle")}</SelectItem>
                  <SelectItem value="trailer">{t("trailer")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {equipmentType === "vehicle" ? (
              <div className="space-y-2">
                <Label>{t("vehicle")} *</Label>
                <Select
                  value={watch("vehicleId") || ""}
                  onValueChange={(val) => setValue("vehicleId", val || undefined)}
                  disabled={!!maintenance}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t("selectVehicle")} />
                  </SelectTrigger>
                  <SelectContent>
                    {vehiclesData?.data.map((vehicle) => (
                      <SelectItem key={vehicle.id} value={vehicle.id}>
                        {vehicle.licensePlate} - {vehicle.make} {vehicle.model}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : (
              <div className="space-y-2">
                <Label>{t("trailer")} *</Label>
                <Select
                  value={watch("trailerId") || ""}
                  onValueChange={(val) => setValue("trailerId", val || undefined)}
                  disabled={!!maintenance}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t("selectTrailer")} />
                  </SelectTrigger>
                  <SelectContent>
                    {trailersData?.data.map((trailer) => (
                      <SelectItem key={trailer.id} value={trailer.id}>
                        {trailer.licensePlate}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("maintenanceInfo")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>{t("maintenanceType")} *</Label>
              <Select
                value={watch("maintenanceType")}
                onValueChange={(val) => setValue("maintenanceType", val as MaintenanceType)}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t("selectType")} />
                </SelectTrigger>
                <SelectContent>
                  {[
                    "ROUTINE_SERVICE", "OIL_CHANGE", "TIRE_REPLACEMENT", "BRAKE_SERVICE",
                    "ENGINE_REPAIR", "TRANSMISSION_REPAIR", "ELECTRICAL_REPAIR", "BODY_REPAIR",
                    "INSPECTION", "ANNUAL_INSPECTION", "TUV_INSPECTION", "EMISSIONS_TEST",
                    "COOLANT_SERVICE", "AIR_FILTER_REPLACEMENT", "BATTERY_REPLACEMENT",
                    "SUSPENSION_REPAIR", "EXHAUST_REPAIR", "WINDSHIELD_REPLACEMENT",
                    "PAINT_WORK", "OTHER"
                  ].map((key) => (
                    <SelectItem key={key} value={key}>
                      {tTypes(key)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>{t("status")} *</Label>
              <Select
                value={watch("status")}
                onValueChange={(val) => setValue("status", val as MaintenanceStatus)}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t("selectStatus")} />
                </SelectTrigger>
                <SelectContent>
                  {["SCHEDULED", "IN_PROGRESS", "COMPLETED", "CANCELLED", "OVERDUE", "PENDING_APPROVAL"].map((key) => (
                    <SelectItem key={key} value={key}>
                      {tStatuses(key)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>{t("scheduledDate")} *</Label>
              <Input type="date" {...register("scheduledDate", { required: true })} />
              {errors.scheduledDate && (
                <p className="text-sm text-destructive">{t("required")}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>{t("completedDate")}</Label>
              <Input type="date" {...register("completedDate")} />
            </div>

            <div className="space-y-2">
              <Label>{t("nextServiceDate")}</Label>
              <Input type="date" {...register("nextServiceDate")} />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("costInfo")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>{t("mileageKm")}</Label>
              <Input type="number" {...register("mileageKm", { valueAsNumber: true })} />
            </div>

            <div className="space-y-2">
              <Label>{t("cost")}</Label>
              <Input
                type="number"
                step="0.01"
                {...register("cost", { valueAsNumber: true })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>{t("notes")}</Label>
            <Textarea {...register("notes")} rows={4} />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={isSubmitting}
        >
          {t("cancel")}
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (maintenance ? t("updating") : t("creating")) : t("save")}
        </Button>
      </div>
    </form>
  );
}
