// ============================================================================
// Tours React Query Hooks
// ============================================================================

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toursApi } from "../planning/tours";
import type {
  Route,
  CreateRouteRequest,
  RouteFilters,
  OptimizeRouteRequest,
} from "../types/planning";
import { parseApiError } from "../errors";

// ----------------------------------------------------------------------------
// Query Keys
// ----------------------------------------------------------------------------

export const tourKeys = {
  all: ["tours"] as const,
  lists: () => [...tourKeys.all, "list"] as const,
  list: (filters?: RouteFilters) => [...tourKeys.lists(), filters] as const,
  details: () => [...tourKeys.all, "detail"] as const,
  detail: (id: string) => [...tourKeys.details(), id] as const,
  active: () => [...tourKeys.all, "active"] as const,
};

// ----------------------------------------------------------------------------
// Queries
// ----------------------------------------------------------------------------

/**
 * Hook to fetch tours list with optional filters
 */
export function useTours(filters?: RouteFilters) {
  return useQuery({
    queryKey: tourKeys.list(filters),
    queryFn: () => toursApi.list(filters),
    staleTime: 30 * 1000, // 30 seconds
  });
}

/**
 * Hook to fetch a single tour by ID
 */
export function useTour(id: string, enabled = true) {
  return useQuery({
    queryKey: tourKeys.detail(id),
    queryFn: () => toursApi.getById(id),
    enabled: !!id && enabled,
    staleTime: 60 * 1000, // 1 minute
  });
}

/**
 * Hook to fetch active/in-progress tours
 */
export function useActiveTours() {
  return useQuery({
    queryKey: tourKeys.active(),
    queryFn: () => toursApi.getActive(),
    refetchInterval: 30 * 1000, // Refetch every 30 seconds for live updates
    staleTime: 10 * 1000, // 10 seconds
  });
}

// ----------------------------------------------------------------------------
// Mutations
// ----------------------------------------------------------------------------

/**
 * Hook to create a new tour
 */
export function useCreateTour() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateRouteRequest) => toursApi.create(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: tourKeys.lists() });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Create tour failed:", parsedError.message);
    },
  });
}

/**
 * Hook to update a tour
 */
export function useUpdateTour() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Route> }) =>
      toursApi.update(id, data),
    onSuccess: (data) => {
      queryClient.setQueryData(tourKeys.detail(data.id), data);
      void queryClient.invalidateQueries({ queryKey: tourKeys.lists() });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Update tour failed:", parsedError.message);
    },
  });
}

/**
 * Hook to delete a tour
 */
export function useDeleteTour() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => toursApi.delete(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: tourKeys.lists() });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Delete tour failed:", parsedError.message);
    },
  });
}

/**
 * Hook to start a tour
 */
export function useStartTour() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => toursApi.start(id),
    onSuccess: (data) => {
      queryClient.setQueryData(tourKeys.detail(data.id), data);
      void queryClient.invalidateQueries({ queryKey: tourKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: tourKeys.active() });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Start tour failed:", parsedError.message);
    },
  });
}

/**
 * Hook to complete a tour
 */
export function useCompleteTour() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => toursApi.complete(id),
    onSuccess: (data) => {
      queryClient.setQueryData(tourKeys.detail(data.id), data);
      void queryClient.invalidateQueries({ queryKey: tourKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: tourKeys.active() });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Complete tour failed:", parsedError.message);
    },
  });
}

/**
 * Hook to cancel a tour
 */
export function useCancelTour() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => toursApi.cancel(id),
    onSuccess: (data) => {
      queryClient.setQueryData(tourKeys.detail(data.id), data);
      void queryClient.invalidateQueries({ queryKey: tourKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: tourKeys.active() });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Cancel tour failed:", parsedError.message);
    },
  });
}

/**
 * Hook to optimize a route
 */
export function useOptimizeTour() {
  return useMutation({
    mutationFn: (data: OptimizeRouteRequest) => toursApi.optimize(data),
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Optimize tour failed:", parsedError.message);
    },
  });
}

/**
 * Hook to update waypoint status
 */
export function useUpdateWaypoint() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      routeId,
      waypointId,
      status,
    }: {
      routeId: string;
      waypointId: string;
      status: "arrived" | "completed";
    }) => toursApi.updateWaypoint(routeId, waypointId, status),
    onSuccess: (data) => {
      queryClient.setQueryData(tourKeys.detail(data.id), data);
      void queryClient.invalidateQueries({ queryKey: tourKeys.lists() });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Update waypoint failed:", parsedError.message);
    },
  });
}
