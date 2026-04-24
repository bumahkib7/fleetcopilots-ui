"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useParams, useRouter, usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useRoute } from "@/lib/api/hooks/use-routes";
import { StartRouteDialog } from "@/components/routes/start-route-dialog";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  Navigation,
  MapPin,
  Clock,
  Truck,
  User,
  Calendar,
  CheckCircle2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { RouteStatus, WaypointType } from "@/types/api";

const statusColorMap: Record<RouteStatus, string> = {
  planned: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  in_progress: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  completed: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200",
  cancelled: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
};

const waypointTypeColorMap: Record<WaypointType, string> = {
  pickup: "text-blue-600 dark:text-blue-400",
  delivery: "text-green-600 dark:text-green-400",
  stop: "text-gray-600 dark:text-gray-400",
};

export default function RouteDetailPage() {
  const params = useParams();
  const router = useRouter();
  const pathname = usePathname();
  const locale = pathname.split("/")[1] || "de";
  const t = useTranslations();
  const routeId = params.id as string;

  const [dialogOpen, setDialogOpen] = useState(false);

  const { data: route, isLoading, error } = useRoute(routeId);

  const formatDuration = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const formatDistance = (meters: number): string => {
    const km = meters / 1000;
    return `${km.toFixed(1)} km`;
  };

  const formatDateTime = (dateString: string | undefined): string => {
    if (!dateString) return t("routes.detail.notStarted");
    return new Date(dateString).toLocaleString(locale);
  };

  const handleBack = () => {
    router.push(`/${locale}/execution/routes`);
  };

  const handleStartRoute = () => {
    setDialogOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex flex-1 flex-col gap-4 p-4 md:p-8">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (error || !route) {
    return (
      <div className="flex flex-1 flex-col gap-4 p-4 md:p-8">
        <Card className="border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950">
          <CardContent className="p-6">
            <p className="text-sm text-red-600 dark:text-red-400">
              Failed to load route details. Please try again.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col gap-4"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleBack}
              aria-label="Back to routes"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">{route.name}</h1>
              <div className="flex items-center gap-2 mt-2">
                <Badge
                  variant="secondary"
                  className={cn("text-xs", statusColorMap[route.status])}
                >
                  {t(`routes.status.${route.status}`)}
                </Badge>
              </div>
            </div>
          </div>
          {route.status === "planned" && (
            <Button onClick={handleStartRoute}>
              <Navigation className="mr-2 h-4 w-4" />
              {t("routes.actions.startRoute")}
            </Button>
          )}
        </div>

        {/* Overview Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t("routes.detail.distance")}
              </CardTitle>
              <MapPin className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatDistance(route.distance)}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t("routes.detail.estimatedDuration")}
              </CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatDuration(route.estimatedDuration)}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t("routes.vehicle")}
              </CardTitle>
              <Truck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-lg font-medium">
                {route.vehicleId || t("routes.notAssigned")}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t("routes.driver")}
              </CardTitle>
              <User className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-lg font-medium">
                {route.driverId || t("routes.notAssigned")}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Timeline & Waypoints */}
        <div className="grid gap-4 md:grid-cols-2">
          {/* Waypoints */}
          <Card>
            <CardHeader>
              <CardTitle>{t("routes.detail.waypoints")}</CardTitle>
              <CardDescription>
                {route.waypoints.length} {t("routes.stops")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {route.waypoints.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  {t("routes.detail.noWaypoints")}
                </p>
              ) : (
                <div className="space-y-4">
                  {route.waypoints
                    .sort((a, b) => a.sequence - b.sequence)
                    .map((waypoint, index) => (
                      <div key={waypoint.id} className="flex gap-4">
                        <div className="relative flex flex-col items-center">
                          <div
                            className={cn(
                              "flex h-8 w-8 items-center justify-center rounded-full border-2 bg-background",
                              waypoint.actualArrival
                                ? "border-green-500 text-green-500"
                                : "border-muted-foreground text-muted-foreground"
                            )}
                          >
                            {waypoint.actualArrival ? (
                              <CheckCircle2 className="h-4 w-4" />
                            ) : (
                              <span className="text-xs font-medium">
                                {index + 1}
                              </span>
                            )}
                          </div>
                          {index < route.waypoints.length - 1 && (
                            <div className="h-full w-0.5 bg-border" />
                          )}
                        </div>
                        <div className="flex-1 pb-4">
                          <div className="flex items-center gap-2">
                            <Badge
                              variant="outline"
                              className={cn(
                                "text-xs",
                                waypointTypeColorMap[waypoint.type]
                              )}
                            >
                              {t(`routes.waypointType.${waypoint.type}`)}
                            </Badge>
                          </div>
                          <p className="mt-1 text-sm font-medium">
                            {waypoint.address}
                          </p>
                          {waypoint.notes && (
                            <p className="mt-1 text-xs text-muted-foreground">
                              {waypoint.notes}
                            </p>
                          )}
                          {waypoint.estimatedArrival && (
                            <p className="mt-1 text-xs text-muted-foreground">
                              {t("routes.eta")}:{" "}
                              {new Date(
                                waypoint.estimatedArrival
                              ).toLocaleTimeString(locale, {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Timeline */}
          <Card>
            <CardHeader>
              <CardTitle>{t("routes.detail.timeline")}</CardTitle>
              <CardDescription>{t("routes.detail.overview")}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">
                      {t("routes.detail.startedAt")}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {formatDateTime(route.startedAt)}
                    </p>
                  </div>
                </div>

                <Separator />

                <div className="flex items-center gap-3">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">
                      {t("routes.detail.actualDuration")}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {route.actualDuration
                        ? formatDuration(route.actualDuration)
                        : t("routes.detail.notCompleted")}
                    </p>
                  </div>
                </div>

                <Separator />

                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">
                      {t("routes.detail.completedAt")}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {formatDateTime(route.completedAt)}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </motion.div>

      {/* Start Route Dialog */}
      <StartRouteDialog
        route={route}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </div>
  );
}
