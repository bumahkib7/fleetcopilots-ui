// ============================================================================
// Location Hooks - Stammdaten (Master Data)
// ============================================================================

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getLocations,
  getLocation,
  createLocation,
  updateLocation,
  deleteLocation,
  geocodeAddress,
  geocodeAddressDirect,
} from "@/lib/api/stammdaten/locations";
import type {
  CreateLocationRequest,
  UpdateLocationRequest,
  LocationFilters,
  GeocodeRequest,
} from "@/types/stammdaten";
import { parseApiError } from "@/lib/api/errors";

// ----------------------------------------------------------------------------
// Query Keys
// ----------------------------------------------------------------------------

export const locationKeys = {
  all: ["stammdaten", "locations"] as const,
  lists: () => [...locationKeys.all, "list"] as const,
  list: (filters?: LocationFilters) => [...locationKeys.lists(), filters] as const,
  details: () => [...locationKeys.all, "detail"] as const,
  detail: (id: string) => [...locationKeys.details(), id] as const,
};

// ----------------------------------------------------------------------------
// Queries
// ----------------------------------------------------------------------------

export function useLocations(filters?: LocationFilters) {
  return useQuery({
    queryKey: locationKeys.list(filters),
    queryFn: () => getLocations(filters),
    staleTime: 60 * 1000, // 1 minute
  });
}

export function useLocation(id: string, enabled = true) {
  return useQuery({
    queryKey: locationKeys.detail(id),
    queryFn: () => getLocation(id),
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// ----------------------------------------------------------------------------
// Mutations
// ----------------------------------------------------------------------------

export function useCreateLocation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateLocationRequest) => createLocation(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: locationKeys.lists() });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Create location failed:", parsedError.message);
    },
  });
}

export function useUpdateLocation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateLocationRequest }) =>
      updateLocation(id, data),
    onSuccess: (location) => {
      void queryClient.invalidateQueries({ queryKey: locationKeys.lists() });
      queryClient.setQueryData(locationKeys.detail(location.id), location);
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Update location failed:", parsedError.message);
    },
  });
}

export function useDeleteLocation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteLocation(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: locationKeys.lists() });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Delete location failed:", parsedError.message);
    },
  });
}

// ----------------------------------------------------------------------------
// Geocoding Mutations
// ----------------------------------------------------------------------------

export function useGeocodeAddress() {
  return useMutation({
    mutationFn: (request: GeocodeRequest) => geocodeAddress(request),
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Geocoding failed:", parsedError.message);
    },
  });
}

export function useGeocodeAddressDirect() {
  return useMutation({
    mutationFn: (request: GeocodeRequest) => geocodeAddressDirect(request),
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Direct geocoding failed:", parsedError.message);
    },
  });
}
