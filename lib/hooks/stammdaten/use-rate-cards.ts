// ============================================================================
// Rate Card Hooks - React Query hooks for rate card management
// ============================================================================

"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getRateCards,
  getRateCard,
  createRateCard,
  updateRateCard,
  deleteRateCard,
  calculatePrice,
  getPricingZones,
} from "@/lib/api/stammdaten/rate-cards";
import type {
  CreateRateCardRequest,
  UpdateRateCardRequest,
  RateCardFilters,
  PriceCalculationRequest,
} from "@/types/stammdaten";

// ----------------------------------------------------------------------------
// Query Keys
// ----------------------------------------------------------------------------

export const rateCardKeys = {
  all: ["stammdaten", "rate-cards"] as const,
  lists: () => [...rateCardKeys.all, "list"] as const,
  list: (filters?: RateCardFilters) => [...rateCardKeys.lists(), filters] as const,
  details: () => [...rateCardKeys.all, "detail"] as const,
  detail: (id: string) => [...rateCardKeys.details(), id] as const,
  pricing: () => [...rateCardKeys.all, "pricing"] as const,
  zones: () => [...rateCardKeys.all, "zones"] as const,
};

// ----------------------------------------------------------------------------
// Query Hooks
// ----------------------------------------------------------------------------

/**
 * Get all rate cards with optional filters
 */
export function useRateCards(filters?: RateCardFilters) {
  return useQuery({
    queryKey: rateCardKeys.list(filters),
    queryFn: () => getRateCards(filters),
    staleTime: 60 * 1000, // 1 minute
  });
}

/**
 * Get a single rate card by ID
 */
export function useRateCard(id: string, enabled = true) {
  return useQuery({
    queryKey: rateCardKeys.detail(id),
    queryFn: () => getRateCard(id),
    enabled: !!id && enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Get all pricing zones
 */
export function usePricingZones(enabled = true) {
  return useQuery({
    queryKey: rateCardKeys.zones(),
    queryFn: () => getPricingZones(),
    enabled,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

/**
 * Calculate price using rate cards
 */
export function useCalculatePrice() {
  return useMutation({
    mutationFn: (request: PriceCalculationRequest) => calculatePrice(request),
  });
}

// ----------------------------------------------------------------------------
// Mutation Hooks
// ----------------------------------------------------------------------------

/**
 * Create a new rate card
 */
export function useCreateRateCard() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateRateCardRequest) => createRateCard(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: rateCardKeys.lists() });
    },
  });
}

/**
 * Update an existing rate card
 */
export function useUpdateRateCard() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateRateCardRequest }) =>
      updateRateCard(id, data),
    onSuccess: (rateCard) => {
      void queryClient.invalidateQueries({ queryKey: rateCardKeys.lists() });
      queryClient.setQueryData(rateCardKeys.detail(rateCard.id), rateCard);
    },
  });
}

/**
 * Delete a rate card
 */
export function useDeleteRateCard() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteRateCard(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: rateCardKeys.lists() });
    },
  });
}
