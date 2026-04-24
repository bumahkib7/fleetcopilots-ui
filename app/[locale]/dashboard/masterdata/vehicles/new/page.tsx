// ============================================================================
// Create Vehicle Page - Stammdaten
// ============================================================================

"use client";

import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";
import { VehicleFormWizard } from "@/components/stammdaten/vehicles/VehicleFormWizard";
import { Button } from "@/components/ui/button";
import { useCreateVehicle } from "@/lib/hooks/stammdaten/use-vehicles";
import { toast } from "sonner";
import type { CreateVehicleRequest } from "@/types/stammdaten";

export default function NewVehiclePage() {
  const t = useTranslations("stammdaten.vehicles");
  const router = useRouter();
  const locale = useLocale();

  const createMutation = useCreateVehicle();

  const handleSubmit = async (data: CreateVehicleRequest) => {
    try {
      const vehicle = await createMutation.mutateAsync(data);
      toast.success(t("messages.createSuccess"));
      router.push(`/${locale}/dashboard/masterdata/vehicles/${vehicle.id}`);
    } catch (error) {
      toast.error(t("messages.createError"));
      console.error("Create vehicle error:", error);
    }
  };

  const handleCancel = () => {
    router.back();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t("new.title")}</h1>
          <p className="text-muted-foreground">{t("new.description")}</p>
        </div>
      </div>

      {/* Wizard Form */}
      <VehicleFormWizard
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        isSubmitting={createMutation.isPending}
      />
    </div>
  );
}
