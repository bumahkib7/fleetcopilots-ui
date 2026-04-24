// ============================================================================
// Trailers React Query Hooks
// ============================================================================

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { TrailerResponse, CreateTrailerRequest, UpdateTrailerRequest, TrailerFilters } from "@/types/stammdaten";
import type { PaginatedResponse } from "@/types/api";
import {
  getTrailers,
  getTrailerById,
  createTrailer,
  updateTrailer,
  deleteTrailer,
  getTrailerStatistics,
} from "@/lib/api/stammdaten/trailers";

// ============================================================================
// Query Keys
// ============================================================================

export const trailerKeys = {
  all: ["trailers"] as const,
  lists: () => [...trailerKeys.all, "list"] as const,
  list: (filters?: TrailerFilters) => [...trailerKeys.lists(), filters] as const,
  details: () => [...trailerKeys.all, "detail"] as const,
  detail: (id: string) => [...trailerKeys.details(), id] as const,
  statistics: () => [...trailerKeys.all, "statistics"] as const,
};

// ============================================================================
// Query Hooks
// ============================================================================

/**
 * Fetch paginated list of trailers with optional filtering
 */
export function useTrailers(filters?: TrailerFilters, page: number = 0, size: number = 20) {
  return useQuery<PaginatedResponse<TrailerResponse>>({
    queryKey: trailerKeys.list({ ...filters, page, size } as any),
    queryFn: () => getTrailers(filters, page, size),
  });
}

/**
 * Fetch a single trailer by ID
 */
export function useTrailer(id: string) {
  return useQuery<TrailerResponse>({
    queryKey: trailerKeys.detail(id),
    queryFn: () => getTrailerById(id),
    enabled: !!id,
  });
}

/**
 * Fetch trailer fleet statistics
 */
export function useTrailerStatistics() {
  return useQuery({
    queryKey: trailerKeys.statistics(),
    queryFn: getTrailerStatistics,
  });
}

// ============================================================================
// Mutation Hooks
// ============================================================================

/**
 * Create a new trailer
 */
export function useCreateTrailer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateTrailerRequest) => createTrailer(request),
    onSuccess: () => {
      // Invalidate trailer lists and statistics
      queryClient.invalidateQueries({ queryKey: trailerKeys.lists() });
      queryClient.invalidateQueries({ queryKey: trailerKeys.statistics() });
    },
  });
}

/**
 * Update an existing trailer
 */
export function useUpdateTrailer(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UpdateTrailerRequest) => updateTrailer(id, request),
    onSuccess: (updatedTrailer) => {
      // Update the detail cache
      queryClient.setQueryData(trailerKeys.detail(id), updatedTrailer);
      // Invalidate lists and statistics
      queryClient.invalidateQueries({ queryKey: trailerKeys.lists() });
      queryClient.invalidateQueries({ queryKey: trailerKeys.statistics() });
    },
  });
}

/**
 * Delete a trailer
 */
export function useDeleteTrailer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteTrailer(id),
    onSuccess: () => {
      // Invalidate all trailer queries
      queryClient.invalidateQueries({ queryKey: trailerKeys.all });
    },
  });
}
