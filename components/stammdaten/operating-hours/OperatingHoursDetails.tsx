// ============================================================================
// OperatingHoursDetails - Operating hours details view with schedule
// ============================================================================

"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Building24Regular, Edit24Regular } from "@fluentui/react-icons";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { WeeklyCalendarView } from "./WeeklyCalendarView";
import { AvailabilityChecker } from "./AvailabilityChecker";
import { ExceptionManager } from "./ExceptionManager";
import { useOperatingHours } from "@/lib/hooks/stammdaten/use-operating-hours";
import type { EntityType } from "@/types/stammdaten";



// ----------------------------------------------------------------------------
// OperatingHoursDetails Component
// ----------------------------------------------------------------------------

interface OperatingHoursDetailsProps {
  entityType: EntityType;
  entityId: string;
  locale?: "de" | "en";
}

export function OperatingHoursDetails({
  entityType,
  entityId,
  locale = "de",
}: OperatingHoursDetailsProps) {
    const tDetails = useTranslations("stammdaten.operatingHours.details");
  const tEntityTypes = useTranslations("stammdaten.operatingHours.entityTypes");
  const router = useRouter();

  const { data: operatingHours, isLoading, error } = useOperatingHours(entityType, entityId);

  if (isLoading) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        {tDetails("loading")}
      </div>
    );
  }

  if (error || !operatingHours) {
    return (
      <div className="p-8 text-center text-destructive">
        {tDetails("error")}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Building24Regular className="h-5 w-5" />
              {tDetails("title")}
            </CardTitle>
            <Button
              variant="outline"
              onClick={() =>
                router.push(
                  `/${locale}/dashboard/masterdata/operating-hours/${operatingHours[0]?.id}/edit`
                )
              }
            >
              <Edit24Regular className="h-4 w-4 mr-2" />
              {tDetails("edit")}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="text-sm text-muted-foreground">{tDetails("entityType")}</div>
              <Badge variant="secondary" className="mt-1">
                {tEntityTypes(entityType)}
              </Badge>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">{tDetails("entity")}</div>
              <div className="font-mono mt-1 text-sm">{entityId}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <WeeklyCalendarView operatingHours={operatingHours} locale={locale} />
      <AvailabilityChecker entityId={entityId} entityType={entityType} locale={locale} />
      <ExceptionManager entityId={entityId} entityType={entityType} locale={locale} />
    </div>
  );
}
