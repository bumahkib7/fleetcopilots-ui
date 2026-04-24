// ============================================================================
// Rate Cards API Client - Rate Card Management (Stammdaten)
// ============================================================================

import { apiClient } from "../client";
import type { PaginatedResponse } from "@/types/api";
import type {
  RateCardResponse,
  RateCardDetailResponse,
  CreateRateCardRequest,
  UpdateRateCardRequest,
  RateCardFilters,
  PriceCalculationRequest,
  PriceCalculationResponse,
  PricingZoneResponse,
} from "@/types/stammdaten";

const RATE_CARDS_ENDPOINT = "/rate-cards";
const PRICING_ZONES_ENDPOINT = "/pricing-zones";

// ----------------------------------------------------------------------------
// Query Functions
// ----------------------------------------------------------------------------

/**
 * Get all rate cards with optional filters
 */
export async function getRateCards(
  filters?: RateCardFilters
): Promise<PaginatedResponse<RateCardResponse>> {
  const params = new URLSearchParams();

  if (filters?.page !== undefined) params.append("page", filters.page.toString());
  if (filters?.pageSize !== undefined) params.append("pageSize", filters.pageSize.toString());
  if (filters?.status) params.append("status", filters.status);
  if (filters?.customerId) params.append("customerId", filters.customerId);
  if (filters?.search) params.append("search", filters.search);
  if (filters?.effectiveDate) params.append("effectiveDate", filters.effectiveDate);

  const queryString = params.toString();
  const endpoint = queryString ? `${RATE_CARDS_ENDPOINT}?${queryString}` : RATE_CARDS_ENDPOINT;

  const response = await apiClient.get<{
    success: boolean;
    message: string;
    rateCards: RateCardResponse[];
    totalElements: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
  }>(endpoint);

  // Unwrap backend response
  const unwrapped = response as unknown as {
    rateCards: RateCardResponse[];
    totalElements: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
  };

  return {
    data: unwrapped.rateCards,
    pagination: {
      page: unwrapped.currentPage,
      pageSize: unwrapped.pageSize,
      total: unwrapped.totalElements,
      totalPages: unwrapped.totalPages,
    },
  };
}

/**
 * Get a single rate card by ID with full details
 */
export async function getRateCard(id: string): Promise<RateCardDetailResponse> {
  const response = await apiClient.get<RateCardDetailResponse>(`${RATE_CARDS_ENDPOINT}/${id}`);
  return response as unknown as RateCardDetailResponse;
}

/**
 * Calculate price based on rate cards
 */
export async function calculatePrice(
  request: PriceCalculationRequest
): Promise<PriceCalculationResponse> {
  const response = await apiClient.post<PriceCalculationResponse>(
    `${RATE_CARDS_ENDPOINT}/calculate-price`,
    request
  );
  return response as unknown as PriceCalculationResponse;
}

/**
 * Get all pricing zones
 */
export async function getPricingZones(): Promise<PricingZoneResponse[]> {
  const response = await apiClient.get<{
    success: boolean;
    message: string;
    zones: PricingZoneResponse[];
  }>(PRICING_ZONES_ENDPOINT);

  const unwrapped = response as unknown as {
    zones: PricingZoneResponse[];
  };

  return unwrapped.zones;
}

// ----------------------------------------------------------------------------
// Mutation Functions
// ----------------------------------------------------------------------------

/**
 * Create a new rate card
 */
export async function createRateCard(data: CreateRateCardRequest): Promise<RateCardDetailResponse> {
  const response = await apiClient.post<RateCardDetailResponse>(RATE_CARDS_ENDPOINT, data);
  return response as unknown as RateCardDetailResponse;
}

/**
 * Update an existing rate card
 */
export async function updateRateCard(
  id: string,
  data: UpdateRateCardRequest
): Promise<RateCardDetailResponse> {
  const response = await apiClient.put<RateCardDetailResponse>(
    `${RATE_CARDS_ENDPOINT}/${id}`,
    data
  );
  return response as unknown as RateCardDetailResponse;
}

/**
 * Delete a rate card
 */
export async function deleteRateCard(id: string): Promise<void> {
  await apiClient.delete(`${RATE_CARDS_ENDPOINT}/${id}`);
}
