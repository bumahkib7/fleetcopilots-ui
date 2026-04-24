"use client";

import { useState, useMemo } from "react";
import type { Route, RouteStatus } from "@/types/api";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Truck, User, MapPin, Clock } from "lucide-react";
import { format } from "date-fns";

interface RouteListProps {
  routes: Route[];
  onRouteSelect?: (route: Route) => void;
  selectedRouteId?: string | undefined;
}

export function RouteList({ routes, onRouteSelect, selectedRouteId }: RouteListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<RouteStatus | "all">("all");

  const filteredRoutes = useMemo(() => {
    return routes.filter((route) => {
      const matchesSearch =
        searchQuery === "" ||
        route.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        route.id.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = statusFilter === "all" || route.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [routes, searchQuery, statusFilter]);

  const getStatusColor = (status: RouteStatus) => {
    const colors = {
      planned: "bg-blue-100 text-blue-800 border-blue-300",
      in_progress: "bg-yellow-100 text-yellow-800 border-yellow-300",
      completed: "bg-green-100 text-green-800 border-green-300",
      cancelled: "bg-red-100 text-red-800 border-red-300",
    };
    return colors[status] || "bg-gray-100 text-gray-800 border-gray-300";
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  return (
    <div className="flex flex-col h-full bg-card">
      {/* Filters */}
      <div className="p-3 border-b border-border space-y-2">
        <div className="relative">
          <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search routes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 h-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as RouteStatus | "all")}>
          <SelectTrigger className="h-9">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="planned">Planned</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
        <div className="text-xs text-muted-foreground">
          {filteredRoutes.length} route{filteredRoutes.length !== 1 ? "s" : ""}
        </div>
      </div>

      {/* Route List */}
      <div className="flex-1 overflow-auto">
        {filteredRoutes.length === 0 ? (
          <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
            No routes found
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filteredRoutes.map((route) => (
              <button
                key={route.id}
                onClick={() => onRouteSelect?.(route)}
                className={`
                  w-full text-left p-3 transition-colors
                  hover:bg-muted/50
                  ${selectedRouteId === route.id ? "bg-primary/10 border-l-2 border-l-primary" : ""}
                `}
              >
                <div className="space-y-2">
                  {/* Route Name & Status */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm truncate">{route.name}</div>
                      <div className="text-xs text-muted-foreground truncate">ID: {route.id.slice(0, 8)}</div>
                    </div>
                    <Badge variant="outline" className={getStatusColor(route.status)}>
                      {route.status.replace("_", " ")}
                    </Badge>
                  </div>

                  {/* Vehicle & Driver */}
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    {route.vehicleId && (
                      <div className="flex items-center gap-1">
                        <Truck className="h-3 w-3" />
                        <span className="truncate">{route.vehicleId.slice(0, 8)}</span>
                      </div>
                    )}
                    {route.driverId && (
                      <div className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        <span className="truncate">{route.driverId.slice(0, 8)}</span>
                      </div>
                    )}
                  </div>

                  {/* Stats */}
                  <div className="flex items-center gap-3 text-xs">
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <MapPin className="h-3 w-3" />
                      <span>{route.waypoints.length} stops</span>
                    </div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      <span>{formatDuration(route.estimatedDuration)}</span>
                    </div>
                    <div className="text-muted-foreground">
                      {(route.distance / 1000).toFixed(1)} km
                    </div>
                  </div>

                  {/* Times */}
                  {route.startedAt && (
                    <div className="text-xs text-muted-foreground">
                      Started: {format(new Date(route.startedAt), "MMM dd, HH:mm")}
                    </div>
                  )}
                  {route.completedAt && (
                    <div className="text-xs text-green-600">
                      Completed: {format(new Date(route.completedAt), "MMM dd, HH:mm")}
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
