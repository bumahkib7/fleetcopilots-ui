// ============================================================================
// Driver Detail Page - Stammdaten > Drivers > Detail
// ============================================================================

"use client";

import { useParams, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { DriverForm } from "@/components/stammdaten/drivers/DriverForm";
import { DriverDocuments } from "@/components/stammdaten/drivers/DriverDocuments";
import { DriverAvailability } from "@/components/stammdaten/drivers/DriverAvailability";
import { useDriver } from "@/hooks/use-drivers";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { EmptyState } from "@/components/shared/EmptyState";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { ArrowLeft24Regular } from "@fluentui/react-icons";

// ----------------------------------------------------------------------------
// Driver Detail Page
// ----------------------------------------------------------------------------

export default function DriverDetailPage() {
  const params = useParams();
  const router = useRouter();
  const driverId = params.id as string;
  const locale = (params.locale as string) || "de";
  const t = useTranslations("stammdaten.drivers.page");

  const { data: driver, isLoading, error } = useDriver(driverId);

  if (isLoading) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <LoadingSpinner size="lg" label={t("loading")} />
      </div>
    );
  }

  if (error || !driver) {
    return (
      <div className="container mx-auto p-6">
        <EmptyState title={t("notFound")} description={t("notFoundDescription")} />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-6xl p-6">
      <div className="mb-6">
        <Button variant="ghost" onClick={() => router.back()}>
          <ArrowLeft24Regular className="mr-2" />
          {t("back")}
        </Button>
      </div>

      <Tabs defaultValue="details" className="space-y-6">
        <TabsList>
          <TabsTrigger value="details">{t("details")}</TabsTrigger>
          <TabsTrigger value="documents">{t("documents")}</TabsTrigger>
          <TabsTrigger value="availability">{t("availability")}</TabsTrigger>
        </TabsList>

        <TabsContent value="details">
          <DriverForm driver={driver} locale={locale as "de" | "en"} />
        </TabsContent>

        <TabsContent value="documents">
          <DriverDocuments driver={driver} locale={locale as "de" | "en"} />
        </TabsContent>

        <TabsContent value="availability">
          <DriverAvailability driver={driver} locale={locale as "de" | "en"} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
