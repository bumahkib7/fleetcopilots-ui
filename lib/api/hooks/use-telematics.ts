// ============================================================================
// Telematics & GPS Tracking API Hooks
// ============================================================================

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "../client";
import type {
  VehicleLocation,
  TelematicsData,
  LocationHistory,
} from "@/types/api";

// ----------------------------------------------------------------------------
// Query Keys
// ----------------------------------------------------------------------------

export const telematicsKeys = {
  all: ["telematics"] as const,
  vehicleLocation: (vehicleId: string) =>
    [...telematicsKeys.all, "location", vehicleId] as const,
  vehicleLocations: () => [...telematicsKeys.all, "locations"] as const,
  vehicleTelemetrics: (vehicleId: string) =>
    [...telematicsKeys.all, "data", vehicleId] as const,
  locationHistory: (vehicleId: string, startTime: string, endTime: string) =>
    [...telematicsKeys.all, "history", vehicleId, startTime, endTime] as const,
};

// ----------------------------------------------------------------------------
// Queries
// ----------------------------------------------------------------------------

export function useVehicleLocation(vehicleId: string, enabled = true) {
  return useQuery({
    queryKey: telematicsKeys.vehicleLocation(vehicleId),
    queryFn: async () => {
      const response = await apiClient.get<VehicleLocation>(
        `/telematics/vehicles/${vehicleId}/location`
      );
      return response.data;
    },
    enabled,
    refetchInterval: 10 * 1000, // Refetch every 10 seconds for real-time tracking
    staleTime: 5 * 1000, // 5 seconds
  });
}

export function useAllVehicleLocations() {
  return useQuery({
    queryKey: telematicsKeys.vehicleLocations(),
    queryFn: async () => {
      const response = await apiClient.get<VehicleLocation[]>("/telematics/vehicles/locations");
      return response.data;
    },
    refetchInterval: 15 * 1000, // Refetch every 15 seconds
    staleTime: 5 * 1000, // 5 seconds
  });
}

export function useVehicleTelemetrics(vehicleId: string, enabled = true) {
  return useQuery({
    queryKey: telematicsKeys.vehicleTelemetrics(vehicleId),
    queryFn: async () => {
      const response = await apiClient.get<TelematicsData>(
        `/telematics/vehicles/${vehicleId}/data`
      );
      return response.data;
    },
    enabled,
    refetchInterval: 30 * 1000, // Refetch every 30 seconds
    staleTime: 15 * 1000, // 15 seconds
  });
}

export function useLocationHistory(
  vehicleId: string,
  startTime: string,
  endTime: string,
  enabled = true
) {
  return useQuery({
    queryKey: telematicsKeys.locationHistory(vehicleId, startTime, endTime),
    queryFn: async () => {
      const params = new URLSearchParams({
        startTime,
        endTime,
      });

      const response = await apiClient.get<LocationHistory>(
        `/telematics/vehicles/${vehicleId}/history?${params.toString()}`
      );
      return response.data;
    },
    enabled: enabled && !!startTime && !!endTime,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// ----------------------------------------------------------------------------
// WebSocket Alternative (Polling-based Real-time Updates)
// ----------------------------------------------------------------------------

export function useRealTimeTracking(vehicleIds: string[]) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: [...telematicsKeys.vehicleLocations(), vehicleIds],
    queryFn: async () => {
      const locations = await Promise.all(
        vehicleIds.map(async (id) => {
          const response = await apiClient.get<VehicleLocation>(
            `/telematics/vehicles/${id}/location`
          );
          return response.data;
        })
      );
      return locations;
    },
    refetchInterval: 5 * 1000, // Aggressive polling every 5 seconds
    staleTime: 2 * 1000, // 2 seconds
  });

  // Update individual vehicle location caches when data changes
  if (query.data) {
    query.data.forEach((location) => {
      queryClient.setQueryData(
        telematicsKeys.vehicleLocation(location.vehicleId),
        location
      );
    });
  }

  return query;
}

// ----------------------------------------------------------------------------
// Helper Hooks
// ----------------------------------------------------------------------------

export function useTodayLocationHistory(vehicleId: string, enabled = true) {
  const today = new Date();
  const startOfDay = new Date(today.setHours(0, 0, 0, 0));
  const endOfDay = new Date(today.setHours(23, 59, 59, 999));

  return useLocationHistory(
    vehicleId,
    startOfDay.toISOString(),
    endOfDay.toISOString(),
    enabled
  );
}

export function useLastHourLocationHistory(vehicleId: string, enabled = true) {
  const now = new Date();
  const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);

  return useLocationHistory(vehicleId, oneHourAgo.toISOString(), now.toISOString(), enabled);
}
