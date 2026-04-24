"use client";

import { useMemo, useRef, useState } from "react";
import { format, startOfDay, addDays, differenceInMinutes, addMinutes } from "date-fns";
import type { Route } from "@/types/api";
import { Badge } from "@/components/ui/badge";
import { Truck, User } from "lucide-react";

interface TimelineGanttProps {
  routes: Route[];
  onRouteMove?: ((routeId: string, startDate: Date, endDate: Date | null) => void) | undefined;
  onRouteClick?: (route: Route) => void;
  selectedRouteId?: string | undefined;
}

export function TimelineGantt({
  routes,
  onRouteMove,
  onRouteClick,
  selectedRouteId,
}: TimelineGanttProps) {
  const [draggedRoute, setDraggedRoute] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Timeline configuration
  const today = useMemo(() => startOfDay(new Date()), []);
  const days = 7; // Show 7 days
  const hoursPerDay = 24;
  const pixelsPerHour = 60;

  // Generate time columns
  const timeColumns = useMemo(() => {
    const columns = [];
    for (let day = 0; day < days; day++) {
      const date = addDays(today, day);
      for (let hour = 0; hour < hoursPerDay; hour++) {
        columns.push({
          date: addMinutes(date, hour * 60),
          label: hour === 0 ? format(date, "MMM dd") : `${hour}:00`,
          isNewDay: hour === 0,
        });
      }
    }
    return columns;
  }, [today, days]);

  // Group routes by vehicle
  const routesByVehicle = useMemo(() => {
    const grouped = new Map<string, Route[]>();
    routes.forEach((route) => {
      const key = route.vehicleId || "unassigned";
      if (!grouped.has(key)) {
        grouped.set(key, []);
      }
      grouped.get(key)!.push(route);
    });
    return Array.from(grouped.entries());
  }, [routes]);

  const getRoutePosition = (route: Route) => {
    if (!route.startedAt) return null;

    const startTime = new Date(route.startedAt);
    const endTime = route.completedAt
      ? new Date(route.completedAt)
      : addMinutes(startTime, route.estimatedDuration);

    const startOffset = differenceInMinutes(startTime, today);
    const duration = differenceInMinutes(endTime, startTime);

    const left = (startOffset / 60) * pixelsPerHour;
    const width = (duration / 60) * pixelsPerHour;

    return { left, width, startTime, endTime };
  };

  const getStatusColor = (status: string) => {
    const colors = {
      planned: "bg-blue-500",
      in_progress: "bg-yellow-500",
      completed: "bg-green-500",
      cancelled: "bg-red-500",
    };
    return colors[status as keyof typeof colors] || "bg-gray-500";
  };

  const handleDragStart = (e: React.DragEvent, routeId: string) => {
    setDraggedRoute(routeId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragEnd = () => {
    setDraggedRoute(null);
  };

  const handleDrop = (e: React.DragEvent, newStartMinutes: number) => {
    e.preventDefault();
    if (!draggedRoute) return;

    const route = routes.find((r) => r.id === draggedRoute);
    if (!route) return;

    const newStartTime = addMinutes(today, newStartMinutes);
    const newEndTime = addMinutes(newStartTime, route.estimatedDuration);

    onRouteMove?.(draggedRoute, newStartTime, newEndTime);
    setDraggedRoute(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  return (
    <div className="flex flex-col h-full bg-card">
      {/* Timeline Header */}
      <div className="flex border-b border-border">
        <div className="w-48 shrink-0 px-4 py-2 border-r border-border bg-muted/30">
          <div className="font-semibold text-sm">Vehicle / Driver</div>
        </div>
        <div className="flex-1 overflow-x-auto" ref={containerRef}>
          <div
            className="flex bg-muted/20"
            style={{ minWidth: `${timeColumns.length * pixelsPerHour}px` }}
          >
            {timeColumns.map((col, idx) => (
              <div
                key={idx}
                className={`flex-shrink-0 px-2 py-2 text-xs border-r border-border ${
                  col.isNewDay ? "bg-muted/50 font-semibold" : ""
                }`}
                style={{ width: `${pixelsPerHour}px` }}
              >
                {col.label}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Route Rows */}
      <div className="flex-1 overflow-auto">
        {routesByVehicle.length === 0 ? (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            No routes scheduled
          </div>
        ) : (
          routesByVehicle.map(([vehicleId, vehicleRoutes]) => (
            <div key={vehicleId} className="flex border-b border-border hover:bg-muted/20">
              {/* Vehicle Info */}
              <div className="w-48 shrink-0 px-4 py-3 border-r border-border">
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-muted-foreground" />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm truncate">
                      {vehicleId === "unassigned" ? "Unassigned" : `Vehicle ${vehicleId.slice(0, 8)}`}
                    </div>
                    {vehicleRoutes[0]?.driverId && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <User className="h-3 w-3" />
                        <span className="truncate">Driver {vehicleRoutes[0].driverId.slice(0, 8)}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Timeline Grid */}
              <div className="flex-1 overflow-x-auto">
                <div
                  className="relative"
                  style={{ minWidth: `${timeColumns.length * pixelsPerHour}px`, height: "60px" }}
                  onDragOver={handleDragOver}
                  onDrop={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const x = e.clientX - rect.left;
                    const minutes = (x / pixelsPerHour) * 60;
                    handleDrop(e, minutes);
                  }}
                >
                  {/* Time grid lines */}
                  {timeColumns.map((col, idx) => (
                    <div
                      key={idx}
                      className={`absolute top-0 bottom-0 border-r ${
                        col.isNewDay ? "border-border" : "border-border/30"
                      }`}
                      style={{ left: `${idx * pixelsPerHour}px` }}
                    />
                  ))}

                  {/* Route bars */}
                  {vehicleRoutes.map((route) => {
                    const pos = getRoutePosition(route);
                    if (!pos) return null;

                    return (
                      <div
                        key={route.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, route.id)}
                        onDragEnd={handleDragEnd}
                        onClick={() => onRouteClick?.(route)}
                        className={`
                          absolute top-1/2 -translate-y-1/2 rounded px-2 py-1 cursor-move
                          shadow-sm border border-white/20
                          ${getStatusColor(route.status)}
                          ${selectedRouteId === route.id ? "ring-2 ring-primary ring-offset-1" : ""}
                          ${draggedRoute === route.id ? "opacity-50" : ""}
                          hover:shadow-md transition-shadow
                        `}
                        style={{
                          left: `${pos.left}px`,
                          width: `${pos.width}px`,
                          height: "36px",
                        }}
                      >
                        <div className="flex items-center gap-1 h-full">
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-medium text-white truncate">
                              {route.name}
                            </div>
                            <div className="text-[10px] text-white/80 truncate">
                              {route.waypoints.length} stops
                            </div>
                          </div>
                          <Badge variant="secondary" className="text-[10px] h-4 px-1">
                            {route.status}
                          </Badge>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 px-4 py-2 border-t border-border bg-muted/20 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-blue-500" />
          <span>Planned</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-yellow-500" />
          <span>In Progress</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-green-500" />
          <span>Completed</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-red-500" />
          <span>Cancelled</span>
        </div>
      </div>
    </div>
  );
}
