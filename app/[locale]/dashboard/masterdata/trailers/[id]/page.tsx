// ============================================================================
// Trailer Detail Page - Stammdaten
// ============================================================================

"use client";

import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Edit } from "lucide-react";
import { TrailerDetails } from "@/components/stammdaten/trailers/TrailerDetails";
import { TrailerDetailsSkeleton } from "@/components/stammdaten/trailers/TrailerDetailsSkeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle } from "lucide-react";
import { useTrailer } from "@/lib/hooks/stammdaten/use-trailers";

export default function TrailerDetailPage({ params }: { params: { id: string } }) {
  const t = useTranslations("stammdaten.trailers");
  const router = useRouter();
  const locale = useLocale();
  const { data: trailer, isLoading, error } = useTrailer(params.id);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" disabled>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <TrailerDetailsSkeleton />
          </div>
        </div>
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
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push(`/${locale}/dashboard/masterdata/trailers`)}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{t("detail.title")}</h1>
            <p className="text-sm text-muted-foreground">{t("detail.description")}</p>
          </div>
        </div>
        <Button onClick={() => router.push(`/${locale}/dashboard/masterdata/trailers/${params.id}/edit`)}>
          <Edit className="mr-2 h-4 w-4" />
          {t("actions.edit")}
        </Button>
      </div>

      {/* Details */}
      <TrailerDetails trailer={trailer} />
    </div>
  );
}
