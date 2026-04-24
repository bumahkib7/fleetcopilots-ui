// ============================================================================
// Operating Hours API Client - Operating Hours Management (Stammdaten)
// ============================================================================

import { apiClient } from "../client";
import type {
  OperatingHoursResponse,
  OperatingHoursListResponse,
  CreateOperatingHoursRequest,
  UpdateOperatingHoursRequest,
  CreateExceptionRequest,
  ExceptionResponse,
  CheckAvailabilityRequest,
  AvailabilityResponse,
  EntityType,
} from "@/types/stammdaten";

const OPERATING_HOURS_ENDPOINT = "/operating-hours";

// ----------------------------------------------------------------------------
// Query Functions
// ----------------------------------------------------------------------------

/**
 * Get operating hours for a specific entity
 */
export async function getOperatingHours(
  entityType: EntityType,
  entityId: string
): Promise<OperatingHoursResponse[]> {
  const response = await apiClient.get<OperatingHoursListResponse>(
    `${OPERATING_HOURS_ENDPOINT}/${entityType}/${entityId}`
  );
  const unwrapped = response as unknown as OperatingHoursListResponse;
  return unwrapped.operatingHours;
}

/**
 * Get operating hours by ID
 */
export async function getOperatingHoursById(id: string): Promise<OperatingHoursResponse> {
  const response = await apiClient.get<OperatingHoursResponse>(
    `${OPERATING_HOURS_ENDPOINT}/${id}`
  );
  return response as unknown as OperatingHoursResponse;
}

/**
 * Get all operating hours (for table view)
 */
export async function getAllOperatingHours(): Promise<OperatingHoursResponse[]> {
  const response = await apiClient.get<OperatingHoursListResponse>(
    `${OPERATING_HOURS_ENDPOINT}`
  );
  const unwrapped = response as unknown as OperatingHoursListResponse;
  return unwrapped.operatingHours;
}

// ----------------------------------------------------------------------------
// Mutation Functions
// ----------------------------------------------------------------------------

/**
 * Create operating hours (weekly schedule)
 */
export async function createOperatingHours(
  data: CreateOperatingHoursRequest
): Promise<OperatingHoursResponse[]> {
  const response = await apiClient.post<OperatingHoursListResponse>(
    OPERATING_HOURS_ENDPOINT,
    data
  );
  const unwrapped = response as unknown as OperatingHoursListResponse;
  return unwrapped.operatingHours;
}

/**
 * Update operating hours for a specific day
 */
export async function updateOperatingHours(
  id: string,
  data: UpdateOperatingHoursRequest
): Promise<OperatingHoursResponse> {
  const response = await apiClient.put<OperatingHoursResponse>(
    `${OPERATING_HOURS_ENDPOINT}/${id}`,
    data
  );
  return response as unknown as OperatingHoursResponse;
}

/**
 * Delete operating hours
 */
export async function deleteOperatingHours(id: string): Promise<void> {
  await apiClient.delete(`${OPERATING_HOURS_ENDPOINT}/${id}`);
}

// ----------------------------------------------------------------------------
// Availability Functions
// ----------------------------------------------------------------------------

/**
 * Check availability for a specific date and time
 */
export async function checkAvailability(
  request: CheckAvailabilityRequest
): Promise<AvailabilityResponse> {
  const response = await apiClient.post<AvailabilityResponse>(
    `${OPERATING_HOURS_ENDPOINT}/check-availability`,
    request
  );
  return response as unknown as AvailabilityResponse;
}

// ----------------------------------------------------------------------------
// Exception Functions
// ----------------------------------------------------------------------------

/**
 * Create an exception (holiday, closure, modified hours)
 */
export async function createException(
  request: CreateExceptionRequest
): Promise<ExceptionResponse> {
  const response = await apiClient.post<ExceptionResponse>(
    `${OPERATING_HOURS_ENDPOINT}/exceptions`,
    request
  );
  return response as unknown as ExceptionResponse;
}

/**
 * Get exceptions for a specific entity
 */
export async function getExceptions(
  entityType: EntityType,
  entityId: string
): Promise<ExceptionResponse[]> {
  const response = await apiClient.get<{ exceptions: ExceptionResponse[] }>(
    `${OPERATING_HOURS_ENDPOINT}/exceptions/${entityType}/${entityId}`
  );
  const unwrapped = response as unknown as { exceptions: ExceptionResponse[] };
  return unwrapped.exceptions;
}

/**
 * Delete an exception
 */
export async function deleteException(id: string): Promise<void> {
  await apiClient.delete(`${OPERATING_HOURS_ENDPOINT}/exceptions/${id}`);
}

// ----------------------------------------------------------------------------
// Export as default object (matches pattern)
// ----------------------------------------------------------------------------

export const operatingHoursApi = {
  list: getOperatingHours,
  getById: getOperatingHoursById,
  getAll: getAllOperatingHours,
  create: createOperatingHours,
  update: updateOperatingHours,
  delete: deleteOperatingHours,
  checkAvailability,
  createException,
  getExceptions,
  deleteException,
};

export default operatingHoursApi;
