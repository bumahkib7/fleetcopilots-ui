// ============================================================================
// Tours Page - Tour/Route Management
// ============================================================================

"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { type ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal, Plus, Calendar, Truck, User } from "lucide-react";

import { useTours, useDeleteTour, useStartTour, useCompleteTour, useCancelTour } from "@/lib/api/hooks/use-tours";
import type { Route, RouteFilters } from "@/lib/api/types/planning";
import { DataTable } from "@/components/shared/DataTable";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { ErrorDisplay } from "@/components/shared/ErrorBoundary";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { format } from "date-fns";
import { de } from "date-fns/locale";

export default function ToursPage() {
  const t = useTranslations();
  const [filters] = useState<RouteFilters>({
    page: 0,
    pageSize: 20,
  });

  const { data, isLoading, error, refetch } = useTours(filters);
  const deleteTour = useDeleteTour();
  const startTour = useStartTour();
  const completeTour = useCompleteTour();
  const cancelTour = useCancelTour();

  const handleDelete = async (id: string) => {
    if (!confirm(t("planning.tours.confirmDelete"))) return;

    try {
      await deleteTour.mutateAsync(id);
      toast.success(t("planning.tours.deleteSuccess"));
    } catch (error) {
      toast.error(t("planning.tours.deleteError"));
    }
  };

  const handleStart = async (id: string) => {
    try {
      await startTour.mutateAsync(id);
      toast.success(t("planning.tours.startSuccess"));
    } catch (error) {
      toast.error(t("planning.tours.startError"));
    }
  };

  const handleComplete = async (id: string) => {
    try {
      await completeTour.mutateAsync(id);
      toast.success(t("planning.tours.completeSuccess"));
    } catch (error) {
      toast.error(t("planning.tours.completeError"));
    }
  };

  const handleCancel = async (id: string) => {
    if (!confirm(t("planning.tours.confirmCancel"))) return;

    try {
      await cancelTour.mutateAsync(id);
      toast.success(t("planning.tours.cancelSuccess"));
    } catch (error) {
      toast.error(t("planning.tours.cancelError"));
    }
  };

  const getStatusBadge = (status: Route["status"]) => {
    const statusMap = {
      planned: { label: t("planning.tours.status.planned"), variant: "secondary" as const },
      in_progress: { label: t("planning.tours.status.inProgress"), variant: "default" as const },
      completed: { label: t("planning.tours.status.completed"), variant: "outline" as const },
      cancelled: { label: t("planning.tours.status.cancelled"), variant: "destructive" as const },
    };

    const statusInfo = statusMap[status];
    return <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>;
  };

  const columns: ColumnDef<Route>[] = [
    {
      accessorKey: "name",
      header: t("planning.tours.columns.name"),
      cell: ({ row }) => <div className="font-medium">{row.getValue("name")}</div>,
    },
    {
      accessorKey: "status",
      header: t("planning.tours.columns.status"),
      cell: ({ row }) => getStatusBadge(row.getValue("status")),
    },
    {
      accessorKey: "vehicleId",
      header: t("planning.tours.columns.vehicle"),
      cell: ({ row }) => {
        const vehicleId = row.getValue("vehicleId") as string | undefined;
        return vehicleId ? (
          <div className="flex items-center gap-2">
            <Truck className="h-4 w-4 text-muted-foreground" />
            <span>{vehicleId}</span>
          </div>
        ) : (
          <span className="text-muted-foreground">-</span>
        );
      },
    },
    {
      accessorKey: "driverId",
      header: t("planning.tours.columns.driver"),
      cell: ({ row }) => {
        const driverId = row.getValue("driverId") as string | undefined;
        return driverId ? (
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-muted-foreground" />
            <span>{driverId}</span>
          </div>
        ) : (
          <span className="text-muted-foreground">-</span>
        );
      },
    },
    {
      accessorKey: "waypoints",
      header: t("planning.tours.columns.stops"),
      cell: ({ row }) => {
        const waypoints = row.getValue("waypoints") as Route["waypoints"];
        return <span>{waypoints.length}</span>;
      },
    },
    {
      accessorKey: "distance",
      header: t("planning.tours.columns.distance"),
      cell: ({ row }) => {
        const distance = row.getValue("distance") as number;
        return <span>{(distance / 1000).toFixed(1)} km</span>;
      },
    },
    {
      accessorKey: "estimatedDuration",
      header: t("planning.tours.columns.duration"),
      cell: ({ row }) => {
        const duration = row.getValue("estimatedDuration") as number;
        const hours = Math.floor(duration / 60);
        const minutes = duration % 60;
        return <span>{hours}h {minutes}m</span>;
      },
    },
    {
      accessorKey: "createdAt",
      header: t("planning.tours.columns.created"),
      cell: ({ row }) => {
        const date = new Date(row.getValue("createdAt"));
        return (
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span>{format(date, "dd.MM.yyyy HH:mm", { locale: de })}</span>
          </div>
        );
      },
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const tour = row.original;

        return (
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" className="h-8 w-8 p-0" />}>
              <span className="sr-only">{t("common.openMenu")}</span>
              <MoreHorizontal className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>{t("common.actions")}</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => navigator.clipboard.writeText(tour.id)}>
                {t("common.copyId")}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {tour.status === "planned" && (
                <DropdownMenuItem onClick={() => handleStart(tour.id)}>
                  {t("planning.tours.actions.start")}
                </DropdownMenuItem>
              )}
              {tour.status === "in_progress" && (
                <DropdownMenuItem onClick={() => handleComplete(tour.id)}>
                  {t("planning.tours.actions.complete")}
                </DropdownMenuItem>
              )}
              {(tour.status === "planned" || tour.status === "in_progress") && (
                <DropdownMenuItem onClick={() => handleCancel(tour.id)}>
                  {t("planning.tours.actions.cancel")}
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={() => handleDelete(tour.id)} className="text-destructive">
                {t("common.delete")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <LoadingSpinner size="lg" label={t("planning.tours.loading")} />
      </div>
    );
  }

  if (error) {
    return <ErrorDisplay error={error} onRetry={() => refetch()} title={t("common.error")} />;
  }

  if (!data) {
    return null;
  }

  const tours = data.data || [];

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b px-6 py-4">
        <div>
          <h1 className="text-2xl font-semibold">{t("planning.tours.title")}</h1>
          <p className="text-sm text-muted-foreground">{t("planning.tours.subtitle")}</p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          {t("planning.tours.createTour")}
        </Button>
      </div>

      <div className="flex-1 overflow-auto p-6">
        <DataTable
          columns={columns}
          data={tours}
          searchKey="name"
          searchPlaceholder={t("planning.tours.searchPlaceholder")}
          emptyStateTitle={t("planning.tours.emptyState.title")}
          emptyStateDescription={t("planning.tours.emptyState.description")}
        />
      </div>
    </div>
  );
}
