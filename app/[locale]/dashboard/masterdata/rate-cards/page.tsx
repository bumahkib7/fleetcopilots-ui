// ============================================================================
// Rate Cards List Page - Stammdaten > Rate Cards
// ============================================================================

"use client";

import { RateCardTable } from "@/components/stammdaten/rate-cards/RateCardTable";
import { useParams } from "next/navigation";

export default function RateCardsPage() {
  const params = useParams();
  const locale = (params.locale as string) || "de";

  return (
    <div className="container mx-auto p-6">
      <RateCardTable locale={locale as "de" | "en"} />
    </div>
  );
}
