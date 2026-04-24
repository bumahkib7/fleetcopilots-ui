// ============================================================================
// New Location Page - Stammdaten > Locations > New
// ============================================================================

"use client";

import { LocationForm } from "@/components/stammdaten/locations/LocationForm";
import { useParams } from "next/navigation";

export default function NewLocationPage() {
  const params = useParams();
  const locale = (params.locale as string) || "de";

  return (
    <div className="container mx-auto max-w-4xl p-6">
      <LocationForm locale={locale as "de" | "en"} />
    </div>
  );
}
