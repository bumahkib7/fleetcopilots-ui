"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";
import { useStartRoute } from "@/lib/api/hooks/use-routes";
import { toast } from "sonner";
import { Loader2, MapPin, CheckCircle2, AlertCircle } from "lucide-react";
import type { Route, GeoLocation } from "@/types/api";

interface StartRouteDialogProps {
  route: Route | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function StartRouteDialog({
  route,
  open,
  onOpenChange,
}: StartRouteDialogProps) {
  const t = useTranslations();
  const startRouteMutation = useStartRoute();
  const [gpsState, setGpsState] = useState<
    "idle" | "capturing" | "success" | "error"
  >("idle");
  const [location, setLocation] = useState<GeoLocation | null>(null);

  const captureGPS = async (): Promise<GeoLocation | null> => {
    setGpsState("capturing");

    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        setGpsState("error");
        toast.error(t("routes.startDialog.locationError"));
        resolve(null);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const gpsLocation: GeoLocation = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            ...(position.coords.altitude !== null && {
              altitude: position.coords.altitude,
            }),
          };
          setLocation(gpsLocation);
          setGpsState("success");
          toast.success(t("routes.startDialog.locationCaptured"));
          resolve(gpsLocation);
        },
        (error) => {
          console.error("GPS capture error:", error);
          setGpsState("error");
          toast.error(t("routes.startDialog.locationError"));
          resolve(null);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        }
      );
    });
  };

  const handleStartRoute = async () => {
    if (!route) return;

    // Capture GPS first
    const gpsLocation = await captureGPS();
    if (!gpsLocation) {
      // GPS capture failed, but we can still proceed
      // In production, you might want to make GPS mandatory
    }

    // Start the route
    startRouteMutation.mutate(route.id, {
      onSuccess: () => {
        toast.success(t("routes.startDialog.success"));
        onOpenChange(false);
        resetDialog();
      },
      onError: (error) => {
        console.error("Start route error:", error);
        toast.error(t("routes.startDialog.error"));
      },
    });
  };

  const resetDialog = () => {
    setGpsState("idle");
    setLocation(null);
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      resetDialog();
    }
    onOpenChange(newOpen);
  };

  if (!route) return null;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("routes.startDialog.title")}</DialogTitle>
          <DialogDescription>
            {t("routes.startDialog.description")}
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          <div className="space-y-4">
            <div className="rounded-lg border border-border bg-muted/50 p-4">
              <h4 className="font-medium mb-2">{route.name}</h4>
              <div className="text-sm text-muted-foreground space-y-1">
                <p>
                  {t("routes.stops")}: {route.waypoints.length}
                </p>
                <p>
                  {t("routes.detail.distance")}:{" "}
                  {(route.distance / 1000).toFixed(1)} km
                </p>
              </div>
            </div>

            {/* GPS Status */}
            <div className="flex items-center gap-3 rounded-lg border border-border p-3">
              {gpsState === "idle" && (
                <>
                  <MapPin className="h-5 w-5 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    GPS wird beim Start erfasst
                  </span>
                </>
              )}
              {gpsState === "capturing" && (
                <>
                  <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
                  <span className="text-sm">
                    {t("routes.startDialog.capturingLocation")}
                  </span>
                </>
              )}
              {gpsState === "success" && location && (
                <>
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                  <div className="text-sm">
                    <div className="font-medium">
                      {t("routes.startDialog.locationCaptured")}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {location.latitude.toFixed(6)},{" "}
                      {location.longitude.toFixed(6)}
                    </div>
                  </div>
                </>
              )}
              {gpsState === "error" && (
                <>
                  <AlertCircle className="h-5 w-5 text-red-500" />
                  <span className="text-sm text-red-500">
                    {t("routes.startDialog.locationError")}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => handleOpenChange(false)}
            disabled={startRouteMutation.isPending}
          >
            {t("common.cancel")}
          </Button>
          <Button
            onClick={handleStartRoute}
            disabled={startRouteMutation.isPending || gpsState === "capturing"}
          >
            {startRouteMutation.isPending && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            {startRouteMutation.isPending
              ? t("routes.startDialog.starting")
              : t("routes.actions.confirmStart")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
