// ============================================================================
// Vehicles API Client - Stammdaten (Master Data)
// ============================================================================

import { apiClient } from "../client";
import type {
  Vehicle,
  CreateVehicleRequest,
  UpdateVehicleRequest,
  VehicleFilters,
} from "@/types/stammdaten";
import type { PaginatedResponse } from "@/types/api";

const VEHICLES_ENDPOINT = "/vehicles";

// ----------------------------------------------------------------------------
// Query Functions
// ----------------------------------------------------------------------------

export async function getVehicles(filters?: VehicleFilters): Promise<PaginatedResponse<Vehicle>> {
  const params = new URLSearchParams();

  if (filters?.page !== undefined) params.append("page", filters.page.toString());
  if (filters?.pageSize !== undefined) params.append("pageSize", filters.pageSize.toString());
  if (filters?.vehicleType) params.append("vehicleType", filters.vehicleType);
  if (filters?.status) params.append("status", filters.status);
  if (filters?.search) params.append("search", filters.search);

  const queryString = params.toString();
  const endpoint = queryString ? `${VEHICLES_ENDPOINT}?${queryString}` : VEHICLES_ENDPOINT;

  const response = await apiClient.get<{
    success: boolean;
    message: string;
    vehicles: Vehicle[];
    totalElements: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
  }>(endpoint);

  // Unwrap backend response
  const unwrapped = response as unknown as {
    vehicles: Vehicle[];
    totalElements: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
  };

  return {
    data: unwrapped.vehicles,
    pagination: {
      page: unwrapped.currentPage,
      pageSize: unwrapped.pageSize,
      total: unwrapped.totalElements,
      totalPages: unwrapped.totalPages,
    },
  };
}

export async function getVehicle(id: string): Promise<Vehicle> {
  const response = await apiClient.get<Vehicle>(`${VEHICLES_ENDPOINT}/${id}`);
  return response as unknown as Vehicle;
}

// ----------------------------------------------------------------------------
// Mutation Functions
// ----------------------------------------------------------------------------

export async function createVehicle(data: CreateVehicleRequest): Promise<Vehicle> {
  const response = await apiClient.post<Vehicle>(VEHICLES_ENDPOINT, data);
  return response as unknown as Vehicle;
}

export async function updateVehicle(id: string, data: UpdateVehicleRequest): Promise<Vehicle> {
  const response = await apiClient.put<Vehicle>(`${VEHICLES_ENDPOINT}/${id}`, data);
  return response as unknown as Vehicle;
}

export async function deleteVehicle(id: string): Promise<void> {
  await apiClient.delete(`${VEHICLES_ENDPOINT}/${id}`);
}

// ----------------------------------------------------------------------------
// Export as default object (matches other API clients pattern)
// ----------------------------------------------------------------------------

export const vehiclesApi = {
  list: getVehicles,
  getById: getVehicle,
  create: createVehicle,
  update: updateVehicle,
  delete: deleteVehicle,
};

export default vehiclesApi;
