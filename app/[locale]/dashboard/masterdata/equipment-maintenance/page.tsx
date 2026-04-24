// ============================================================================
// Equipment Maintenance List Page - Stammdaten
// ============================================================================

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Plus, AlertTriangle } from "lucide-react";
import { MaintenanceTable } from "@/components/stammdaten/equipment-maintenance/MaintenanceTable";
import { MaintenanceTableSkeleton } from "@/components/stammdaten/equipment-maintenance/MaintenanceTableSkeleton";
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
import {
  useMaintenanceRecords,
  useDeleteMaintenance,
} from "@/lib/hooks/stammdaten/use-equipment-maintenance";
import { toast } from "sonner";
import type { EquipmentMaintenanceResponse } from "@/types/stammdaten";

export default function EquipmentMaintenancePage() {
  const locale = useLocale();
  const t = useTranslations("stammdaten.equipmentMaintenance.list");
  const tMessages = useTranslations("stammdaten.equipmentMaintenance.messages");
  const router = useRouter();

  const [deleteRecord, setDeleteRecord] = useState<EquipmentMaintenanceResponse | null>(null);

  const { data, isLoading } = useMaintenanceRecords();
  const deleteMutation = useDeleteMaintenance();

  const handleView = (record: EquipmentMaintenanceResponse) => {
    router.push(`/${locale}/dashboard/masterdata/equipment-maintenance/${record.id}`);
  };

  const handleEdit = (record: EquipmentMaintenanceResponse) => {
    router.push(`/${locale}/dashboard/masterdata/equipment-maintenance/${record.id}/edit`);
  };

  const handleDeleteClick = (record: EquipmentMaintenanceResponse) => {
    setDeleteRecord(record);
  };

  const confirmDelete = async () => {
    if (!deleteRecord) return;

    try {
      await deleteMutation.mutateAsync(deleteRecord.id);
      toast.success(t("deleteSuccess"));
      setDeleteRecord(null);
    } catch (error) {
      toast.error(t("deleteError"));
      console.error("Delete maintenance error:", error);
    }
  };

  const handleCreateNew = () => {
    router.push(`/${locale}/dashboard/masterdata/equipment-maintenance/new`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-end">
        <Button onClick={handleCreateNew} disabled={isLoading}>
          <Plus className="mr-2 h-4 w-4" />
          {t("createNew")}
        </Button>
      </div>

      {/* Table or Skeleton */}
      {isLoading ? (
        <MaintenanceTableSkeleton />
      ) : (
        <MaintenanceTable
          maintenanceRecords={data?.data || []}
          isLoading={false}
          onView={handleView}
          onEdit={handleEdit}
          onDelete={handleDeleteClick}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={!!deleteRecord}
        onOpenChange={(open: boolean) => !open && setDeleteRecord(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              {t("deleteTitle")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("deleteDescription", { equipment: deleteRecord?.equipmentIdentifier || "" })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {t("confirm")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
