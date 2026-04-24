// ============================================================================
// Edit Rate Card Page - Stammdaten > Rate Cards > [id] > Edit
// ============================================================================

"use client";

import { useParams, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { RateCardForm } from "@/components/stammdaten/rate-cards/RateCardForm";
import { useRateCard, useUpdateRateCard } from "@/lib/hooks/stammdaten/use-rate-cards";
import type { UpdateRateCardRequest } from "@/types/stammdaten";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function EditRateCardPage() {
  const params = useParams();
  const router = useRouter();
  const locale = (params.locale as string) || "de";
  const rateCardId = params.id as string;
  const t = useTranslations("stammdaten.rateCards.page");

  const { data: rateCard, isLoading } = useRateCard(rateCardId);
  const updateRateCard = useUpdateRateCard();

  const handleSubmit = async (data: UpdateRateCardRequest) => {
    try {
      await updateRateCard.mutateAsync({ id: rateCardId, data });
      router.push(`/${locale}/dashboard/masterdata/rate-cards/${rateCardId}`);
    } catch (error) {
      console.error("Failed to update rate card:", error);
    }
  };

  const handleCancel = () => {
    router.push(`/${locale}/dashboard/masterdata/rate-cards/${rateCardId}`);
  };

  if (isLoading || !rateCard) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center">{t("loading")}</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>{t("editTitle")}</CardTitle>
          <CardDescription>{rateCard.rateCardName}</CardDescription>
        </CardHeader>
      </Card>

      <RateCardForm
        locale={locale as "de" | "en"}
        initialData={rateCard}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        isSubmitting={updateRateCard.isPending}
      />
    </div>
  );
}
