// ============================================================================
// Trailers API Client - FleetCopilots
// ALIGNED WITH BACKEND - TrailerController.kt
// ============================================================================

import { apiClient } from "@/lib/api/client";
import type {
  TrailerResponse,
  CreateTrailerRequest,
  UpdateTrailerRequest,
  TrailerFilters,
  TrailerStatistics,
} from "@/types/stammdaten";
import type { PaginatedResponse } from "@/types/api";

// ============================================================================
// API Client Methods
// ============================================================================

/**
 * Get paginated list of trailers with optional filtering
 * GET /api/v1/trailers
 */
export async function getTrailers(
  filters?: TrailerFilters,
  page: number = 0,
  size: number = 20
): Promise<PaginatedResponse<TrailerResponse>> {
  const params = new URLSearchParams();

  // Pagination
  params.append("page", page.toString());
  params.append("size", size.toString());

  // Filters
  if (filters?.licensePlate) params.append("licensePlate", filters.licensePlate);
  if (filters?.trailerTypes?.length) {
    filters.trailerTypes.forEach(type => params.append("trailerTypes", type));
  }
  if (filters?.couplingTypes?.length) {
    filters.couplingTypes.forEach(type => params.append("couplingTypes", type));
  }
  if (filters?.statuses?.length) {
    filters.statuses.forEach(status => params.append("statuses", status));
  }
  if (filters?.depotId) params.append("depotId", filters.depotId);
  if (filters?.minWeightCapacityKg) params.append("minWeightCapacityKg", filters.minWeightCapacityKg.toString());
  if (filters?.maxWeightCapacityKg) params.append("maxWeightCapacityKg", filters.maxWeightCapacityKg.toString());
  if (filters?.minVolumeM3) params.append("minVolumeM3", filters.minVolumeM3.toString());
  if (filters?.maxVolumeM3) params.append("maxVolumeM3", filters.maxVolumeM3.toString());
  if (filters?.hasRefrigeration !== undefined) params.append("hasRefrigeration", filters.hasRefrigeration.toString());
  if (filters?.isHazmatCertified !== undefined) params.append("isHazmatCertified", filters.isHazmatCertified.toString());
  if (filters?.isFoodGrade !== undefined) params.append("isFoodGrade", filters.isFoodGrade.toString());
  if (filters?.isAvailable !== undefined) params.append("isAvailable", filters.isAvailable.toString());
  if (filters?.isCoupled !== undefined) params.append("isCoupled", filters.isCoupled.toString());
  if (filters?.manufacturer) params.append("manufacturer", filters.manufacturer);
  if (filters?.yearFrom) params.append("yearFrom", filters.yearFrom.toString());
  if (filters?.yearTo) params.append("yearTo", filters.yearTo.toString());
  if (filters?.search) params.append("search", filters.search);

  const endpoint = `/trailers?${params.toString()}`;

  const response = await apiClient.get<{
    success: boolean;
    message: string;
    trailers: TrailerResponse[];
    totalElements: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
    statistics?: TrailerStatistics;
  }>(endpoint);

  const unwrapped = response as unknown as {
    trailers: TrailerResponse[];
    totalElements: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
    statistics?: TrailerStatistics;
  };

  return {
    data: unwrapped.trailers,
    pagination: {
      page: unwrapped.currentPage,
      pageSize: unwrapped.pageSize,
      total: unwrapped.totalElements,
      totalPages: unwrapped.totalPages,
    },
  };
}

/**
 * Get a single trailer by ID
 * GET /api/v1/trailers/{id}
 */
export async function getTrailerById(id: string): Promise<TrailerResponse> {
  const response = await apiClient.get<{
    success: boolean;
    message: string;
    trailer: TrailerResponse;
  }>(`/trailers/${id}`);

  const unwrapped = response as unknown as {
    trailer: TrailerResponse;
  };
  return unwrapped.trailer;
}

/**
 * Create a new trailer
 * POST /api/v1/trailers
 */
export async function createTrailer(
  request: CreateTrailerRequest
): Promise<TrailerResponse> {
  const response = await apiClient.post<{
    success: boolean;
    message: string;
    trailer: TrailerResponse;
  }>("/trailers", request);

  const unwrapped = response as unknown as {
    trailer: TrailerResponse;
  };
  return unwrapped.trailer;
}

/**
 * Update an existing trailer
 * PUT /api/v1/trailers/{id}
 */
export async function updateTrailer(
  id: string,
  request: UpdateTrailerRequest
): Promise<TrailerResponse> {
  const response = await apiClient.put<{
    success: boolean;
    message: string;
    trailer: TrailerResponse;
  }>(`/trailers/${id}`, request);

  const unwrapped = response as unknown as {
    trailer: TrailerResponse;
  };
  return unwrapped.trailer;
}

/**
 * Delete a trailer
 * DELETE /api/v1/trailers/{id}
 */
export async function deleteTrailer(id: string): Promise<void> {
  await apiClient.delete(`/trailers/${id}`);
}

/**
 * Get trailer fleet statistics
 * GET /api/v1/trailers/statistics
 */
export async function getTrailerStatistics(): Promise<TrailerStatistics> {
  const response = await apiClient.get<{
    success: boolean;
    message: string;
    statistics: TrailerStatistics;
  }>("/trailers/statistics");

  const unwrapped = response as unknown as {
    statistics: TrailerStatistics;
  };
  return unwrapped.statistics;
}
