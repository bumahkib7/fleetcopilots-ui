// ============================================================================
// Equipment Maintenance API Client - Stammdaten (Master Data)
// ============================================================================

import { apiClient } from "../client";
import type {
  EquipmentMaintenanceResponse,
  CreateEquipmentMaintenanceRequest,
  UpdateEquipmentMaintenanceRequest,
  MaintenanceFilterRequest,
  MaintenanceStatistics,
  EquipmentMaintenanceListResponse,
  EquipmentMaintenanceDetailResponse,
  MaintenanceStatisticsResponse,
} from "@/types/stammdaten";
import type { PaginatedResponse } from "@/types/api";

const MAINTENANCE_ENDPOINT = "/equipment-maintenance";

// ----------------------------------------------------------------------------
// Query Functions
// ----------------------------------------------------------------------------

export async function getMaintenanceRecords(
  filters?: MaintenanceFilterRequest
): Promise<PaginatedResponse<EquipmentMaintenanceResponse>> {
  const params = new URLSearchParams();

  if (filters?.page !== undefined) params.append("page", filters.page.toString());
  if (filters?.pageSize !== undefined) params.append("pageSize", filters.pageSize.toString());
  if (filters?.vehicleId) params.append("vehicleId", filters.vehicleId);
  if (filters?.trailerId) params.append("trailerId", filters.trailerId);
  if (filters?.maintenanceTypes?.length) {
    filters.maintenanceTypes.forEach((type) => params.append("maintenanceTypes", type));
  }
  if (filters?.statuses?.length) {
    filters.statuses.forEach((status) => params.append("statuses", status));
  }
  if (filters?.startDate) params.append("startDate", filters.startDate);
  if (filters?.endDate) params.append("endDate", filters.endDate);
  if (filters?.minCost !== undefined) params.append("minCost", filters.minCost.toString());
  if (filters?.maxCost !== undefined) params.append("maxCost", filters.maxCost.toString());
  if (filters?.search) params.append("search", filters.search);

  const queryString = params.toString();
  const endpoint = queryString ? `${MAINTENANCE_ENDPOINT}?${queryString}` : MAINTENANCE_ENDPOINT;

  const response = await apiClient.get<EquipmentMaintenanceListResponse>(endpoint);

  // Unwrap backend response
  const unwrapped = response as unknown as EquipmentMaintenanceListResponse;

  return {
    data: unwrapped.maintenanceRecords,
    pagination: {
      page: unwrapped.currentPage,
      pageSize: unwrapped.pageSize,
      total: unwrapped.totalElements,
      totalPages: unwrapped.totalPages,
    },
  };
}

export async function getMaintenanceById(id: string): Promise<EquipmentMaintenanceResponse> {
  const response = await apiClient.get<EquipmentMaintenanceDetailResponse>(
    `${MAINTENANCE_ENDPOINT}/${id}`
  );

  const unwrapped = response as unknown as EquipmentMaintenanceDetailResponse;

  if (!unwrapped.maintenanceRecord) {
    throw new Error("Maintenance record not found");
  }

  return unwrapped.maintenanceRecord;
}

export async function getMaintenanceStatistics(): Promise<MaintenanceStatistics> {
  const response = await apiClient.get<MaintenanceStatisticsResponse>(
    `${MAINTENANCE_ENDPOINT}/statistics`
  );

  const unwrapped = response as unknown as MaintenanceStatisticsResponse;
  return unwrapped.statistics;
}

// ----------------------------------------------------------------------------
// Mutation Functions
// ----------------------------------------------------------------------------

export async function createMaintenance(
  data: CreateEquipmentMaintenanceRequest
): Promise<EquipmentMaintenanceResponse> {
  const response = await apiClient.post<EquipmentMaintenanceDetailResponse>(
    MAINTENANCE_ENDPOINT,
    data
  );

  const unwrapped = response as unknown as EquipmentMaintenanceDetailResponse;

  if (!unwrapped.maintenanceRecord) {
    throw new Error("Failed to create maintenance record");
  }

  return unwrapped.maintenanceRecord;
}

export async function updateMaintenance(
  id: string,
  data: UpdateEquipmentMaintenanceRequest
): Promise<EquipmentMaintenanceResponse> {
  const response = await apiClient.put<EquipmentMaintenanceDetailResponse>(
    `${MAINTENANCE_ENDPOINT}/${id}`,
    data
  );

  const unwrapped = response as unknown as EquipmentMaintenanceDetailResponse;

  if (!unwrapped.maintenanceRecord) {
    throw new Error("Failed to update maintenance record");
  }

  return unwrapped.maintenanceRecord;
}

export async function deleteMaintenance(id: string): Promise<void> {
  await apiClient.delete(`${MAINTENANCE_ENDPOINT}/${id}`);
}

// ----------------------------------------------------------------------------
// Export as default object (matches other API clients pattern)
// ----------------------------------------------------------------------------

export const equipmentMaintenanceApi = {
  list: getMaintenanceRecords,
  getById: getMaintenanceById,
  create: createMaintenance,
  update: updateMaintenance,
  delete: deleteMaintenance,
  getStatistics: getMaintenanceStatistics,
};

export default equipmentMaintenanceApi;
