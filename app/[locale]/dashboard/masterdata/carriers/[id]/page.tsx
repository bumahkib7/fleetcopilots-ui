// ============================================================================
// Carrier Detail Page - Stammdaten > Carriers > [id]
// ============================================================================

"use client";

import { useParams, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { CarrierDetails } from "@/components/stammdaten/carriers/CarrierDetails";
import { useCarrier, useDeleteCarrier } from "@/lib/hooks/stammdaten/use-carriers";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { toast } from "sonner";

export default function CarrierDetailPage() {
  const params = useParams();
  const router = useRouter();
  const locale = (params.locale as string) || "de";
  const carrierId = params.id as string;
  const t = useTranslations("stammdaten.carriers");
  const tMessages = useTranslations("stammdaten.carriers.messages");

  const { data: carrier, isLoading, error } = useCarrier(carrierId);
  const deleteCarrier = useDeleteCarrier();

  const handleEdit = () => {
    router.push(`/${locale}/dashboard/masterdata/carriers/${carrierId}/edit`);
  };

  const handleDelete = async () => {
    if (!confirm(tMessages("confirmDelete"))) return;

    try {
      await deleteCarrier.mutateAsync(carrierId);
      toast.success(tMessages("deleteTitle"), {
        description: tMessages("deleteMessage"),
      });
      router.push(`/${locale}/dashboard/masterdata/carriers`);
    } catch (error) {
      toast.error(tMessages("deleteError"), {
        description: tMessages("deleteErrorMessage"),
      });
      console.error("Error deleting carrier:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <LoadingSpinner size="lg" label={t("loading")} />
      </div>
    );
  }

  if (error || !carrier) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <p className="text-muted-foreground">{t("notFound")}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <CarrierDetails
        carrier={carrier}
        onEdit={handleEdit}
        onDelete={handleDelete}
        locale={locale}
      />
    </div>
  );
}
