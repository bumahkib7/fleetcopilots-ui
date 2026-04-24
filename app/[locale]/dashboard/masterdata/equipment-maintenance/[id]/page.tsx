// ============================================================================
// Equipment Maintenance Details Page - Stammdaten
// ============================================================================

"use client";

import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useMaintenance } from "@/lib/hooks/stammdaten/use-equipment-maintenance";
import { MaintenanceDetails } from "@/components/stammdaten/equipment-maintenance/MaintenanceDetails";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Edit } from "lucide-react";

interface MaintenanceDetailPageProps {
  params: {
    id: string;
  };
}

export default function MaintenanceDetailPage({ params }: MaintenanceDetailPageProps) {
  const locale = useLocale();
  const t = useTranslations("stammdaten.equipmentMaintenance.page");
  const router = useRouter();

  const { data: maintenance, isLoading, error } = useMaintenance(params.id);

  const handleEdit = () => {
    router.push(`/${locale}/dashboard/masterdata/equipment-maintenance/${params.id}/edit`);
  };

  const handleBack = () => {
    router.push(`/${locale}/dashboard/masterdata/equipment-maintenance`);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-10 w-32" />
          <Skeleton className="h-10 w-24" />
        </div>
        <Card>
          <CardContent className="p-6">
            <div className="space-y-4">
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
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

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex items-center justify-between">
        <Button variant="outline" onClick={handleBack}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t("back")}
        </Button>
        <Button onClick={handleEdit}>
          <Edit className="mr-2 h-4 w-4" />
          {t("edit")}
        </Button>
      </div>

      {/* Details */}
      <MaintenanceDetails maintenance={maintenance} />
    </div>
  );
}
