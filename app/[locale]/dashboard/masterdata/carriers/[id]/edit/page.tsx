// ============================================================================
// Edit Carrier Page - Stammdaten > Carriers > [id] > Edit
// ============================================================================

"use client";

import { useParams, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { CarrierForm } from "@/components/stammdaten/carriers/CarrierForm";
import { useCarrier, useUpdateCarrier } from "@/lib/hooks/stammdaten/use-carriers";
import type { UpdateCarrierRequest } from "@/types/stammdaten";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BuildingRegular } from "@fluentui/react-icons";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { toast } from "sonner";

export default function EditCarrierPage() {
  const params = useParams();
  const router = useRouter();
  const locale = (params.locale as string) || "de";
  const carrierId = params.id as string;
  const t = useTranslations("stammdaten.carriers.edit");
  const tCommon = useTranslations("stammdaten.carriers");
  const tMessages = useTranslations("stammdaten.carriers.messages");

  const { data: carrier, isLoading, error } = useCarrier(carrierId);
  const updateCarrier = useUpdateCarrier();

  const handleSubmit = async (data: UpdateCarrierRequest) => {
    try {
      await updateCarrier.mutateAsync({ id: carrierId, data });
      toast.success(tMessages("updateSuccess"), {
        description: tMessages("updateSuccessMessage"),
      });
      router.push(`/${locale}/dashboard/masterdata/carriers/${carrierId}`);
    } catch (error) {
      toast.error(tMessages("updateError"), {
        description: tMessages("updateErrorMessage"),
      });
      console.error("Error updating carrier:", error);
    }
  };

  const handleCancel = () => {
    router.back();
  };

  if (isLoading) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <LoadingSpinner size="lg" label={tCommon("loading")} />
      </div>
    );
  }

  if (error || !carrier) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <p className="text-muted-foreground">{tCommon("notFound")}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BuildingRegular />
            {t("title")}
          </CardTitle>
          <CardDescription>{tCommon("description")}</CardDescription>
        </CardHeader>
        <CardContent>
          <CarrierForm
            carrier={carrier}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
          />
        </CardContent>
      </Card>
    </div>
  );
}
