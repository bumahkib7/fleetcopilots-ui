// ============================================================================
// AvailabilityChecker - Interactive availability validator
// ============================================================================

"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { CheckmarkCircle24Regular, DismissCircle24Regular, Clock24Regular } from "@fluentui/react-icons";
import { useCheckAvailability } from "@/lib/hooks/stammdaten/use-operating-hours";
import type { EntityType, OperatingHoursServiceType } from "@/types/stammdaten";



// ----------------------------------------------------------------------------
// AvailabilityChecker Component
// ----------------------------------------------------------------------------

interface AvailabilityCheckerProps {
  entityId: string;
  entityType: EntityType;
  locale?: "de" | "en";
}

export function AvailabilityChecker({
  entityId,
  entityType,
  locale = "de",
}: AvailabilityCheckerProps) {
    const tAvail = useTranslations("stammdaten.operatingHours.availability");
  const tServiceTypes = useTranslations("stammdaten.operatingHours.serviceTypes");

  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [serviceType, setServiceType] = useState<OperatingHoursServiceType | "">("");

  const checkAvailabilityMutation = useCheckAvailability();

  const handleCheck = () => {
    if (!date || !time) return;

    checkAvailabilityMutation.mutate({
      entityId,
      entityType,
      date,
      time,
      serviceType: serviceType || null,
    });
  };

  const result = checkAvailabilityMutation.data;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock24Regular className="h-5 w-5" />
          {tAvail("title")}
        </CardTitle>
        <CardDescription>{tAvail("description")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="date">{tAvail("date")}</Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="time">{tAvail("time")}</Label>
            <Input
              id="time"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="serviceType">{tAvail("serviceType")}</Label>
            <Select value={serviceType} onValueChange={(v) => setServiceType(v as OperatingHoursServiceType)}>
              <SelectTrigger id="serviceType">
                <SelectValue placeholder={tAvail("selectServiceType")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="DELIVERY">{tServiceTypes("DELIVERY")}</SelectItem>
                <SelectItem value="PICKUP">{tServiceTypes("PICKUP")}</SelectItem>
                <SelectItem value="BOTH">{tServiceTypes("BOTH")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button
          onClick={handleCheck}
          disabled={!date || !time || checkAvailabilityMutation.isPending}
          className="w-full"
        >
          {checkAvailabilityMutation.isPending ? tAvail("checking") : tAvail("checkAvailability")}
        </Button>

        {result && (
          <Alert variant={result.available ? "default" : "destructive"}>
            <div className="flex items-start gap-3">
              {result.available ? (
                <CheckmarkCircle24Regular className="h-5 w-5 text-green-600" />
              ) : (
                <DismissCircle24Regular className="h-5 w-5 text-red-600" />
              )}
              <div className="flex-1 space-y-2">
                <AlertTitle>
                  {result.available ? tAvail("available") : tAvail("notAvailable")}
                </AlertTitle>
                <AlertDescription>
                  {result.available ? tAvail("availableDescription") : tAvail("notAvailableDescription")}
                </AlertDescription>

                {result.reason && (
                  <div className="mt-2">
                    <div className="text-sm font-medium">{tAvail("reason")}:</div>
                    <div className="text-sm text-muted-foreground">{result.reason}</div>
                  </div>
                )}

                {result.nextAvailableSlot && (
                  <div className="mt-2">
                    <div className="text-sm font-medium">{tAvail("nextAvailableSlot")}:</div>
                    <Badge variant="outline" className="mt-1">
                      <Clock24Regular className="h-3 w-3 mr-1" />
                      {result.nextAvailableSlot}
                    </Badge>
                  </div>
                )}
              </div>
            </div>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
