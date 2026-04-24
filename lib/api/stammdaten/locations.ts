// ============================================================================
// Locations API Client - Location Management (Stammdaten)
// ============================================================================

import { apiClient } from "../client";
import type { PaginatedResponse } from "@/types/api";
import type {
  Location,
  CreateLocationRequest,
  UpdateLocationRequest,
  LocationFilters,
  GeocodeRequest,
  GeocodeResponse,
} from "@/types/stammdaten";

const LOCATIONS_ENDPOINT = "/locations";

// ----------------------------------------------------------------------------
// Query Functions
// ----------------------------------------------------------------------------

export async function getLocations(filters?: LocationFilters): Promise<PaginatedResponse<Location>> {
  const params = new URLSearchParams();

  if (filters?.page !== undefined) params.append("page", filters.page.toString());
  if (filters?.pageSize !== undefined) params.append("pageSize", filters.pageSize.toString());
  if (filters?.type) params.append("type", filters.type);
  if (filters?.country) params.append("country", filters.country);
  if (filters?.activeStatus !== undefined) params.append("activeStatus", filters.activeStatus.toString());
  if (filters?.search) params.append("search", filters.search);

  const queryString = params.toString();
  const endpoint = queryString ? `${LOCATIONS_ENDPOINT}?${queryString}` : LOCATIONS_ENDPOINT;

  const response = await apiClient.get<{
    success: boolean;
    message: string;
    locations: Location[];
    totalElements: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
  }>(endpoint);

  const unwrapped = response as unknown as {
    locations: Location[];
    totalElements: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
  };

  return {
    data: unwrapped.locations,
    pagination: {
      page: unwrapped.currentPage,
      pageSize: unwrapped.pageSize,
      total: unwrapped.totalElements,
      totalPages: unwrapped.totalPages,
    },
  };
}

export async function getLocation(id: string): Promise<Location> {
  const response = await apiClient.get<Location>(`${LOCATIONS_ENDPOINT}/${id}`);
  return response as unknown as Location;
}

// ----------------------------------------------------------------------------
// Mutation Functions
// ----------------------------------------------------------------------------

export async function createLocation(data: CreateLocationRequest): Promise<Location> {
  const response = await apiClient.post<Location>(LOCATIONS_ENDPOINT, data);
  return response as unknown as Location;
}

export async function updateLocation(id: string, data: UpdateLocationRequest): Promise<Location> {
  const response = await apiClient.put<Location>(`${LOCATIONS_ENDPOINT}/${id}`, data);
  return response as unknown as Location;
}

export async function deleteLocation(id: string): Promise<void> {
  await apiClient.delete(`${LOCATIONS_ENDPOINT}/${id}`);
}

// ----------------------------------------------------------------------------
// Geocoding Functions
// ----------------------------------------------------------------------------

/**
 * Geocode an address to get coordinates
 * Uses Mapbox Geocoding API via backend proxy
 */
export async function geocodeAddress(request: GeocodeRequest): Promise<GeocodeResponse> {
  const response = await apiClient.post<GeocodeResponse>(
    `${LOCATIONS_ENDPOINT}/geocode`,
    request
  );
  return response as unknown as GeocodeResponse;
}

/**
 * Client-side geocoding using Mapbox API directly
 * Fallback if backend proxy is not available
 */
export async function geocodeAddressDirect(request: GeocodeRequest): Promise<GeocodeResponse> {
  const token = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;
  if (!token) {
    throw new Error("Mapbox token not configured");
  }

  const query = encodeURIComponent(
    `${request.street}, ${request.postalCode} ${request.city}, ${request.country}`
  );

  const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${query}.json?access_token=${token}&limit=1`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Geocoding failed");
  }

  const data = await response.json();

  if (!data.features || data.features.length === 0) {
    throw new Error("Address not found");
  }

  const feature = data.features[0];
  const [longitude, latitude] = feature.center;

  return {
    latitude,
    longitude,
    formattedAddress: feature.place_name,
  };
}

// ----------------------------------------------------------------------------
// Export as default object (matches drivers pattern)
// ----------------------------------------------------------------------------

export const locationsApi = {
  list: getLocations,
  getById: getLocation,
  create: createLocation,
  update: updateLocation,
  delete: deleteLocation,
  geocode: geocodeAddress,
  geocodeDirect: geocodeAddressDirect,
};

export default locationsApi;
