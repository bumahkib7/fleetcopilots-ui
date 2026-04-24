// ============================================================================
// Create Rate Card Page - Stammdaten > Rate Cards > New
// ============================================================================

"use client";

import { useParams, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { RateCardForm } from "@/components/stammdaten/rate-cards/RateCardForm";
import { useCreateRateCard } from "@/lib/hooks/stammdaten/use-rate-cards";
import type { CreateRateCardRequest } from "@/types/stammdaten";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function NewRateCardPage() {
  const params = useParams();
  const router = useRouter();
  const locale = (params.locale as string) || "de";
  const t = useTranslations("stammdaten.rateCards.page");

  const createRateCard = useCreateRateCard();

  const handleSubmit = async (data: CreateRateCardRequest) => {
    try {
      const result = await createRateCard.mutateAsync(data);
      router.push(`/${locale}/dashboard/masterdata/rate-cards/${result.id}`);
    } catch (error) {
      console.error("Failed to create rate card:", error);
    }
  };

  const handleCancel = () => {
    router.push(`/${locale}/dashboard/masterdata/rate-cards`);
  };

  return (
    <div className="container mx-auto p-6">
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>{t("newTitle")}</CardTitle>
          <CardDescription>{t("newDescription")}</CardDescription>
        </CardHeader>
      </Card>

      <RateCardForm
        locale={locale as "de" | "en"}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        isSubmitting={createRateCard.isPending}
      />
    </div>
  );
}
