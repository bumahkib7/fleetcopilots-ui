// ============================================================================
// Carrier Hooks - React Query hooks for carrier management
// ============================================================================

"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getCarriers,
  getCarrier,
  getCarrierFleet,
  getCarrierPerformance,
  createCarrier,
  updateCarrier,
  deleteCarrier,
} from "@/lib/api/stammdaten/carriers";
import type {
  Carrier,
  CreateCarrierRequest,
  UpdateCarrierRequest,
  CarrierFilters,
} from "@/types/stammdaten";

// ----------------------------------------------------------------------------
// Query Keys
// ----------------------------------------------------------------------------

export const carrierKeys = {
  all: ["carriers"] as const,
  lists: () => [...carrierKeys.all, "list"] as const,
  list: (filters?: CarrierFilters) => [...carrierKeys.lists(), filters] as const,
  details: () => [...carrierKeys.all, "detail"] as const,
  detail: (id: string) => [...carrierKeys.details(), id] as const,
  fleet: (id: string) => [...carrierKeys.all, "fleet", id] as const,
  performance: (id: string, months: number) => [...carrierKeys.all, "performance", id, months] as const,
};

// ----------------------------------------------------------------------------
// Query Hooks
// ----------------------------------------------------------------------------

/**
 * Get all carriers with optional filters
 */
export function useCarriers(filters?: CarrierFilters) {
  return useQuery({
    queryKey: carrierKeys.list(filters),
    queryFn: () => getCarriers(filters),
  });
}

/**
 * Get a single carrier by ID
 */
export function useCarrier(id: string) {
  return useQuery({
    queryKey: carrierKeys.detail(id),
    queryFn: () => getCarrier(id),
    enabled: !!id,
  });
}

/**
 * Get carrier fleet information
 */
export function useCarrierFleet(id: string) {
  return useQuery({
    queryKey: carrierKeys.fleet(id),
    queryFn: () => getCarrierFleet(id),
    enabled: !!id,
  });
}

/**
 * Get carrier performance history
 */
export function useCarrierPerformance(id: string, months: number = 12) {
  return useQuery({
    queryKey: carrierKeys.performance(id, months),
    queryFn: () => getCarrierPerformance(id, months),
    enabled: !!id,
  });
}

// ----------------------------------------------------------------------------
// Mutation Hooks
// ----------------------------------------------------------------------------

/**
 * Create a new carrier
 */
export function useCreateCarrier() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateCarrierRequest) => createCarrier(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: carrierKeys.lists() });
    },
  });
}

/**
 * Update an existing carrier
 */
export function useUpdateCarrier() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCarrierRequest }) =>
      updateCarrier(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: carrierKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: carrierKeys.lists() });
    },
  });
}

/**
 * Delete a carrier
 */
export function useDeleteCarrier() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteCarrier(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: carrierKeys.lists() });
    },
  });
}
