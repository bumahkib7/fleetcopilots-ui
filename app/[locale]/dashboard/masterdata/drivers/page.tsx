// ============================================================================
// Drivers List Page - Stammdaten > Drivers
// ============================================================================

"use client";

import { DriverTable } from "@/components/stammdaten/drivers/DriverTable";
import { useParams } from "next/navigation";

export default function DriversPage() {
  const params = useParams();
  const locale = (params.locale as string) || "de";

  return (
    <div className="space-y-6">
      <DriverTable locale={locale as "de" | "en"} />
    </div>
  );
}
