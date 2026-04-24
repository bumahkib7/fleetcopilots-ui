// ============================================================================
// Vehicles List Page - Stammdaten
// ============================================================================

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Plus, AlertTriangle } from "lucide-react";
import { VehicleTable } from "@/components/stammdaten/vehicles/VehicleTable";
import { VehicleTableSkeleton } from "@/components/stammdaten/vehicles/VehicleTableSkeleton";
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
import { useVehicles, useDeleteVehicle } from "@/lib/hooks/stammdaten/use-vehicles";
import { toast } from "sonner";
import type { Vehicle } from "@/types/stammdaten";

export default function VehiclesPage() {
  const t = useTranslations("stammdaten.vehicles");
  const router = useRouter();
  const locale = useLocale();

  const [deleteVehicle, setDeleteVehicle] = useState<Vehicle | null>(null);

  const { data, isLoading } = useVehicles();
  const deleteMutation = useDeleteVehicle();

  const handleView = (vehicle: Vehicle) => {
    router.push(`/${locale}/dashboard/masterdata/vehicles/${vehicle.id}`);
  };

  const handleEdit = (vehicle: Vehicle) => {
    router.push(`/${locale}/dashboard/masterdata/vehicles/${vehicle.id}/edit`);
  };

  const handleDeleteClick = (vehicle: Vehicle) => {
    setDeleteVehicle(vehicle);
  };

  const confirmDelete = async () => {
    if (!deleteVehicle) return;

    try {
      await deleteMutation.mutateAsync(deleteVehicle.id);
      toast.success(t("messages.deleteSuccess"));
      setDeleteVehicle(null);
    } catch (error) {
      toast.error(t("messages.deleteError"));
      console.error("Delete vehicle error:", error);
    }
  };

  const handleCreateNew = () => {
    router.push(`/${locale}/dashboard/masterdata/vehicles/new`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-end">
        <Button onClick={handleCreateNew} disabled={isLoading}>
          <Plus className="mr-2 h-4 w-4" />
          {t("actions.createNew")}
        </Button>
      </div>

      {/* Table or Skeleton */}
      {isLoading ? (
        <VehicleTableSkeleton />
      ) : (
        <VehicleTable
          vehicles={data?.data || []}
          isLoading={false}
          onView={handleView}
          onEdit={handleEdit}
          onDelete={handleDeleteClick}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteVehicle} onOpenChange={(open: boolean) => !open && setDeleteVehicle(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              {t("deleteDialog.title")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("deleteDialog.description", {
                registration: deleteVehicle?.licensePlate || "",
              })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("deleteDialog.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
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
