// ============================================================================
// Tours API Client - Route/Tour Management
// ============================================================================

import { apiClient } from "../client";
import type { PaginatedResponse } from "@/types/api";
import type {
  Route,
  CreateRouteRequest,
  RouteFilters,
  OptimizeRouteRequest,
  OptimizedRoute,
} from "../types/planning";

// ----------------------------------------------------------------------------
// Tours API Client
// ----------------------------------------------------------------------------

export const toursApi = {
  /**
   * Get all tours/routes with optional filters
   */
  list: async (filters?: RouteFilters): Promise<PaginatedResponse<Route>> => {
    const params = new URLSearchParams();
    if (filters?.page !== undefined) params.append("page", filters.page.toString());
    if (filters?.pageSize !== undefined) params.append("pageSize", filters.pageSize.toString());
    if (filters?.status) params.append("status", filters.status);
    if (filters?.vehicleId) params.append("vehicleId", filters.vehicleId);
    if (filters?.driverId) params.append("driverId", filters.driverId);
    if (filters?.startDate) params.append("startDate", filters.startDate);
    if (filters?.endDate) params.append("endDate", filters.endDate);

    // Backend returns: { success, message, routes[], totalElements, totalPages, currentPage, pageSize }
    // apiClient.get wraps response in ApiResponse: { data: T }
    const response = await apiClient.get<{
      success: boolean;
      message: string;
      routes: Route[];
      totalElements: number;
      totalPages: number;
      currentPage: number;
      pageSize: number;
    }>(`/routes?${params.toString()}`);

    // response.data contains the backend response
    const backendData = response.data;

    // Transform to match PaginatedResponse interface
    return {
      data: backendData?.routes || [],
      pagination: {
        page: backendData?.currentPage || 0,
        pageSize: backendData?.pageSize || 20,
        total: backendData?.totalElements || 0,
        totalPages: backendData?.totalPages || 0,
      },
    };
  },

  /**
   * Get a single tour by ID
   */
  getById: async (id: string): Promise<Route> => {
    const response = await apiClient.get<Route>(`/routes/${id}`);
    return response.data;
  },

  /**
   * Create a new tour/route
   */
  create: async (data: CreateRouteRequest): Promise<Route> => {
    const response = await apiClient.post<Route>("/routes", data);
    return response.data;
  },

  /**
   * Update an existing tour
   */
  update: async (id: string, data: Partial<Route>): Promise<Route> => {
    const response = await apiClient.put<Route>(`/routes/${id}`, data);
    return response.data;
  },

  /**
   * Delete a tour
   */
  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/routes/${id}`);
  },

  /**
   * Start a tour
   */
  start: async (id: string): Promise<Route> => {
    const response = await apiClient.post<Route>(`/routes/${id}/start`);
    return response.data;
  },

  /**
   * Complete a tour
   */
  complete: async (id: string): Promise<Route> => {
    const response = await apiClient.post<Route>(`/routes/${id}/complete`);
    return response.data;
  },

  /**
   * Cancel a tour
   */
  cancel: async (id: string): Promise<Route> => {
    const response = await apiClient.post<Route>(`/routes/${id}/cancel`);
    return response.data;
  },

  /**
   * Optimize a route
   */
  optimize: async (data: OptimizeRouteRequest): Promise<OptimizedRoute> => {
    const response = await apiClient.post<OptimizedRoute>("/routes/optimize", data);
    return response.data;
  },

  /**
   * Get active/in-progress tours
   */
  getActive: async (): Promise<Route[]> => {
    const response = await apiClient.get<Route[]>("/routes/active");
    return response.data;
  },

  /**
   * Get tour optimization suggestions
   */
  getOptimizationSuggestions: async (id: string): Promise<OptimizedRoute> => {
    const response = await apiClient.get<OptimizedRoute>(`/routes/${id}/optimization`);
    return response.data;
  },

  /**
   * Update waypoint status
   */
  updateWaypoint: async (
    routeId: string,
    waypointId: string,
    status: "arrived" | "completed"
  ): Promise<Route> => {
    const response = await apiClient.patch<Route>(
      `/routes/${routeId}/waypoints/${waypointId}`,
      { status }
    );
    return response.data;
  },
};

export default toursApi;
