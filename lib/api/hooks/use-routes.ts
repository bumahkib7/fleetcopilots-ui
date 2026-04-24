// ============================================================================
// Route Management API Hooks
// ============================================================================

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "../client";
import type {
  Route,
  CreateRouteRequest,
  OptimizeRouteRequest,
  OptimizedRoute,
  PaginatedResponse,
  RouteFilters,
} from "@/types/api";
import { parseApiError } from "../errors";

// ----------------------------------------------------------------------------
// Query Keys
// ----------------------------------------------------------------------------

export const routeKeys = {
  all: ["routes"] as const,
  lists: () => [...routeKeys.all, "list"] as const,
  list: (filters?: RouteFilters) => [...routeKeys.lists(), filters] as const,
  details: () => [...routeKeys.all, "detail"] as const,
  detail: (id: string) => [...routeKeys.details(), id] as const,
};

// ----------------------------------------------------------------------------
// Queries
// ----------------------------------------------------------------------------

export function useRoutes(filters?: RouteFilters) {
  return useQuery({
    queryKey: routeKeys.list(filters),
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.page) params.append("page", filters.page.toString());
      if (filters?.pageSize) params.append("pageSize", filters.pageSize.toString());
      if (filters?.status) params.append("status", filters.status);
      if (filters?.vehicleId) params.append("vehicleId", filters.vehicleId);
      if (filters?.driverId) params.append("driverId", filters.driverId);
      if (filters?.startDate) params.append("startDate", filters.startDate);
      if (filters?.endDate) params.append("endDate", filters.endDate);

      const response = await apiClient.get<PaginatedResponse<Route>>(
        `/routes?${params.toString()}`
      );
      return response.data;
    },
    staleTime: 30 * 1000, // 30 seconds
  });
}

export function useRoute(id: string, enabled = true) {
  return useQuery({
    queryKey: routeKeys.detail(id),
    queryFn: async () => {
      const response = await apiClient.get<Route>(`/routes/${id}`);
      return response.data;
    },
    enabled,
    staleTime: 60 * 1000, // 1 minute
  });
}

export function useActiveRoutes() {
  return useQuery({
    queryKey: [...routeKeys.lists(), { status: "in_progress" }],
    queryFn: async () => {
      const response = await apiClient.get<Route[]>("/routes/active");
      return response.data;
    },
    refetchInterval: 30 * 1000, // Refetch every 30 seconds for live updates
    staleTime: 10 * 1000, // 10 seconds
  });
}

// ----------------------------------------------------------------------------
// Mutations
// ----------------------------------------------------------------------------

export function useCreateRoute() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateRouteRequest) => {
      const response = await apiClient.post<Route>("/routes", data);
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: routeKeys.lists() });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Create route failed:", parsedError.message);
    },
  });
}

export function useOptimizeRoute() {
  return useMutation({
    mutationFn: async (data: OptimizeRouteRequest) => {
      const response = await apiClient.post<OptimizedRoute>("/routes/optimize", data);
      return response.data;
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Route optimization failed:", parsedError.message);
    },
  });
}

export function useStartRoute() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await apiClient.post<Route>(`/routes/${id}/start`);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(routeKeys.detail(data.id), data);
      void queryClient.invalidateQueries({ queryKey: routeKeys.lists() });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Start route failed:", parsedError.message);
    },
  });
}

export function useCompleteRoute() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await apiClient.post<Route>(`/routes/${id}/complete`);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(routeKeys.detail(data.id), data);
      void queryClient.invalidateQueries({ queryKey: routeKeys.lists() });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Complete route failed:", parsedError.message);
    },
  });
}

export function useCancelRoute() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await apiClient.post<Route>(`/routes/${id}/cancel`);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(routeKeys.detail(data.id), data);
      void queryClient.invalidateQueries({ queryKey: routeKeys.lists() });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Cancel route failed:", parsedError.message);
    },
  });
}

export function useUpdateWaypointStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      routeId,
      waypointId,
      status,
    }: {
      routeId: string;
      waypointId: string;
      status: "arrived" | "completed";
    }) => {
      const response = await apiClient.patch<Route>(
        `/routes/${routeId}/waypoints/${waypointId}`,
        { status }
      );
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(routeKeys.detail(data.id), data);
      void queryClient.invalidateQueries({ queryKey: routeKeys.lists() });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Update waypoint failed:", parsedError.message);
    },
  });
}

export function useDeleteRoute() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await apiClient.delete(`/routes/${id}`);
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: routeKeys.lists() });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Delete route failed:", parsedError.message);
    },
  });
}
