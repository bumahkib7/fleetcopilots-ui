// ============================================================================
// OperatingHoursForm - Weekly calendar editor for operating hours
// ============================================================================

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Copy24Regular, Save24Regular } from "@fluentui/react-icons";
import { useCreateOperatingHours } from "@/lib/hooks/stammdaten/use-operating-hours";
import type { EntityType, DailyHours, DayOfWeek, OperatingHoursServiceType } from "@/types/stammdaten";
import { toast } from "sonner";

// ----------------------------------------------------------------------------
// OperatingHoursForm Component
// ----------------------------------------------------------------------------

interface OperatingHoursFormProps {
  locale?: "de" | "en";
}

const defaultDailyHours: DailyHours = {
  isClosed: false,
  openTime: "08:00",
  closeTime: "17:00",
  breakStart: null,
  breakEnd: null,
  serviceTypes: ["BOTH"],
  maxTrucksPerHour: 10,
  advanceBookingRequiredHours: 24,
  notes: null,
};

export function OperatingHoursForm({ locale = "de" }: OperatingHoursFormProps) {
  const tForm = useTranslations("stammdaten.operatingHours.form");
  const tDays = useTranslations("stammdaten.operatingHours.days");
  const tServiceTypes = useTranslations("stammdaten.operatingHours.serviceTypes");
  const tEntityTypes = useTranslations("stammdaten.operatingHours.entityTypes");
  const router = useRouter();

  const [entityType, setEntityType] = useState<EntityType | "">("");
  const [entityId, setEntityId] = useState("");
  const [schedule, setSchedule] = useState<Record<DayOfWeek, DailyHours>>({
    MONDAY: { ...defaultDailyHours },
    TUESDAY: { ...defaultDailyHours },
    WEDNESDAY: { ...defaultDailyHours },
    THURSDAY: { ...defaultDailyHours },
    FRIDAY: { ...defaultDailyHours },
    SATURDAY: { ...defaultDailyHours, isClosed: true },
    SUNDAY: { ...defaultDailyHours, isClosed: true },
  });

  const createMutation = useCreateOperatingHours();

  const daysOfWeek: DayOfWeek[] = [
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
    "SUNDAY",
  ];

  const updateDay = (day: DayOfWeek, field: keyof DailyHours, value: any) => {
    setSchedule((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        [field]: value,
      },
    }));
  };

  const copyFromMonday = () => {
    const mondaySchedule = schedule.MONDAY;
    setSchedule((prev) => ({
      ...prev,
      TUESDAY: { ...mondaySchedule },
      WEDNESDAY: { ...mondaySchedule },
      THURSDAY: { ...mondaySchedule },
      FRIDAY: { ...mondaySchedule },
    }));
  };

  const handleSubmit = () => {
    if (!entityType || !entityId) return;

    createMutation.mutate(
      {
        entityId,
        entityType,
        weeklySchedule: {
          monday: schedule.MONDAY,
          tuesday: schedule.TUESDAY,
          wednesday: schedule.WEDNESDAY,
          thursday: schedule.THURSDAY,
          friday: schedule.FRIDAY,
          saturday: schedule.SATURDAY,
          sunday: schedule.SUNDAY,
        },
      },
      {
        onSuccess: () => {
          toast({
            title: tForm("created"),
            description: `${tEntityTypes(entityType as EntityType)} - ${entityId}`,
          });
          router.push(`/${locale}/dashboard/masterdata/operating-hours`);
        },
      }
    );
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{tForm("title")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{tForm("entityType")}</Label>
              <Select value={entityType} onValueChange={(v) => setEntityType(v as EntityType)}>
                <SelectTrigger>
                  <SelectValue placeholder={tForm("selectEntityType")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="LOCATION">{tEntityTypes("LOCATION")}</SelectItem>
                  <SelectItem value="CUSTOMER">{tEntityTypes("CUSTOMER")}</SelectItem>
                  <SelectItem value="DEPOT">{tEntityTypes("DEPOT")}</SelectItem>
                  <SelectItem value="WAREHOUSE">{tEntityTypes("WAREHOUSE")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{tForm("entityId")}</Label>
              <Input
                value={entityId}
                onChange={(e) => setEntityId(e.target.value)}
                placeholder="UUID..."
              />
            </div>
          </div>

          <Button onClick={copyFromMonday} variant="outline" className="w-full">
            <Copy24Regular className="h-4 w-4 mr-2" />
            {tForm("copyFromMonday")}
          </Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4">
        {daysOfWeek.map((day) => (
          <Card key={day}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{tDays(day)}</CardTitle>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id={`${day}-closed`}
                    checked={schedule[day].isClosed}
                    onCheckedChange={(checked) => updateDay(day, "isClosed", !!checked)}
                  />
                  <Label htmlFor={`${day}-closed`} className="cursor-pointer">
                    {tForm("closed")}
                  </Label>
                </div>
              </div>
            </CardHeader>
            {!schedule[day].isClosed && (
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label>{tForm("openTime")}</Label>
                    <Input
                      type="time"
                      value={schedule[day].openTime || ""}
                      onChange={(e) => updateDay(day, "openTime", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>{tForm("closeTime")}</Label>
                    <Input
                      type="time"
                      value={schedule[day].closeTime || ""}
                      onChange={(e) => updateDay(day, "closeTime", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>{tForm("breakStart")}</Label>
                    <Input
                      type="time"
                      value={schedule[day].breakStart || ""}
                      onChange={(e) => updateDay(day, "breakStart", e.target.value || null)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>{tForm("breakEnd")}</Label>
                    <Input
                      type="time"
                      value={schedule[day].breakEnd || ""}
                      onChange={(e) => updateDay(day, "breakEnd", e.target.value || null)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>{tForm("capacity")}</Label>
                    <Input
                      type="number"
                      value={schedule[day].maxTrucksPerHour || ""}
                      onChange={(e) =>
                        updateDay(day, "maxTrucksPerHour", parseInt(e.target.value) || null)
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>{tForm("advanceBooking")}</Label>
                    <Input
                      type="number"
                      value={schedule[day].advanceBookingRequiredHours || 0}
                      onChange={(e) =>
                        updateDay(day, "advanceBookingRequiredHours", parseInt(e.target.value) || 0)
                      }
                    />
                  </div>
                </div>
              </CardContent>
            )}
          </Card>
        ))}
      </div>

      <Button
        onClick={handleSubmit}
        disabled={!entityType || !entityId || createMutation.isPending}
        className="w-full"
        size="lg"
      >
        <Save24Regular className="h-5 w-5 mr-2" />
        {createMutation.isPending ? tForm("saving") : tForm("save")}
      </Button>
    </div>
  );
}
