// ============================================================================
// Admin User Management API Client
// ============================================================================

import { apiClient } from "../client";
import type { User, UserRole, PaginatedResponse } from "@/types/api";

// ----------------------------------------------------------------------------
// Types
// ----------------------------------------------------------------------------

export interface AdminUser extends User {
  status: "active" | "inactive";
  lastLogin?: string;
  activityHistory?: UserActivity[];
}

export interface UserActivity {
  id: string;
  userId: string;
  action: string;
  timestamp: string;
  details?: Record<string, unknown>;
}

export interface CreateUserRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | undefined;
  role: UserRole;
  status?: "active" | "inactive" | undefined;
}

export interface UpdateUserRequest {
  firstName?: string | undefined;
  lastName?: string | undefined;
  email?: string | undefined;
  phone?: string | undefined;
  role?: UserRole | undefined;
  status?: "active" | "inactive" | undefined;
}

export interface BulkUpdateRequest {
  userIds: string[];
  action: "deactivate" | "activate" | "change_role";
  role?: UserRole;
}

export interface UserFilters {
  page?: number;
  pageSize?: number;
  search?: string;
  role?: UserRole;
  status?: "active" | "inactive";
}

export interface PasswordResetRequest {
  userId: string;
}

// ----------------------------------------------------------------------------
// API Functions
// ----------------------------------------------------------------------------

/**
 * Get paginated list of users with filters
 */
export async function getUsers(
  filters: UserFilters = {}
): Promise<PaginatedResponse<AdminUser>> {
  const params = new URLSearchParams();

  if (filters.page !== undefined) params.append("page", filters.page.toString());
  if (filters.pageSize !== undefined) params.append("pageSize", filters.pageSize.toString());
  if (filters.search) params.append("search", filters.search);
  if (filters.role) params.append("role", filters.role);
  if (filters.status) params.append("status", filters.status);

  const response = await apiClient.get<{
    success: boolean;
    message: string;
    users: AdminUser[];
    totalElements: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
  }>(`/admin/users?${params.toString()}`);

  // Unwrap backend response
  const unwrapped = response as unknown as {
    users: AdminUser[];
    totalElements: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
  };

  return {
    data: unwrapped.users,
    pagination: {
      page: unwrapped.currentPage,
      pageSize: unwrapped.pageSize,
      total: unwrapped.totalElements,
      totalPages: unwrapped.totalPages,
    },
  };
}

/**
 * Get single user by ID
 */
export async function getUser(userId: string): Promise<AdminUser> {
  const response = await apiClient.get<AdminUser>(`/admin/users/${userId}`);
  return response as unknown as AdminUser;
}

/**
 * Create new user
 */
export async function createUser(data: CreateUserRequest): Promise<AdminUser> {
  const response = await apiClient.post<AdminUser>("/admin/users", data);
  return response as unknown as AdminUser;
}

/**
 * Update existing user
 */
export async function updateUser(
  userId: string,
  data: UpdateUserRequest
): Promise<AdminUser> {
  const response = await apiClient.patch<AdminUser>(`/admin/users/${userId}`, data);
  return response as unknown as AdminUser;
}

/**
 * Delete user (soft delete)
 */
export async function deleteUser(userId: string): Promise<void> {
  await apiClient.delete(`/admin/users/${userId}`);
}

/**
 * Bulk update users
 */
export async function bulkUpdateUsers(
  data: BulkUpdateRequest
): Promise<{ updated: number }> {
  const response = await apiClient.post<{ updated: number }>(
    "/admin/users/bulk-update",
    data
  );
  return response as unknown as { updated: number };
}

/**
 * Get user activity history
 */
export async function getUserActivity(
  userId: string,
  limit = 50
): Promise<UserActivity[]> {
  const response = await apiClient.get<UserActivity[]>(
    `/admin/users/${userId}/activity?limit=${limit}`
  );
  return response as unknown as UserActivity[];
}

/**
 * Send password reset email
 */
export async function resetUserPassword(
  userId: string
): Promise<{ message: string }> {
  const response = await apiClient.post<{ message: string }>(
    `/admin/users/${userId}/reset-password`
  );
  return response as unknown as { message: string };
}

/**
 * Assign role to user
 */
export async function assignRole(
  userId: string,
  role: UserRole
): Promise<AdminUser> {
  const response = await apiClient.patch<AdminUser>(`/admin/users/${userId}/role`, {
    role,
  });
  return response as unknown as AdminUser;
}

/**
 * Toggle user status (activate/deactivate)
 */
export async function toggleUserStatus(
  userId: string,
  status: "active" | "inactive"
): Promise<AdminUser> {
  const response = await apiClient.patch<AdminUser>(`/admin/users/${userId}/status`, {
    status,
  });
  return response as unknown as AdminUser;
}

// ----------------------------------------------------------------------------
// Export as default object (matches other API clients pattern)
// ----------------------------------------------------------------------------

export const usersApi = {
  list: getUsers,
  getById: getUser,
  create: createUser,
  update: updateUser,
  delete: deleteUser,
  bulkUpdate: bulkUpdateUsers,
  getActivity: getUserActivity,
  resetPassword: resetUserPassword,
  assignRole: assignRole,
  toggleStatus: toggleUserStatus,
};

export default usersApi;
