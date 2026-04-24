"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";
import { useRouter, usePathname } from "next/navigation";
import type { Route, RouteStatus } from "@/types/api";
import { Clock, MapPin, Truck, User, Navigation } from "lucide-react";
import { cn } from "@/lib/utils";

interface RouteCardProps {
  route: Route;
  onStartRoute?: (routeId: string) => void;
}

const statusColorMap: Record<RouteStatus, string> = {
  planned: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  in_progress: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  completed: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200",
  cancelled: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
};

export function RouteCard({ route, onStartRoute }: RouteCardProps) {
  const t = useTranslations();
  const router = useRouter();
  const pathname = usePathname();
  const locale = pathname.split("/")[1] || "de";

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

  const handleViewDetails = () => {
    router.push(`/${locale}/execution/routes/${route.id}`);
  };

  const handleStartRoute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onStartRoute) {
      onStartRoute(route.id);
    }
  };

  return (
    <Card
      className="cursor-pointer transition-all hover:shadow-md"
      onClick={handleViewDetails}
    >
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
        <div className="space-y-1">
          <h3 className="font-semibold text-lg">{route.name}</h3>
          <Badge
            variant="secondary"
            className={cn("text-xs", statusColorMap[route.status])}
          >
            {t(`routes.status.${route.status}`)}
          </Badge>
        </div>
        {route.status === "planned" && (
          <Button size="sm" onClick={handleStartRoute}>
            <Navigation className="mr-2 h-4 w-4" />
            {t("routes.actions.startRoute")}
          </Button>
        )}
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <Truck className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">{t("routes.vehicle")}:</span>
            <span className="font-medium">
              {route.vehicleId || t("routes.notAssigned")}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">{t("routes.driver")}:</span>
            <span className="font-medium">
              {route.driverId || t("routes.notAssigned")}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">{t("routes.stops")}:</span>
            <span className="font-medium">{route.waypoints.length}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">{t("routes.eta")}:</span>
            <span className="font-medium">
              {formatDuration(route.estimatedDuration)}
            </span>
          </div>
        </div>
        <div className="mt-3 pt-3 border-t border-border text-xs text-muted-foreground">
          {formatDistance(route.distance)} • {route.waypoints.length} {t("routes.stops")}
        </div>
      </CardContent>
    </Card>
  );
}
