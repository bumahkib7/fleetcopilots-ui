// ============================================================================
// Operating Hours Hooks - Stammdaten (Master Data)
// ============================================================================

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getOperatingHours,
  getOperatingHoursById,
  getAllOperatingHours,
  createOperatingHours,
  updateOperatingHours,
  deleteOperatingHours,
  checkAvailability,
  createException,
  getExceptions,
  deleteException,
} from "@/lib/api/stammdaten/operating-hours";
import type {
  CreateOperatingHoursRequest,
  UpdateOperatingHoursRequest,
  CreateExceptionRequest,
  CheckAvailabilityRequest,
  EntityType,
} from "@/types/stammdaten";
import { parseApiError } from "@/lib/api/errors";

// ----------------------------------------------------------------------------
// Query Keys
// ----------------------------------------------------------------------------

export const operatingHoursKeys = {
  all: ["stammdaten", "operating-hours"] as const,
  lists: () => [...operatingHoursKeys.all, "list"] as const,
  list: (entityType?: EntityType, entityId?: string) =>
    [...operatingHoursKeys.lists(), { entityType, entityId }] as const,
  details: () => [...operatingHoursKeys.all, "detail"] as const,
  detail: (id: string) => [...operatingHoursKeys.details(), id] as const,
  exceptions: () => [...operatingHoursKeys.all, "exceptions"] as const,
  exception: (entityType: EntityType, entityId: string) =>
    [...operatingHoursKeys.exceptions(), { entityType, entityId }] as const,
};

// ----------------------------------------------------------------------------
// Queries
// ----------------------------------------------------------------------------

/**
 * Get operating hours for a specific entity
 */
export function useOperatingHours(entityType: EntityType, entityId: string) {
  return useQuery({
    queryKey: operatingHoursKeys.list(entityType, entityId),
    queryFn: () => getOperatingHours(entityType, entityId),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Get all operating hours (for table view)
 */
export function useAllOperatingHours() {
  return useQuery({
    queryKey: operatingHoursKeys.lists(),
    queryFn: () => getAllOperatingHours(),
    staleTime: 60 * 1000, // 1 minute
  });
}

/**
 * Get operating hours by ID
 */
export function useOperatingHoursById(id: string, enabled = true) {
  return useQuery({
    queryKey: operatingHoursKeys.detail(id),
    queryFn: () => getOperatingHoursById(id),
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Get exceptions for a specific entity
 */
export function useExceptions(entityType: EntityType, entityId: string) {
  return useQuery({
    queryKey: operatingHoursKeys.exception(entityType, entityId),
    queryFn: () => getExceptions(entityType, entityId),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// ----------------------------------------------------------------------------
// Mutations
// ----------------------------------------------------------------------------

/**
 * Create operating hours (weekly schedule)
 */
export function useCreateOperatingHours() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateOperatingHoursRequest) => createOperatingHours(data),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: operatingHoursKeys.lists() });
      void queryClient.invalidateQueries({
        queryKey: operatingHoursKeys.list(variables.entityType, variables.entityId),
      });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Create operating hours failed:", parsedError.message);
    },
  });
}

/**
 * Update operating hours for a specific day
 */
export function useUpdateOperatingHours() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateOperatingHoursRequest }) =>
      updateOperatingHours(id, data),
    onSuccess: (operatingHours) => {
      void queryClient.invalidateQueries({ queryKey: operatingHoursKeys.lists() });
      void queryClient.invalidateQueries({
        queryKey: operatingHoursKeys.list(operatingHours.entityType, operatingHours.entityId),
      });
      queryClient.setQueryData(operatingHoursKeys.detail(operatingHours.id), operatingHours);
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Update operating hours failed:", parsedError.message);
    },
  });
}

/**
 * Delete operating hours
 */
export function useDeleteOperatingHours() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteOperatingHours(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: operatingHoursKeys.lists() });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Delete operating hours failed:", parsedError.message);
    },
  });
}

// ----------------------------------------------------------------------------
// Availability Mutations
// ----------------------------------------------------------------------------

/**
 * Check availability for a specific date and time
 */
export function useCheckAvailability() {
  return useMutation({
    mutationFn: (request: CheckAvailabilityRequest) => checkAvailability(request),
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Check availability failed:", parsedError.message);
    },
  });
}

// ----------------------------------------------------------------------------
// Exception Mutations
// ----------------------------------------------------------------------------

/**
 * Create an exception (holiday, closure, modified hours)
 */
export function useCreateException() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateExceptionRequest) => createException(request),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({
        queryKey: operatingHoursKeys.exception(variables.entityType, variables.entityId),
      });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Create exception failed:", parsedError.message);
    },
  });
}

/**
 * Delete an exception
 */
export function useDeleteException() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteException(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: operatingHoursKeys.exceptions() });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Delete exception failed:", parsedError.message);
    },
  });
}
