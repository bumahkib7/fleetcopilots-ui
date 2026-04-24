// ============================================================================
// Compliance API Hooks - EU 561/2006 & DSGVO
// ============================================================================

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "../client";
import type {
  EU561DrivingStatus,
  DataExportRequest,
  DataExportResponse,
  AccountDeletionRequest,
  AccountDeletionResponse,
} from "@/types/api";
import { parseApiError } from "../errors";

// ----------------------------------------------------------------------------
// Query Keys
// ----------------------------------------------------------------------------

export const complianceKeys = {
  all: ["compliance"] as const,
  drivingStatus: (driverId: string) => [...complianceKeys.all, "driving-status", driverId] as const,
  dataExports: () => [...complianceKeys.all, "data-exports"] as const,
  dataExport: (exportId: string) => [...complianceKeys.dataExports(), exportId] as const,
};

// ----------------------------------------------------------------------------
// EU 561 Compliance Queries
// ----------------------------------------------------------------------------

/**
 * Fetch current driving status for a driver (EU 561/2006)
 * NOTE: Backend hooks currently commented out (audit finding #1)
 * This will return mock/fallback data until backend is fixed
 */
export function useDrivingStatus(driverId: string, enabled = true) {
  return useQuery({
    queryKey: complianceKeys.drivingStatus(driverId),
    queryFn: async () => {
      try {
        const response = await apiClient.get<EU561DrivingStatus>(
          `/compliance/eu561/drivers/${driverId}/status`
        );
        return response.data;
      } catch (error) {
        // Fallback for when backend endpoint is not available
        const parsedError = parseApiError(error);
        console.warn("EU 561 endpoint unavailable (expected):", parsedError.message);

        // Return mock data structure
        const mockStatus: EU561DrivingStatus = {
          driverId,
          currentDrivingTime: 0,
          dailyDrivingTime: 0,
          weeklyDrivingTime: 0,
          biWeeklyDrivingTime: 0,
          breakDue: false,
          blockDue: false,
          limits: {
            continuousDrivingLimit: 270, // 4.5h
            dailyDrivingLimit: 540, // 9h
            weeklyDrivingLimit: 3360, // 56h
            biWeeklyDrivingLimit: 5400, // 90h
          },
          warnings: [],
        };
        return mockStatus;
      }
    },
    enabled,
    refetchInterval: 60 * 1000, // Refresh every minute
    staleTime: 30 * 1000, // 30 seconds
  });
}

// ----------------------------------------------------------------------------
// DSGVO / GDPR Data Export (Art. 15)
// ----------------------------------------------------------------------------

export function useRequestDataExport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: Omit<DataExportRequest, "userId">) => {
      const response = await apiClient.post<DataExportResponse>(
        "/gdpr/data-export",
        data
      );
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: complianceKeys.dataExports() });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Data export request failed:", parsedError.message);
    },
  });
}

export function useDataExportStatus(exportId: string, enabled = true) {
  return useQuery({
    queryKey: complianceKeys.dataExport(exportId),
    queryFn: async () => {
      const response = await apiClient.get<DataExportResponse>(
        `/gdpr/data-export/${exportId}`
      );
      return response.data;
    },
    enabled,
    refetchInterval: (query) => {
      // Stop polling once completed or failed
      return query.state.data?.status === "processing" ? 3000 : false;
    },
    staleTime: 30 * 1000,
  });
}

// ----------------------------------------------------------------------------
// DSGVO / GDPR Account Deletion (Art. 17)
// ----------------------------------------------------------------------------

export function useRequestAccountDeletion() {
  return useMutation({
    mutationFn: async (data: Omit<AccountDeletionRequest, "userId">) => {
      const response = await apiClient.post<AccountDeletionResponse>(
        "/gdpr/delete-account",
        data
      );
      return response.data;
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Account deletion request failed:", parsedError.message);
    },
  });
}

export function useGenerateDeleteCode() {
  return useMutation({
    mutationFn: async () => {
      const response = await apiClient.post<{ code: string; expiresAt: string }>(
        "/gdpr/generate-delete-code"
      );
      return response.data;
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Generate delete code failed:", parsedError.message);
    },
  });
}
