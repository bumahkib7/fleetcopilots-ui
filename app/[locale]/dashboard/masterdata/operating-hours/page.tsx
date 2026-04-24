// ============================================================================
// Operating Hours List Page - Stammdaten > Operating Hours
// ============================================================================

"use client";

import { OperatingHoursTable } from "@/components/stammdaten/operating-hours/OperatingHoursTable";
import { useParams } from "next/navigation";

export default function OperatingHoursPage() {
  const params = useParams();
  const locale = (params.locale as string) || "de";

  return (
    <div className="space-y-6">
      <OperatingHoursTable locale={locale as "de" | "en"} />
    </div>
  );
}
