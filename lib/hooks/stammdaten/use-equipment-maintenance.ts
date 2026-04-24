// ============================================================================
// Equipment Maintenance Hooks - Stammdaten (Master Data)
// ============================================================================

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getMaintenanceRecords,
  getMaintenanceById,
  createMaintenance,
  updateMaintenance,
  deleteMaintenance,
  getMaintenanceStatistics,
} from "@/lib/api/stammdaten/equipment-maintenance";
import type {
  CreateEquipmentMaintenanceRequest,
  UpdateEquipmentMaintenanceRequest,
  MaintenanceFilterRequest,
} from "@/types/stammdaten";
import { parseApiError } from "@/lib/api/errors";

// ----------------------------------------------------------------------------
// Query Keys
// ----------------------------------------------------------------------------

export const maintenanceKeys = {
  all: ["stammdaten", "equipment-maintenance"] as const,
  lists: () => [...maintenanceKeys.all, "list"] as const,
  list: (filters?: MaintenanceFilterRequest) => [...maintenanceKeys.lists(), filters] as const,
  details: () => [...maintenanceKeys.all, "detail"] as const,
  detail: (id: string) => [...maintenanceKeys.details(), id] as const,
  statistics: () => [...maintenanceKeys.all, "statistics"] as const,
};

// ----------------------------------------------------------------------------
// Queries
// ----------------------------------------------------------------------------

export function useMaintenanceRecords(filters?: MaintenanceFilterRequest) {
  return useQuery({
    queryKey: maintenanceKeys.list(filters),
    queryFn: () => getMaintenanceRecords(filters),
    staleTime: 60 * 1000, // 1 minute
  });
}

export function useMaintenance(id: string, enabled = true) {
  return useQuery({
    queryKey: maintenanceKeys.detail(id),
    queryFn: () => getMaintenanceById(id),
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useMaintenanceStatistics() {
  return useQuery({
    queryKey: maintenanceKeys.statistics(),
    queryFn: () => getMaintenanceStatistics(),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

// ----------------------------------------------------------------------------
// Mutations
// ----------------------------------------------------------------------------

export function useCreateMaintenance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateEquipmentMaintenanceRequest) => createMaintenance(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: maintenanceKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: maintenanceKeys.statistics() });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Create maintenance failed:", parsedError.message);
    },
  });
}

export function useUpdateMaintenance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateEquipmentMaintenanceRequest }) =>
      updateMaintenance(id, data),
    onSuccess: (maintenance) => {
      void queryClient.invalidateQueries({ queryKey: maintenanceKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: maintenanceKeys.statistics() });
      queryClient.setQueryData(maintenanceKeys.detail(maintenance.id), maintenance);
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Update maintenance failed:", parsedError.message);
    },
  });
}

export function useDeleteMaintenance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteMaintenance(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: maintenanceKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: maintenanceKeys.statistics() });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Delete maintenance failed:", parsedError.message);
    },
  });
}
