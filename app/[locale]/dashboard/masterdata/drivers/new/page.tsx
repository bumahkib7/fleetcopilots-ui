// ============================================================================
// New Driver Page - Stammdaten > Drivers > New
// ============================================================================

"use client";

import { DriverForm } from "@/components/stammdaten/drivers/DriverForm";
import { useParams } from "next/navigation";

export default function NewDriverPage() {
  const params = useParams();
  const locale = (params.locale as string) || "de";

  return (
    <div className="container mx-auto max-w-4xl p-6">
      <DriverForm locale={locale as "de" | "en"} />
    </div>
  );
}
