// ============================================================================
// Trailers List Page - Stammdaten
// ============================================================================

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Plus, AlertTriangle } from "lucide-react";
import { TrailerTable } from "@/components/stammdaten/trailers/TrailerTable";
import { TrailerTableSkeleton } from "@/components/stammdaten/trailers/TrailerTableSkeleton";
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
import { useTrailers, useDeleteTrailer } from "@/lib/hooks/stammdaten/use-trailers";
import { toast } from "sonner";
import type { TrailerResponse } from "@/types/stammdaten";

export default function TrailersPage() {
  const t = useTranslations("stammdaten.trailers");
  const router = useRouter();
  const locale = useLocale();

  const [deleteTrailer, setDeleteTrailer] = useState<TrailerResponse | null>(null);

  const { data, isLoading } = useTrailers();
  const deleteMutation = useDeleteTrailer();

  const handleView = (trailer: TrailerResponse) => {
    router.push(`/${locale}/dashboard/masterdata/trailers/${trailer.id}`);
  };

  const handleEdit = (trailer: TrailerResponse) => {
    router.push(`/${locale}/dashboard/masterdata/trailers/${trailer.id}/edit`);
  };

  const handleDeleteClick = (trailer: TrailerResponse) => {
    setDeleteTrailer(trailer);
  };

  const confirmDelete = async () => {
    if (!deleteTrailer) return;

    try {
      await deleteMutation.mutateAsync(deleteTrailer.id);
      toast.success(t("messages.deleteSuccess"));
      setDeleteTrailer(null);
    } catch (error) {
      toast.error(t("messages.deleteError"));
      console.error("Delete trailer error:", error);
    }
  };

  const handleCreateNew = () => {
    router.push(`/${locale}/dashboard/masterdata/trailers/new`);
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
        <TrailerTableSkeleton />
      ) : (
        <TrailerTable
          trailers={data?.data || []}
          isLoading={false}
          onView={handleView}
          onEdit={handleEdit}
          onDelete={handleDeleteClick}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteTrailer} onOpenChange={(open: boolean) => !open && setDeleteTrailer(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              {t("deleteDialog.title")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("deleteDialog.description", {
                licensePlate: deleteTrailer?.licensePlate || "",
              })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("deleteDialog.cancel")}</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive hover:bg-destructive/90">
              {t("deleteDialog.confirm")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
