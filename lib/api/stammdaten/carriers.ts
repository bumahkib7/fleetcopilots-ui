// ============================================================================
// Carriers API Client - Stammdaten (Master Data)
// ============================================================================

import { apiClient } from "../client";
import type {
  Carrier,
  CreateCarrierRequest,
  UpdateCarrierRequest,
  CarrierFilters,
  CarrierFleetInfo,
  CarrierPerformanceHistory,
} from "@/types/stammdaten";
import type { PaginatedResponse } from "@/types/api";

const CARRIERS_ENDPOINT = "/carriers";

// ----------------------------------------------------------------------------
// Query Functions
// ----------------------------------------------------------------------------

export async function getCarriers(filters?: CarrierFilters): Promise<PaginatedResponse<Carrier>> {
  const params = new URLSearchParams();

  if (filters?.page !== undefined) params.append("page", filters.page.toString());
  if (filters?.pageSize !== undefined) params.append("pageSize", filters.pageSize.toString());
  if (filters?.status) params.append("status", filters.status);
  if (filters?.serviceType) params.append("serviceType", filters.serviceType);
  if (filters?.region) params.append("region", filters.region);
  if (filters?.search) params.append("search", filters.search);

  const queryString = params.toString();
  const endpoint = queryString ? `${CARRIERS_ENDPOINT}?${queryString}` : CARRIERS_ENDPOINT;

  const response = await apiClient.get<{
    success: boolean;
    message: string;
    carriers: Carrier[];
    totalElements: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
  }>(endpoint);

  // Unwrap backend response
  const unwrapped = response as unknown as {
    carriers: Carrier[];
    totalElements: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
  };

  return {
    data: unwrapped.carriers,
    pagination: {
      page: unwrapped.currentPage,
      pageSize: unwrapped.pageSize,
      total: unwrapped.totalElements,
      totalPages: unwrapped.totalPages,
    },
  };
}

export async function getCarrier(id: string): Promise<Carrier> {
  const response = await apiClient.get<Carrier>(`${CARRIERS_ENDPOINT}/${id}`);
  return response as unknown as Carrier;
}

export async function getCarrierFleet(id: string): Promise<CarrierFleetInfo> {
  const response = await apiClient.get<CarrierFleetInfo>(`${CARRIERS_ENDPOINT}/${id}/fleet`);
  return response as unknown as CarrierFleetInfo;
}

export async function getCarrierPerformance(id: string, months: number = 12): Promise<CarrierPerformanceHistory[]> {
  const response = await apiClient.get<CarrierPerformanceHistory[]>(
    `${CARRIERS_ENDPOINT}/${id}/performance?months=${months}`
  );
  return response as unknown as CarrierPerformanceHistory[];
}

// ----------------------------------------------------------------------------
// Mutation Functions
// ----------------------------------------------------------------------------

export async function createCarrier(data: CreateCarrierRequest): Promise<Carrier> {
  const response = await apiClient.post<Carrier>(CARRIERS_ENDPOINT, data);
  return response as unknown as Carrier;
}

export async function updateCarrier(id: string, data: UpdateCarrierRequest): Promise<Carrier> {
  const response = await apiClient.put<Carrier>(`${CARRIERS_ENDPOINT}/${id}`, data);
  return response as unknown as Carrier;
}

export async function deleteCarrier(id: string): Promise<void> {
  await apiClient.delete(`${CARRIERS_ENDPOINT}/${id}`);
}

// ----------------------------------------------------------------------------
// Export as default object (matches other API clients pattern)
// ----------------------------------------------------------------------------

export const carriersApi = {
  list: getCarriers,
  getById: getCarrier,
  getFleet: getCarrierFleet,
  getPerformance: getCarrierPerformance,
  create: createCarrier,
  update: updateCarrier,
  delete: deleteCarrier,
};

export default carriersApi;
