// ============================================================================
// Edit Trailer Page - Stammdaten
// ============================================================================

"use client";

import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { TrailerForm } from "@/components/stammdaten/trailers/TrailerForm";
import { TrailerFormSkeleton } from "@/components/stammdaten/trailers/TrailerFormSkeleton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ArrowLeft, AlertTriangle } from "lucide-react";
import { useTrailer, useUpdateTrailer } from "@/lib/hooks/stammdaten/use-trailers";
import { toast } from "sonner";
import type { CreateTrailerRequest, UpdateTrailerRequest } from "@/types/stammdaten";

export default function EditTrailerPage({ params }: { params: { id: string } }) {
  const t = useTranslations("stammdaten.trailers");
  const router = useRouter();
  const locale = useLocale();
  const { data: trailer, isLoading, error } = useTrailer(params.id);
  const updateMutation = useUpdateTrailer(params.id);

  const handleSubmit = async (data: CreateTrailerRequest | UpdateTrailerRequest) => {
    try {
      await updateMutation.mutateAsync(data as UpdateTrailerRequest);
      toast.success(t("messages.updateSuccess"));
      router.push(`/${locale}/dashboard/masterdata/trailers/${params.id}`);
    } catch (error: any) {
      console.error("Update trailer error:", error);
      const errorMessage =
        error?.response?.data?.message || error?.message || t("messages.updateError");
      toast.error(errorMessage);
    }
  };

  const handleCancel = () => {
    router.push(`/${locale}/dashboard/masterdata/trailers/${params.id}`);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" disabled>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{t("edit.title")}</h1>
            <p className="text-sm text-muted-foreground">{t("edit.description")}</p>
          </div>
        </div>
        <Card>
          <CardContent className="pt-6">
            <TrailerFormSkeleton />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !trailer) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push(`/${locale}/dashboard/masterdata/trailers`)}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </div>
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            {error
              ? t("messages.loadError")
              : t("messages.notFound", { id: params.id })}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.push(`/${locale}/dashboard/masterdata/trailers/${params.id}`)}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t("edit.title")}</h1>
          <p className="text-sm text-muted-foreground">
            {t("edit.description")} - {trailer.licensePlate}
          </p>
        </div>
      </div>

      {/* Form Card */}
      <Card>
        <CardHeader>
          <CardTitle>{t("edit.formTitle")}</CardTitle>
          <CardDescription>{t("edit.formDescription")}</CardDescription>
        </CardHeader>
        <CardContent>
          <TrailerForm
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            initialData={trailer}
            isSubmitting={updateMutation.isPending}
            mode="edit"
          />
        </CardContent>
      </Card>
    </div>
  );
}
