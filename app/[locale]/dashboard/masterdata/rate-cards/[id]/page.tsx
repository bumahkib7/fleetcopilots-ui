// ============================================================================
// Rate Card Details Page - Stammdaten > Rate Cards > [id]
// ============================================================================

"use client";

import { useParams } from "next/navigation";
import { RateCardDetails } from "@/components/stammdaten/rate-cards/RateCardDetails";

export default function RateCardDetailsPage() {
  const params = useParams();
  const locale = (params.locale as string) || "de";
  const rateCardId = params.id as string;

  return (
    <div className="container mx-auto p-6">
      <RateCardDetails locale={locale as "de" | "en"} rateCardId={rateCardId} />
    </div>
  );
}
