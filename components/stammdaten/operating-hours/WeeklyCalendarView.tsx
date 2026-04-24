// ============================================================================
// WeeklyCalendarView - Visual weekly schedule display
// ============================================================================

"use client";

import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock24Regular } from "@fluentui/react-icons";
import type { OperatingHoursResponse, DayOfWeek } from "@/types/stammdaten";



// ----------------------------------------------------------------------------
// WeeklyCalendarView Component
// ----------------------------------------------------------------------------

interface WeeklyCalendarViewProps {
  operatingHours: OperatingHoursResponse[];
  locale?: "de" | "en";
}

export function WeeklyCalendarView({ operatingHours, locale = "de" }: WeeklyCalendarViewProps) {
    const tCalendar = useTranslations("stammdaten.operatingHours.calendar");
  const tDays = useTranslations("stammdaten.operatingHours.days");
  const tServiceTypes = useTranslations("stammdaten.operatingHours.serviceTypes");

  const daysOfWeek: DayOfWeek[] = [
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
    "SUNDAY",
  ];

  // Create a map of day -> operating hours
  const hoursMap = operatingHours.reduce((acc, item) => {
    acc[item.dayOfWeek] = item;
    return acc;
  }, {} as Record<DayOfWeek, OperatingHoursResponse>);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock24Regular className="h-5 w-5" />
          {tCalendar("weeklySchedule")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-7 gap-4">
          {daysOfWeek.map((day) => {
            const hours = hoursMap[day];
            const isClosed = hours?.isClosed ?? true;

            return (
              <div
                key={day}
                className={`rounded-lg border p-4 ${
                  isClosed ? "bg-muted/50" : "bg-card"
                }`}
              >
                <div className="mb-3">
                  <h3 className="font-semibold text-sm">{tDays(day)}</h3>
                  <Badge variant={isClosed ? "destructive" : "default"} className="mt-1 text-xs">
                    {isClosed ? tCalendar("closed") : tCalendar("open")}
                  </Badge>
                </div>

                {!isClosed && hours && (
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Clock24Regular className="h-4 w-4 text-green-600" />
                      <span className="font-mono">{hours.openTime}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock24Regular className="h-4 w-4 text-red-600" />
                      <span className="font-mono">{hours.closeTime}</span>
                    </div>

                    {hours.breakStart && hours.breakEnd && (
                      <div className="mt-2 pt-2 border-t text-xs text-muted-foreground">
                        <div className="font-medium">{tCalendar("break")}</div>
                        <div className="font-mono">
                          {hours.breakStart} - {hours.breakEnd}
                        </div>
                      </div>
                    )}

                    {hours.maxTrucksPerHour && (
                      <div className="mt-2 pt-2 border-t">
                        <div className="text-xs text-muted-foreground">{tCalendar("capacity")}</div>
                        <Badge variant="secondary" className="mt-1 text-xs">
                          {hours.maxTrucksPerHour} {tCalendar("trucksPerHour")}
                        </Badge>
                      </div>
                    )}

                    {hours.serviceTypes && hours.serviceTypes.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {hours.serviceTypes.map((type) => (
                          <Badge key={type} variant="outline" className="text-xs">
                            {tServiceTypes(type)}
                          </Badge>
                        ))}
                      </div>
                    )}

                    {hours.advanceBookingRequiredHours > 0 && (
                      <div className="mt-2 pt-2 border-t text-xs text-muted-foreground">
                        {tCalendar("advanceBooking")}: {hours.advanceBookingRequiredHours} {tCalendar("hours")}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
