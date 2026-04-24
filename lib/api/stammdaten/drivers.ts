// ============================================================================
// Drivers API Client - Driver Management (Stammdaten)
// ============================================================================

import { apiClient } from "../client";
import type { PaginatedResponse } from "@/types/api";
import type {
  Driver,
  CreateDriverRequest,
  UpdateDriverRequest,
  DriverFilters,
  AddDriverLicenseRequest,
  UpdateDriverLicenseRequest,
  UploadDriverDocumentRequest,
  SetDriverAvailabilityRequest,
  DriverLicense,
  DriverDocument,
} from "@/types/api";

// ----------------------------------------------------------------------------
// Drivers API Client
// ----------------------------------------------------------------------------

export const driversApi = {
  /**
   * Get all drivers with optional filters
   */
  list: async (filters?: DriverFilters): Promise<PaginatedResponse<Driver>> => {
    const params = new URLSearchParams();
    if (filters?.page !== undefined) params.append("page", filters.page.toString());
    if (filters?.pageSize !== undefined) params.append("pageSize", filters.pageSize.toString());
    if (filters?.status) params.append("status", filters.status);
    if (filters?.search) params.append("search", filters.search);

    // Backend returns: { data: { success, message, drivers[], totalElements, totalPages, currentPage, pageSize } }
    const response = await apiClient.get<{
      success: boolean;
      message: string;
      drivers: Driver[];
      totalElements: number;
      totalPages: number;
      currentPage: number;
      pageSize: number;
    }>(`/drivers?${params.toString()}`);

    // The apiClient wraps responses in a data field
    const unwrapped = response as unknown as {
      drivers: Driver[];
      totalElements: number;
      totalPages: number;
      currentPage: number;
      pageSize: number;
    };

    return {
      data: unwrapped.drivers,
      pagination: {
        page: unwrapped.currentPage,
        pageSize: unwrapped.pageSize,
        total: unwrapped.totalElements,
        totalPages: unwrapped.totalPages,
      },
    };
  },

  /**
   * Get a single driver by ID
   */
  getById: async (id: string): Promise<Driver> => {
    const response = await apiClient.get<Driver>(`/drivers/${id}`);
    return response as unknown as Driver;
  },

  /**
   * Create a new driver
   */
  create: async (data: CreateDriverRequest): Promise<Driver> => {
    const response = await apiClient.post<Driver>("/drivers", data);
    return response as unknown as Driver;
  },

  /**
   * Update an existing driver
   */
  update: async (id: string, data: UpdateDriverRequest): Promise<Driver> => {
    const response = await apiClient.put<Driver>(`/drivers/${id}`, data);
    return response as unknown as Driver;
  },

  /**
   * Delete a driver
   */
  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/drivers/${id}`);
  },

  /**
   * Update driver status
   */
  updateStatus: async (id: string, status: Driver["status"]): Promise<Driver> => {
    const response = await apiClient.patch<Driver>(`/drivers/${id}/status`, { status });
    return response as unknown as Driver;
  },

  // ----------------------------------------------------------------------------
  // License Management
  // ----------------------------------------------------------------------------

  /**
   * Add a license to a driver
   */
  addLicense: async (driverId: string, data: AddDriverLicenseRequest): Promise<DriverLicense> => {
    const response = await apiClient.post<DriverLicense>(
      `/drivers/${driverId}/licenses`,
      data
    );
    return response as unknown as DriverLicense;
  },

  /**
   * Update a driver license
   */
  updateLicense: async (
    driverId: string,
    licenseId: string,
    data: UpdateDriverLicenseRequest
  ): Promise<DriverLicense> => {
    const response = await apiClient.put<DriverLicense>(
      `/drivers/${driverId}/licenses/${licenseId}`,
      data
    );
    return response as unknown as DriverLicense;
  },

  /**
   * Delete a driver license
   */
  deleteLicense: async (driverId: string, licenseId: string): Promise<void> => {
    await apiClient.delete(`/drivers/${driverId}/licenses/${licenseId}`);
  },

  // ----------------------------------------------------------------------------
  // Document Management
  // ----------------------------------------------------------------------------

  /**
   * Upload a document for a driver
   */
  uploadDocument: async (driverId: string, data: UploadDriverDocumentRequest): Promise<DriverDocument> => {
    const formData = new FormData();
    formData.append("type", data.type);
    formData.append("name", data.name);
    formData.append("file", data.file);
    if (data.expiryDate) {
      formData.append("expiryDate", data.expiryDate);
    }

    // Use custom fetch for multipart/form-data
    const baseURL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api/v1";
    const response = await fetch(`${baseURL}/drivers/${driverId}/documents`, {
      method: "POST",
      body: formData,
      credentials: "include",
    });

    if (!response.ok) {
      throw new Error(`Upload failed: ${response.statusText}`);
    }

    return response.json();
  },

  /**
   * Delete a driver document
   */
  deleteDocument: async (driverId: string, documentId: string): Promise<void> => {
    await apiClient.delete(`/drivers/${driverId}/documents/${documentId}`);
  },

  /**
   * Get drivers with expiring licenses (within X days)
   */
  getExpiringLicenses: async (days: number = 30): Promise<Driver[]> => {
    const response = await apiClient.get<Driver[]>(`/drivers/expiring-licenses?days=${days}`);
    return response as unknown as Driver[];
  },

  /**
   * Get drivers with expiring documents (within X days)
   */
  getExpiringDocuments: async (days: number = 30): Promise<Driver[]> => {
    const response = await apiClient.get<Driver[]>(`/drivers/expiring-documents?days=${days}`);
    return response as unknown as Driver[];
  },

  // ----------------------------------------------------------------------------
  // Availability Management
  // ----------------------------------------------------------------------------

  /**
   * Set driver availability schedule
   */
  setAvailability: async (driverId: string, data: SetDriverAvailabilityRequest): Promise<Driver> => {
    const response = await apiClient.put<Driver>(`/drivers/${driverId}/availability`, data);
    return response as unknown as Driver;
  },

  /**
   * Get available drivers for a given time range
   */
  getAvailableDrivers: async (startDate: string, endDate: string): Promise<Driver[]> => {
    const params = new URLSearchParams();
    params.append("startDate", startDate);
    params.append("endDate", endDate);

    const response = await apiClient.get<Driver[]>(`/drivers/available?${params.toString()}`);
    return response as unknown as Driver[];
  },

  /**
   * Assign driver to vehicle
   */
  assignToVehicle: async (driverId: string, vehicleId: string): Promise<Driver> => {
    const response = await apiClient.post<Driver>(`/drivers/${driverId}/assign-vehicle`, {
      vehicleId,
    });
    return response as unknown as Driver;
  },

  /**
   * Unassign driver from current vehicle
   */
  unassignFromVehicle: async (driverId: string): Promise<Driver> => {
    const response = await apiClient.post<Driver>(`/drivers/${driverId}/unassign-vehicle`, {});
    return response as unknown as Driver;
  },
};

export default driversApi;
