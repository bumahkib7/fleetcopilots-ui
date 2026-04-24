// ============================================================================
// Create New Trailer Page - Stammdaten
// ============================================================================

"use client";

import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { TrailerForm } from "@/components/stammdaten/trailers/TrailerForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useCreateTrailer } from "@/lib/hooks/stammdaten/use-trailers";
import { toast } from "sonner";
import type { CreateTrailerRequest, UpdateTrailerRequest } from "@/types/stammdaten";

export default function NewTrailerPage() {
  const t = useTranslations("stammdaten.trailers");
  const router = useRouter();
  const locale = useLocale();
  const createMutation = useCreateTrailer();

  const handleSubmit = async (data: CreateTrailerRequest | UpdateTrailerRequest) => {
    try {
      const newTrailer = await createMutation.mutateAsync(data as CreateTrailerRequest);
      toast.success(t("messages.createSuccess"));
      router.push(`/${locale}/dashboard/masterdata/trailers/${newTrailer.id}`);
    } catch (error: any) {
      console.error("Create trailer error:", error);
      const errorMessage =
        error?.response?.data?.message || error?.message || t("messages.createError");
      toast.error(errorMessage);
    }
  };

  const handleCancel = () => {
    router.push(`/${locale}/dashboard/masterdata/trailers`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.push(`/${locale}/dashboard/masterdata/trailers`)}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t("new.title")}</h1>
          <p className="text-sm text-muted-foreground">{t("new.description")}</p>
        </div>
      </div>

      {/* Form Card */}
      <Card>
        <CardHeader>
          <CardTitle>{t("new.formTitle")}</CardTitle>
          <CardDescription>{t("new.formDescription")}</CardDescription>
        </CardHeader>
        <CardContent>
          <TrailerForm
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            isSubmitting={createMutation.isPending}
            mode="create"
          />
        </CardContent>
      </Card>
    </div>
  );
}
