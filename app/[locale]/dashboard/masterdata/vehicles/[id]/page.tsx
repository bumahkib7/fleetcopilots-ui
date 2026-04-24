// ============================================================================
// Vehicle Details Page - Stammdaten
// ============================================================================

"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { ArrowLeft, Edit, Trash2 } from "lucide-react";
import { VehicleDetails } from "@/components/stammdaten/vehicles/VehicleDetails";
import { VehicleForm } from "@/components/stammdaten/vehicles/VehicleForm";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { useVehicle, useUpdateVehicle, useDeleteVehicle } from "@/lib/hooks/stammdaten/use-vehicles";
import { toast } from "sonner";
import type { UpdateVehicleRequest } from "@/types/stammdaten";

export default function VehicleDetailPage() {
  const t = useTranslations("stammdaten.vehicles");
  const router = useRouter();
  const locale = useLocale();
  const params = useParams();
  const vehicleId = params.id as string;

  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const { data: vehicle, isLoading } = useVehicle(vehicleId);
  const updateMutation = useUpdateVehicle();
  const deleteMutation = useDeleteVehicle();

  const handleUpdate = async (data: UpdateVehicleRequest) => {
    try {
      await updateMutation.mutateAsync({ id: vehicleId, data });
      toast.success(t("messages.updateSuccess"));
      setIsEditing(false);
    } catch (error) {
      toast.error(t("messages.updateError"));
      console.error("Update vehicle error:", error);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteMutation.mutateAsync(vehicleId);
      toast.success(t("messages.deleteSuccess"));
      router.push(`/${locale}/dashboard/masterdata/vehicles`);
    } catch (error) {
      toast.error(t("messages.deleteError"));
      console.error("Delete vehicle error:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <LoadingSpinner size="lg" label={t("loading")} />
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="flex h-[400px] flex-col items-center justify-center space-y-4">
        <p className="text-lg text-muted-foreground">{t("notFound")}</p>
        <Button onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t("actions.back")}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {isEditing ? t("edit.title") : t("details.title")}
            </h1>
            {!isEditing && (
              <p className="text-muted-foreground">
                {vehicle.make} {vehicle.model}
              </p>
            )}
          </div>
        </div>

        {!isEditing && (
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setIsEditing(true)}>
              <Edit className="mr-2 h-4 w-4" />
              {t("actions.edit")}
            </Button>
            <Button variant="destructive" onClick={() => setShowDeleteDialog(true)}>
              <Trash2 className="mr-2 h-4 w-4" />
              {t("actions.delete")}
            </Button>
          </div>
        )}
      </div>

      {/* Content */}
      {isEditing ? (
        <VehicleForm
          vehicle={vehicle}
          mode="edit"
          onSubmit={handleUpdate}
          onCancel={() => setIsEditing(false)}
          isSubmitting={updateMutation.isPending}
        />
      ) : (
        <VehicleDetails vehicle={vehicle} />
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("deleteDialog.title")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("deleteDialog.description", {
                registration: vehicle.licensePlate,
              })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("deleteDialog.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {t("deleteDialog.confirm")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
