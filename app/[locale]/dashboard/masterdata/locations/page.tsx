// ============================================================================
// Locations List Page - Stammdaten > Locations
// ============================================================================

"use client";

import { LocationTable } from "@/components/stammdaten/locations/LocationTable";
import { useParams } from "next/navigation";

export default function LocationsPage() {
  const params = useParams();
  const locale = (params.locale as string) || "de";

  return (
    <div className="space-y-6">
      <LocationTable locale={locale as "de" | "en"} />
    </div>
  );
}
