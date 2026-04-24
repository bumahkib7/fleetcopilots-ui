// ============================================================================
// Edit Equipment Maintenance Page - Stammdaten
// ============================================================================

"use client";

import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useMaintenance } from "@/lib/hooks/stammdaten/use-equipment-maintenance";
import { MaintenanceForm } from "@/components/stammdaten/equipment-maintenance/MaintenanceForm";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Wrench } from "lucide-react";

interface EditMaintenancePageProps {
  params: {
    id: string;
  };
}

export default function EditMaintenancePage({ params }: EditMaintenancePageProps) {
  const locale = useLocale();
  const t = useTranslations("stammdaten.equipmentMaintenance.page");
  const tEdit = useTranslations("stammdaten.equipmentMaintenance.edit");
  const router = useRouter();

  const { data: maintenance, isLoading, error } = useMaintenance(params.id);

  const handleBack = () => {
    router.push(`/${locale}/dashboard/masterdata/equipment-maintenance/${params.id}`);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Button variant="outline" onClick={handleBack}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t("back")}
        </Button>
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-48" />
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !maintenance) {
    return (
      <div className="space-y-6">
        <Button variant="outline" onClick={handleBack}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t("back")}
        </Button>
        <Card>
          <CardContent className="p-6">
            <p className="text-center text-muted-foreground">{t("notFound")}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // TODO: Get companyId from auth context
  const companyId = maintenance.companyId;

  return (
    <div className="space-y-6">
      <Button variant="outline" onClick={handleBack}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        {t("back")}
      </Button>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wrench className="h-5 w-5" />
            {tEdit("title")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <MaintenanceForm maintenance={maintenance} companyId={companyId} />
        </CardContent>
      </Card>
    </div>
  );
}
