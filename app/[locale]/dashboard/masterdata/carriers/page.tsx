// ============================================================================
// Carriers List Page - Stammdaten > Carriers
// ============================================================================

"use client";

import { CarrierTable } from "@/components/stammdaten/carriers/CarrierTable";
import { useParams } from "next/navigation";

export default function CarriersPage() {
  const params = useParams();
  const locale = (params.locale as string) || "de";

  return (
    <div className="space-y-6">
      <CarrierTable locale={locale as "de" | "en"} />
    </div>
  );
}
