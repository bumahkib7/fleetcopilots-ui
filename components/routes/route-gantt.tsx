"use client";

import { useMemo, useState } from "react";
import { addDays, addHours, format } from "date-fns";
import { TruckIcon, MapPinIcon, PackageIcon } from "lucide-react";
import {
  GanttProvider,
  GanttSidebar,
  GanttSidebarGroup,
  GanttSidebarItem,
  GanttTimeline,
  GanttHeader,
  GanttFeatureList,
  GanttFeatureListGroup,
  GanttFeatureRow,
  GanttToday,
  type GanttFeature,
  type GanttStatus,
} from "@/components/kibo-ui/gantt";
import type { Route } from "@/types/api";

const routeStatuses: Record<string, GanttStatus> = {
  ready: {
    id: "ready",
    name: "Ready",
    color: "#10b981", // green
  },
  in_progress: {
    id: "in_progress",
    name: "In Progress",
    color: "#3b82f6", // blue
  },
  completed: {
    id: "completed",
    name: "Completed",
    color: "#8b5cf6", // purple
  },
  failed: {
    id: "failed",
    name: "Failed",
    color: "#ef4444", // red
  },
  delayed: {
    id: "delayed",
    name: "Delayed",
    color: "#f59e0b", // amber
  },
};

interface RouteGanttProps {
  routes: Route[];
  onRouteMove?: (routeId: string, startDate: Date, endDate: Date | null) => void;
}

export function RouteGantt({ routes, onRouteMove }: RouteGanttProps) {
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);

  // Transform routes into Gantt features
  const ganttFeatures = useMemo(() => {
    return routes.map((route) => {
      // Parse dates from route
      const startAt = route.plannedStartTime
        ? new Date(route.plannedStartTime)
        : new Date();

      // Calculate estimated end time based on stops
      // For demo: add 1 hour per stop + 2 hours base
      const estimatedHours = 2 + (route.stops?.length || 0) * 1;
      const endAt = addHours(startAt, estimatedHours);

      // Determine status
      let statusKey = "ready";
      if (route.status === "IN_PROGRESS") {
        statusKey = "in_progress";
      } else if (route.status === "COMPLETED") {
        statusKey = "completed";
      } else if (route.status === "FAILED") {
        statusKey = "failed";
      }

      return {
        id: route.id,
        name: route.name || `Route ${route.id.slice(0, 8)}`,
        startAt,
        endAt,
        status: routeStatuses[statusKey],
        lane: route.vehicleId, // Group routes by vehicle
      } satisfies GanttFeature;
    });
  }, [routes]);

  // Group features by vehicle
  const featuresByVehicle = useMemo(() => {
    const groups: Record<string, GanttFeature[]> = {};

    for (const feature of ganttFeatures) {
      const vehicleId = feature.lane || "unassigned";
      if (!groups[vehicleId]) {
        groups[vehicleId] = [];
      }
      groups[vehicleId].push(feature);
    }

    return groups;
  }, [ganttFeatures]);

  const handleMove = (id: string, startAt: Date, endAt: Date | null) => {
    onRouteMove?.(id, startAt, endAt);
  };

  const handleSelectRoute = (routeId: string) => {
    setSelectedRouteId(routeId === selectedRouteId ? null : routeId);
  };

  return (
    <div className="h-full w-full">
      <GanttProvider range="daily" zoom={120}>
        {/* Sidebar with route list */}
        <GanttSidebar>
          {Object.entries(featuresByVehicle).map(([vehicleId, features]) => (
            <GanttSidebarGroup
              key={vehicleId}
              name={vehicleId === "unassigned" ? "Unassigned Routes" : `Vehicle ${vehicleId.slice(0, 8)}`}
            >
              {features.map((feature) => (
                <GanttSidebarItem
                  key={feature.id}
                  feature={feature}
                  onSelectItem={handleSelectRoute}
                  className={
                    selectedRouteId === feature.id ? "bg-accent" : ""
                  }
                />
              ))}
            </GanttSidebarGroup>
          ))}
        </GanttSidebar>

        {/* Timeline */}
        <GanttTimeline>
          <GanttHeader />
          <GanttFeatureList>
            {Object.entries(featuresByVehicle).map(([vehicleId, features]) => (
              <GanttFeatureListGroup key={vehicleId}>
                <GanttFeatureRow features={features} onMove={handleMove}>
                  {(feature) => {
                    const route = routes.find((r) => r.id === feature.id);
                    const stopCount = route?.stops?.length || 0;

                    return (
                      <div className="flex items-center justify-between gap-2 w-full">
                        <div className="flex items-center gap-1.5 flex-1 min-w-0">
                          <TruckIcon className="h-3 w-3 shrink-0 text-muted-foreground" />
                          <p className="truncate font-medium">{feature.name}</p>
                        </div>
                        {stopCount > 0 && (
                          <div className="flex items-center gap-1 shrink-0">
                            <MapPinIcon className="h-3 w-3 text-muted-foreground" />
                            <span className="text-muted-foreground">{stopCount}</span>
                          </div>
                        )}
                      </div>
                    );
                  }}
                </GanttFeatureRow>
              </GanttFeatureListGroup>
            ))}
          </GanttFeatureList>
          <GanttToday />
        </GanttTimeline>
      </GanttProvider>
    </div>
  );
}
