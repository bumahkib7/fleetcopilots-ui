// ============================================================================
// Driver Hooks - React Query hooks for driver management
// ============================================================================

"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { driversApi } from "@/lib/api/stammdaten/drivers";
import type {
  Driver,
  CreateDriverRequest,
  UpdateDriverRequest,
  DriverFilters,
  AddDriverLicenseRequest,
  UpdateDriverLicenseRequest,
  UploadDriverDocumentRequest,
  SetDriverAvailabilityRequest,
} from "@/types/api";

// ----------------------------------------------------------------------------
// Query Keys
// ----------------------------------------------------------------------------

export const driverKeys = {
  all: ["drivers"] as const,
  lists: () => [...driverKeys.all, "list"] as const,
  list: (filters?: DriverFilters) => [...driverKeys.lists(), filters] as const,
  details: () => [...driverKeys.all, "detail"] as const,
  detail: (id: string) => [...driverKeys.details(), id] as const,
  expiring: (type: "licenses" | "documents", days: number) =>
    [...driverKeys.all, "expiring", type, days] as const,
  available: (startDate: string, endDate: string) =>
    [...driverKeys.all, "available", startDate, endDate] as const,
};

// ----------------------------------------------------------------------------
// Query Hooks
// ----------------------------------------------------------------------------

/**
 * Get all drivers with optional filters
 */
export function useDrivers(filters?: DriverFilters) {
  return useQuery({
    queryKey: driverKeys.list(filters),
    queryFn: () => driversApi.list(filters),
  });
}

/**
 * Get a single driver by ID
 */
export function useDriver(id: string) {
  return useQuery({
    queryKey: driverKeys.detail(id),
    queryFn: () => driversApi.getById(id),
    enabled: !!id,
  });
}

/**
 * Get drivers with expiring licenses
 */
export function useExpiringLicenses(days: number = 30) {
  return useQuery({
    queryKey: driverKeys.expiring("licenses", days),
    queryFn: () => driversApi.getExpiringLicenses(days),
  });
}

/**
 * Get drivers with expiring documents
 */
export function useExpiringDocuments(days: number = 30) {
  return useQuery({
    queryKey: driverKeys.expiring("documents", days),
    queryFn: () => driversApi.getExpiringDocuments(days),
  });
}

/**
 * Get available drivers for a time range
 */
export function useAvailableDrivers(startDate: string, endDate: string) {
  return useQuery({
    queryKey: driverKeys.available(startDate, endDate),
    queryFn: () => driversApi.getAvailableDrivers(startDate, endDate),
    enabled: !!startDate && !!endDate,
  });
}

// ----------------------------------------------------------------------------
// Mutation Hooks
// ----------------------------------------------------------------------------

/**
 * Create a new driver
 */
export function useCreateDriver() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateDriverRequest) => driversApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: driverKeys.lists() });
    },
  });
}

/**
 * Update an existing driver
 */
export function useUpdateDriver() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateDriverRequest }) =>
      driversApi.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: driverKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: driverKeys.lists() });
    },
  });
}

/**
 * Delete a driver
 */
export function useDeleteDriver() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => driversApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: driverKeys.lists() });
    },
  });
}

/**
 * Update driver status
 */
export function useUpdateDriverStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: Driver["status"] }) =>
      driversApi.updateStatus(id, status),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: driverKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: driverKeys.lists() });
    },
  });
}

// ----------------------------------------------------------------------------
// License Management Mutations
// ----------------------------------------------------------------------------

/**
 * Add a license to a driver
 */
export function useAddDriverLicense() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ driverId, data }: { driverId: string; data: AddDriverLicenseRequest }) =>
      driversApi.addLicense(driverId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: driverKeys.detail(variables.driverId) });
    },
  });
}

/**
 * Update a driver license
 */
export function useUpdateDriverLicense() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      driverId,
      licenseId,
      data,
    }: {
      driverId: string;
      licenseId: string;
      data: UpdateDriverLicenseRequest;
    }) => driversApi.updateLicense(driverId, licenseId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: driverKeys.detail(variables.driverId) });
    },
  });
}

/**
 * Delete a driver license
 */
export function useDeleteDriverLicense() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ driverId, licenseId }: { driverId: string; licenseId: string }) =>
      driversApi.deleteLicense(driverId, licenseId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: driverKeys.detail(variables.driverId) });
    },
  });
}

// ----------------------------------------------------------------------------
// Document Management Mutations
// ----------------------------------------------------------------------------

/**
 * Upload a document for a driver
 */
export function useUploadDriverDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ driverId, data }: { driverId: string; data: UploadDriverDocumentRequest }) =>
      driversApi.uploadDocument(driverId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: driverKeys.detail(variables.driverId) });
    },
  });
}

/**
 * Delete a driver document
 */
export function useDeleteDriverDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ driverId, documentId }: { driverId: string; documentId: string }) =>
      driversApi.deleteDocument(driverId, documentId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: driverKeys.detail(variables.driverId) });
    },
  });
}

// ----------------------------------------------------------------------------
// Availability Management Mutations
// ----------------------------------------------------------------------------

/**
 * Set driver availability schedule
 */
export function useSetDriverAvailability() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ driverId, data }: { driverId: string; data: SetDriverAvailabilityRequest }) =>
      driversApi.setAvailability(driverId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: driverKeys.detail(variables.driverId) });
    },
  });
}

/**
 * Assign driver to vehicle
 */
export function useAssignDriverToVehicle() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ driverId, vehicleId }: { driverId: string; vehicleId: string }) =>
      driversApi.assignToVehicle(driverId, vehicleId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: driverKeys.detail(variables.driverId) });
      queryClient.invalidateQueries({ queryKey: driverKeys.lists() });
    },
  });
}

/**
 * Unassign driver from vehicle
 */
export function useUnassignDriverFromVehicle() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (driverId: string) => driversApi.unassignFromVehicle(driverId),
    onSuccess: (_, driverId) => {
      queryClient.invalidateQueries({ queryKey: driverKeys.detail(driverId) });
      queryClient.invalidateQueries({ queryKey: driverKeys.lists() });
    },
  });
}
