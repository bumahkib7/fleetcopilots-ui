"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { useRoutes } from "@/lib/api/hooks/use-routes";
import { RouteCard } from "@/components/routes/route-card";
import { RouteGantt } from "@/components/routes/route-gantt";
import { StartRouteDialog } from "@/components/routes/start-route-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import type { Route, RouteStatus } from "@/types/api";
import { Search, Filter, LayoutGrid, CalendarRange } from "lucide-react";

export default function RoutesPage() {
  const t = useTranslations();
  const [statusFilter, setStatusFilter] = useState<RouteStatus | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRoute, setSelectedRoute] = useState<Route | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "timeline">("grid");

  // Fetch routes with filters
  const { data, isLoading, error } = useRoutes(
    statusFilter !== "all" ? { status: statusFilter } : undefined
  );

  // Filter routes by search query
  const filteredRoutes = data?.data?.filter((route) =>
    route.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleStartRoute = (routeId: string) => {
    const route = data?.data?.find((r) => r.id === routeId);
    if (route) {
      setSelectedRoute(route);
      setDialogOpen(true);
    }
  };

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col gap-4"
      >
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {t("routes.list.title")}
          </h1>
          <p className="mt-1 text-muted-foreground">
            {t("routes.list.description")}
          </p>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center">
              {/* Search */}
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder={t("routes.list.searchPlaceholder")}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>

              {/* Status Filter */}
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <Select
                  value={statusFilter}
                  onValueChange={(value) =>
                    setStatusFilter(value as RouteStatus | "all")
                  }
                >
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder={t("routes.list.filterByStatus")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">
                      {t("routes.list.allStatuses")}
                    </SelectItem>
                    <SelectItem value="planned">
                      {t("routes.status.planned")}
                    </SelectItem>
                    <SelectItem value="in_progress">
                      {t("routes.status.in_progress")}
                    </SelectItem>
                    <SelectItem value="completed">
                      {t("routes.status.completed")}
                    </SelectItem>
                    <SelectItem value="cancelled">
                      {t("routes.status.cancelled")}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* View Toggle */}
              <div className="flex gap-1 rounded-md border p-1">
                <Button
                  variant={viewMode === "grid" ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("grid")}
                  className="gap-1"
                >
                  <LayoutGrid className="h-4 w-4" />
                  <span className="hidden sm:inline">{t("routes.list.gridView")}</span>
                </Button>
                <Button
                  variant={viewMode === "timeline" ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("timeline")}
                  className="gap-1"
                >
                  <CalendarRange className="h-4 w-4" />
                  <span className="hidden sm:inline">{t("routes.list.timelineView")}</span>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Routes Grid */}
        {isLoading && (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <Skeleton className="h-24 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {error && (
          <Card className="border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950">
            <CardContent className="p-6">
              <p className="text-sm text-red-600 dark:text-red-400">
                Failed to load routes. Please try again.
              </p>
            </CardContent>
          </Card>
        )}

        {!isLoading && !error && filteredRoutes && filteredRoutes.length > 0 && (
          <>
            {viewMode === "grid" ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredRoutes.map((route) => (
                  <RouteCard
                    key={route.id}
                    route={route}
                    onStartRoute={handleStartRoute}
                  />
                ))}
              </div>
            ) : (
              <RouteGantt
                routes={filteredRoutes}
                onRouteMove={(routeId, startDate, endDate) => {
                  // TODO: Update route timing via API
                  console.log("Route moved:", routeId, startDate, endDate);
                }}
              />
            )}
          </>
        )}

        {!isLoading &&
          !error &&
          filteredRoutes &&
          filteredRoutes.length === 0 && (
            <Card>
              <CardContent className="flex flex-col items-center justify-center p-12 text-center">
                <Search className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">
                  {t("routes.list.noRoutes")}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {searchQuery
                    ? "Try adjusting your search or filters"
                    : "There are no routes available"}
                </p>
              </CardContent>
            </Card>
          )}
      </motion.div>

      {/* Start Route Dialog */}
      <StartRouteDialog
        route={selectedRoute}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </div>
  );
}
