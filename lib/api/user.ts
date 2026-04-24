// ============================================================================
// User API Client
// ============================================================================

import { apiClient } from "./client";
import type { User, UpdateUserLocaleRequest } from "@/types/api";

/**
 * Update user's preferred locale
 * @param userId - User ID
 * @param locale - Locale code (e.g., "de", "en")
 * @returns Updated user object
 */
export async function updateUserLocale(
  userId: string,
  locale: string
): Promise<User> {
  const response = await apiClient.patch<User>(
    `/users/${userId}/locale`,
    { locale } as UpdateUserLocaleRequest
  );

  return response.data as User;
}

/**
 * Get user profile
 * @param userId - User ID
 * @returns User object
 */
export async function getUserProfile(userId: string): Promise<User> {
  const response = await apiClient.get<User>(`/users/${userId}`);
  return response.data as User;
}

/**
 * Update user profile
 * @param userId - User ID
 * @param data - Updated user data
 * @returns Updated user object
 */
export async function updateUserProfile(
  userId: string,
  data: {
    firstName?: string;
    lastName?: string;
    phone?: string;
    avatar?: string;
  }
): Promise<User> {
  const response = await apiClient.patch<User>(`/users/${userId}`, data);
  return response.data as User;
}
