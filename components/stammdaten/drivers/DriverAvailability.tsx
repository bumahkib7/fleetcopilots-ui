// ============================================================================
// DriverAvailability - Driver availability scheduling
// ============================================================================

"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useSetDriverAvailability } from "@/hooks/use-drivers";
import type { Driver, DriverAvailability as AvailabilityType } from "@/types/api";

// ----------------------------------------------------------------------------
// DriverAvailability Component
// ----------------------------------------------------------------------------

interface DriverAvailabilityProps {
  driver: Driver;
  locale?: "de" | "en";
}

export function DriverAvailability({ driver, locale = "de" }: DriverAvailabilityProps) {
  const t = useTranslations("stammdaten.drivers.availability");
  const setAvailabilityMutation = useSetDriverAvailability();

  const weekDays = t.raw("weekDays") as string[];

  // Initialize availability for all days of the week
  const initialAvailability: AvailabilityType[] =
    driver.availability && driver.availability.length > 0
      ? driver.availability
      : [0, 1, 2, 3, 4, 5, 6].map((dayOfWeek) => ({
          id: `temp-${dayOfWeek}`,
          dayOfWeek,
          startTime: "08:00",
          endTime: "17:00",
          isAvailable: dayOfWeek >= 1 && dayOfWeek <= 5, // Monday-Friday default
        }));

  const [availability, setAvailability] = useState<AvailabilityType[]>(initialAvailability);

  const handleToggleDay = (dayOfWeek: number) => {
    setAvailability((prev) =>
      prev.map((item) =>
        item.dayOfWeek === dayOfWeek ? { ...item, isAvailable: !item.isAvailable } : item
      )
    );
  };

  const handleTimeChange = (dayOfWeek: number, field: "startTime" | "endTime", value: string) => {
    setAvailability((prev) =>
      prev.map((item) => (item.dayOfWeek === dayOfWeek ? { ...item, [field]: value } : item))
    );
  };

  const handleSave = async () => {
    try {
      await setAvailabilityMutation.mutateAsync({
        driverId: driver.id,
        data: {
          availability: availability.map(({ dayOfWeek, startTime, endTime, isAvailable }) => ({
            dayOfWeek,
            startTime,
            endTime,
            isAvailable,
          })),
        },
      });
    } catch (error) {
      console.error("Failed to save availability:", error);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {availability
          .sort((a, b) => a.dayOfWeek - b.dayOfWeek)
          .map((item) => (
            <div
              key={item.dayOfWeek}
              className="flex items-center gap-4 rounded-lg border p-4"
            >
              <div className="flex w-32 items-center gap-2">
                <Switch
                  checked={item.isAvailable}
                  onCheckedChange={() => handleToggleDay(item.dayOfWeek)}
                />
                <Label className="font-medium">{weekDays[item.dayOfWeek]}</Label>
              </div>

              <div className="flex flex-1 items-center gap-4">
                <div className="flex items-center gap-2">
                  <Label className="w-12">{t("startTime")}</Label>
                  <Input
                    type="time"
                    value={item.startTime}
                    onChange={(e) =>
                      handleTimeChange(item.dayOfWeek, "startTime", e.target.value)
                    }
                    disabled={!item.isAvailable}
                    className="w-32"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <Label className="w-12">{t("endTime")}</Label>
                  <Input
                    type="time"
                    value={item.endTime}
                    onChange={(e) =>
                      handleTimeChange(item.dayOfWeek, "endTime", e.target.value)
                    }
                    disabled={!item.isAvailable}
                    className="w-32"
                  />
                </div>
              </div>
            </div>
          ))}

        <div className="flex justify-end">
          <Button onClick={handleSave} disabled={setAvailabilityMutation.isPending}>
            {setAvailabilityMutation.isPending ? t("saving") : t("save")}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
