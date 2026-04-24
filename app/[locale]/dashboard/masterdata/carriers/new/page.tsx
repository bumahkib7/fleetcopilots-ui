// ============================================================================
// New Carrier Page - Stammdaten > Carriers > New
// ============================================================================

"use client";

import { useParams, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { CarrierForm } from "@/components/stammdaten/carriers/CarrierForm";
import { useCreateCarrier } from "@/lib/hooks/stammdaten/use-carriers";
import type { CreateCarrierRequest } from "@/types/stammdaten";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BuildingRegular } from "@fluentui/react-icons";
import { toast } from "sonner";

export default function NewCarrierPage() {
  const params = useParams();
  const router = useRouter();
  const locale = (params.locale as string) || "de";
  const t = useTranslations("stammdaten.carriers.new");
  const tMessages = useTranslations("stammdaten.carriers.messages");

  const createCarrier = useCreateCarrier();

  const handleSubmit = async (data: CreateCarrierRequest) => {
    try {
      await createCarrier.mutateAsync(data);
      toast.success(tMessages("createSuccess"), {
        description: tMessages("createSuccessMessage"),
      });
      router.push(`/${locale}/dashboard/masterdata/carriers`);
    } catch (error) {
      toast.error(tMessages("createError"), {
        description: tMessages("createErrorMessage"),
      });
      console.error("Error creating carrier:", error);
    }
  };

  const handleCancel = () => {
    router.back();
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BuildingRegular />
            {t("title")}
          </CardTitle>
          <CardDescription>{t("description")}</CardDescription>
        </CardHeader>
        <CardContent>
          <CarrierForm
            onSubmit={handleSubmit}
            onCancel={handleCancel}
          />
        </CardContent>
      </Card>
    </div>
  );
}
