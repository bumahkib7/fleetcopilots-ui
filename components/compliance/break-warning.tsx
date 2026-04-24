"use client";

// ============================================================================
// EU 561 Break Warning - Toast notifications at 4h 15m, block at 4h 30m
// ============================================================================

import { useEffect, useRef } from "react";
import { useDrivingStatus } from "@/lib/api/hooks/use-compliance";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { AlertTriangleIcon, OctagonXIcon } from "lucide-react";

interface BreakWarningProps {
  driverId: string;
  enabled?: boolean;
}

const WARNING_THRESHOLD = 255; // 4h 15m in minutes
const BLOCK_THRESHOLD = 270; // 4h 30m in minutes (EU 561 limit)

export function BreakWarning({ driverId, enabled = true }: BreakWarningProps) {
  const t = useTranslations("compliance.breakWarning");
  const { data: status } = useDrivingStatus(driverId, enabled);
  const lastWarningRef = useRef<number | null>(null);
  const lastBlockRef = useRef<boolean>(false);

  useEffect(() => {
    if (!status || !enabled) return;

    const currentDriving = status.currentDrivingTime;

    // Critical: Block notification at 4h 30m
    if (currentDriving >= BLOCK_THRESHOLD && !lastBlockRef.current) {
      lastBlockRef.current = true;
      toast.error(t("blockTitle"), {
        description: t("blockMessage"),
        icon: <OctagonXIcon className="h-4 w-4" />,
        duration: Infinity, // Stays until dismissed
        action: {
          label: t("acknowledge"),
          onClick: () => {
            // User acknowledged - toast will close
          },
        },
      });
    } else if (currentDriving < BLOCK_THRESHOLD) {
      lastBlockRef.current = false;
    }

    // Warning notification at 4h 15m
    if (currentDriving >= WARNING_THRESHOLD && currentDriving < BLOCK_THRESHOLD) {
      const minutesRemaining = BLOCK_THRESHOLD - currentDriving;

      // Only show warning once per minute to avoid spam
      if (lastWarningRef.current !== currentDriving) {
        lastWarningRef.current = currentDriving;

        toast.warning(t("warningTitle"), {
          description: t("warningMessage", { minutes: minutesRemaining }),
          icon: <AlertTriangleIcon className="h-4 w-4" />,
          duration: 10000, // 10 seconds
        });
      }
    }

    // Show break due warnings from the API
    status.warnings.forEach((warning) => {
      if (warning.severity === "critical") {
        toast.error(warning.message, {
          icon: <OctagonXIcon className="h-4 w-4" />,
          duration: 8000,
        });
      } else if (warning.severity === "warning") {
        toast.warning(warning.message, {
          icon: <AlertTriangleIcon className="h-4 w-4" />,
          duration: 6000,
        });
      }
    });
  }, [status, enabled, t]);

  // This component doesn't render anything visible
  return null;
}
