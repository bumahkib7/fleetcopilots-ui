// ============================================================================
// Fleet Management API Hooks (Vehicles & Drivers)
// ============================================================================

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "../client";
import type {
  Vehicle,
  Driver,
  CreateVehicleRequest,
  UpdateVehicleRequest,
  CreateDriverRequest,
  UpdateDriverRequest,
  PaginatedResponse,
  VehicleFilters,
  DriverFilters,
} from "@/types/api";
import { parseApiError } from "../errors";

// ----------------------------------------------------------------------------
// Query Keys
// ----------------------------------------------------------------------------

export const fleetKeys = {
  all: ["fleet"] as const,
  vehicles: () => [...fleetKeys.all, "vehicles"] as const,
  vehiclesList: (filters?: VehicleFilters) => [...fleetKeys.vehicles(), "list", filters] as const,
  vehicle: (id: string) => [...fleetKeys.vehicles(), id] as const,
  drivers: () => [...fleetKeys.all, "drivers"] as const,
  driversList: (filters?: DriverFilters) => [...fleetKeys.drivers(), "list", filters] as const,
  driver: (id: string) => [...fleetKeys.drivers(), id] as const,
};

// ----------------------------------------------------------------------------
// Vehicle Queries
// ----------------------------------------------------------------------------

export function useVehicles(filters?: VehicleFilters) {
  return useQuery({
    queryKey: fleetKeys.vehiclesList(filters),
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.page) params.append("page", filters.page.toString());
      if (filters?.pageSize) params.append("pageSize", filters.pageSize.toString());
      if (filters?.status) params.append("status", filters.status);
      if (filters?.fuelType) params.append("fuelType", filters.fuelType);
      if (filters?.search) params.append("search", filters.search);

      const response = await apiClient.get<PaginatedResponse<Vehicle>>(
        `/fleet/vehicles?${params.toString()}`
      );
      return response.data;
    },
    staleTime: 60 * 1000, // 1 minute
  });
}

export function useVehicle(id: string, enabled = true) {
  return useQuery({
    queryKey: fleetKeys.vehicle(id),
    queryFn: async () => {
      const response = await apiClient.get<Vehicle>(`/fleet/vehicles/${id}`);
      return response.data;
    },
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// ----------------------------------------------------------------------------
// Vehicle Mutations
// ----------------------------------------------------------------------------

export function useCreateVehicle() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateVehicleRequest) => {
      const response = await apiClient.post<Vehicle>("/fleet/vehicles", data);
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: fleetKeys.vehicles() });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Create vehicle failed:", parsedError.message);
    },
  });
}

export function useUpdateVehicle() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateVehicleRequest }) => {
      const response = await apiClient.patch<Vehicle>(`/fleet/vehicles/${id}`, data);
      return response.data;
    },
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: fleetKeys.vehicles() });
      queryClient.setQueryData(fleetKeys.vehicle(data.id), data);
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Update vehicle failed:", parsedError.message);
    },
  });
}

export function useDeleteVehicle() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await apiClient.delete(`/fleet/vehicles/${id}`);
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: fleetKeys.vehicles() });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Delete vehicle failed:", parsedError.message);
    },
  });
}

// ----------------------------------------------------------------------------
// Driver Queries
// ----------------------------------------------------------------------------

export function useDrivers(filters?: DriverFilters) {
  return useQuery({
    queryKey: fleetKeys.driversList(filters),
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.page) params.append("page", filters.page.toString());
      if (filters?.pageSize) params.append("pageSize", filters.pageSize.toString());
      if (filters?.status) params.append("status", filters.status);
      if (filters?.search) params.append("search", filters.search);

      const response = await apiClient.get<PaginatedResponse<Driver>>(
        `/fleet/drivers?${params.toString()}`
      );
      return response.data;
    },
    staleTime: 60 * 1000, // 1 minute
  });
}

export function useDriver(id: string, enabled = true) {
  return useQuery({
    queryKey: fleetKeys.driver(id),
    queryFn: async () => {
      const response = await apiClient.get<Driver>(`/fleet/drivers/${id}`);
      return response.data;
    },
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// ----------------------------------------------------------------------------
// Driver Mutations
// ----------------------------------------------------------------------------

export function useCreateDriver() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateDriverRequest) => {
      const response = await apiClient.post<Driver>("/fleet/drivers", data);
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: fleetKeys.drivers() });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Create driver failed:", parsedError.message);
    },
  });
}

export function useUpdateDriver() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateDriverRequest }) => {
      const response = await apiClient.patch<Driver>(`/fleet/drivers/${id}`, data);
      return response.data;
    },
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: fleetKeys.drivers() });
      queryClient.setQueryData(fleetKeys.driver(data.id), data);
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Update driver failed:", parsedError.message);
    },
  });
}

export function useDeleteDriver() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await apiClient.delete(`/fleet/drivers/${id}`);
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: fleetKeys.drivers() });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Delete driver failed:", parsedError.message);
    },
  });
}

// ----------------------------------------------------------------------------
// Optimistic Updates Example (for better UX)
// ----------------------------------------------------------------------------

export function useUpdateVehicleOptimistic() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateVehicleRequest }) => {
      const response = await apiClient.patch<Vehicle>(`/fleet/vehicles/${id}`, data);
      return response.data;
    },
    onMutate: async ({ id, data }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: fleetKeys.vehicle(id) });

      // Snapshot previous value
      const previousVehicle = queryClient.getQueryData<Vehicle>(fleetKeys.vehicle(id));

      // Optimistically update
      if (previousVehicle) {
        queryClient.setQueryData<Vehicle>(fleetKeys.vehicle(id), {
          ...previousVehicle,
          ...data,
          updatedAt: new Date().toISOString(),
        });
      }

      return { previousVehicle };
    },
    onError: (_error, { id }, context) => {
      // Rollback on error
      if (context?.previousVehicle) {
        queryClient.setQueryData(fleetKeys.vehicle(id), context.previousVehicle);
      }
    },
    onSettled: (_data, _error, { id }) => {
      // Always refetch after error or success
      void queryClient.invalidateQueries({ queryKey: fleetKeys.vehicle(id) });
      void queryClient.invalidateQueries({ queryKey: fleetKeys.vehicles() });
    },
  });
}
