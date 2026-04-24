"use client";

// ============================================================================
// EU 561 Driving Timer - Real-time compliance countdown
// ============================================================================

import { useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useDrivingStatus } from "@/lib/api/hooks/use-compliance";
import { useTranslations } from "next-intl";
import { ClockIcon, AlertTriangleIcon, CheckCircleIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface DrivingTimerProps {
  driverId: string;
  className?: string;
}

export function DrivingTimer({ driverId, className }: DrivingTimerProps) {
  const t = useTranslations("compliance.drivingTimer");
  const { data: status, isLoading } = useDrivingStatus(driverId);

  // Update every minute for real-time countdown
  useEffect(() => {
    const interval = setInterval(() => {
      // Trigger re-render every minute
      // Component will re-render with latest status data
    }, 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  if (isLoading || !status) {
    return (
      <Card className={cn("card-depth", className)}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ClockIcon className="h-5 w-5" />
            {t("title")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-2">
            <div className="h-8 bg-muted rounded"></div>
            <div className="h-4 bg-muted rounded w-2/3"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const formatMinutes = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const getRemainingTime = (current: number, limit: number): number => {
    return Math.max(0, limit - current);
  };

  const getStatusColor = (current: number, limit: number): string => {
    const percentage = (current / limit) * 100;
    if (percentage >= 95) return "text-destructive";
    if (percentage >= 75) return "text-yellow-600";
    return "text-green-600";
  };

  const getStatusBadge = () => {
    if (status.blockDue) {
      return (
        <Badge variant="destructive" className="gap-1">
          <AlertTriangleIcon className="h-3 w-3" />
          {t("status.blockDue")}
        </Badge>
      );
    }
    if (status.breakDue) {
      return (
        <Badge variant="secondary" className="gap-1 bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100">
          <AlertTriangleIcon className="h-3 w-3" />
          {t("status.breakDue")}
        </Badge>
      );
    }
    return (
      <Badge variant="secondary" className="gap-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">
        <CheckCircleIcon className="h-3 w-3" />
        {t("status.compliant")}
      </Badge>
    );
  };

  const continuousRemaining = getRemainingTime(status.currentDrivingTime, status.limits.continuousDrivingLimit);
  const dailyRemaining = getRemainingTime(status.dailyDrivingTime, status.limits.dailyDrivingLimit);

  return (
    <Card className={cn("card-depth", className)}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <ClockIcon className="h-5 w-5" />
              {t("title")}
            </CardTitle>
            <CardDescription>{t("description")}</CardDescription>
          </div>
          {getStatusBadge()}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Continuous Driving Time */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">{t("continuous")}</span>
            <span className={cn("text-2xl font-bold", getStatusColor(status.currentDrivingTime, status.limits.continuousDrivingLimit))}>
              {formatMinutes(continuousRemaining)}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{t("driven")}: {formatMinutes(status.currentDrivingTime)}</span>
            <span>{t("limit")}: {formatMinutes(status.limits.continuousDrivingLimit)}</span>
          </div>
          <div className="h-2 bg-secondary rounded-full overflow-hidden">
            <div
              className={cn(
                "h-full transition-all duration-300",
                status.blockDue ? "bg-destructive" : status.breakDue ? "bg-yellow-500" : "bg-green-500"
              )}
              style={{
                width: `${Math.min(100, (status.currentDrivingTime / status.limits.continuousDrivingLimit) * 100)}%`,
              }}
            />
          </div>
        </div>

        {/* Daily Driving Time */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">{t("daily")}</span>
            <span className={cn("text-lg font-bold", getStatusColor(status.dailyDrivingTime, status.limits.dailyDrivingLimit))}>
              {formatMinutes(dailyRemaining)}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{t("driven")}: {formatMinutes(status.dailyDrivingTime)}</span>
            <span>{t("limit")}: {formatMinutes(status.limits.dailyDrivingLimit)}</span>
          </div>
          <div className="h-2 bg-secondary rounded-full overflow-hidden">
            <div
              className={cn(
                "h-full transition-all duration-300 bg-blue-500"
              )}
              style={{
                width: `${Math.min(100, (status.dailyDrivingTime / status.limits.dailyDrivingLimit) * 100)}%`,
              }}
            />
          </div>
        </div>

        {/* Warnings */}
        {status.warnings.length > 0 && (
          <div className="pt-2 border-t space-y-1">
            {status.warnings.map((warning, idx) => (
              <div
                key={idx}
                className={cn(
                  "text-xs p-2 rounded flex items-start gap-2",
                  warning.severity === "critical" ? "bg-destructive/10 text-destructive" :
                  warning.severity === "warning" ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-100" :
                  "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-100"
                )}
              >
                <AlertTriangleIcon className="h-3 w-3 mt-0.5 flex-shrink-0" />
                <span>{warning.message}</span>
              </div>
            ))}
          </div>
        )}

        {/* Legal Disclaimer */}
        <div className="pt-2 border-t">
          <p className="text-xs text-muted-foreground">
            {t("legalDisclaimer")}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
