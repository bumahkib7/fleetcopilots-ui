// ============================================================================
// New Equipment Maintenance Page - Stammdaten
// ============================================================================

"use client";

import { useTranslations } from "next-intl";
import { MaintenanceForm } from "@/components/stammdaten/equipment-maintenance/MaintenanceForm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Wrench } from "lucide-react";

export default function NewMaintenancePage() {
  const t = useTranslations("stammdaten.equipmentMaintenance.new");

  // TODO: Get companyId from auth context
  const companyId = "00000000-0000-0000-0000-000000000000";

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wrench className="h-5 w-5" />
            {t("title")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <MaintenanceForm companyId={companyId} />
        </CardContent>
      </Card>
    </div>
  );
}
