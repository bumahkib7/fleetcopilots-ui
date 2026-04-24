// ============================================================================
// Admin User Management React Query Hooks
// ============================================================================

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  bulkUpdateUsers,
  getUserActivity,
  resetUserPassword,
  assignRole,
  toggleUserStatus,
  type UserFilters,
  type CreateUserRequest,
  type UpdateUserRequest,
  type BulkUpdateRequest,
} from "@/lib/api/admin/users";
import { parseApiError } from "@/lib/api/errors";
import type { UserRole } from "@/types/api";

// ----------------------------------------------------------------------------
// Query Keys
// ----------------------------------------------------------------------------

export const adminUserKeys = {
  all: ["admin", "users"] as const,
  lists: () => [...adminUserKeys.all, "list"] as const,
  list: (filters: UserFilters) => [...adminUserKeys.lists(), filters] as const,
  details: () => [...adminUserKeys.all, "detail"] as const,
  detail: (id: string) => [...adminUserKeys.details(), id] as const,
  activity: (id: string) => [...adminUserKeys.all, "activity", id] as const,
};

// ----------------------------------------------------------------------------
// Queries
// ----------------------------------------------------------------------------

/**
 * Get paginated users list with filters
 */
export function useUsers(filters: UserFilters = {}) {
  return useQuery({
    queryKey: adminUserKeys.list(filters),
    queryFn: () => getUsers(filters),
    staleTime: 30 * 1000, // 30 seconds
  });
}

/**
 * Get single user details
 */
export function useUser(userId: string, enabled = true) {
  return useQuery({
    queryKey: adminUserKeys.detail(userId),
    queryFn: () => getUser(userId),
    enabled: enabled && !!userId,
    staleTime: 60 * 1000, // 1 minute
  });
}

/**
 * Get user activity history
 */
export function useUserActivity(userId: string, limit = 50) {
  return useQuery({
    queryKey: adminUserKeys.activity(userId),
    queryFn: () => getUserActivity(userId, limit),
    enabled: !!userId,
    staleTime: 30 * 1000, // 30 seconds
  });
}

// ----------------------------------------------------------------------------
// Mutations
// ----------------------------------------------------------------------------

/**
 * Create new user
 */
export function useCreateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateUserRequest) => createUser(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminUserKeys.lists() });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Create user failed:", parsedError.message);
    },
  });
}

/**
 * Update existing user
 */
export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, data }: { userId: string; data: UpdateUserRequest }) =>
      updateUser(userId, data),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: adminUserKeys.lists() });
      void queryClient.invalidateQueries({
        queryKey: adminUserKeys.detail(variables.userId),
      });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Update user failed:", parsedError.message);
    },
  });
}

/**
 * Delete user (soft delete)
 */
export function useDeleteUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => deleteUser(userId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminUserKeys.lists() });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Delete user failed:", parsedError.message);
    },
  });
}

/**
 * Bulk update users
 */
export function useBulkUpdateUsers() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: BulkUpdateRequest) => bulkUpdateUsers(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminUserKeys.lists() });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Bulk update failed:", parsedError.message);
    },
  });
}

/**
 * Reset user password
 */
export function useResetUserPassword() {
  return useMutation({
    mutationFn: (userId: string) => resetUserPassword(userId),
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Password reset failed:", parsedError.message);
    },
  });
}

/**
 * Assign role to user
 */
export function useAssignRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: UserRole }) =>
      assignRole(userId, role),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: adminUserKeys.lists() });
      void queryClient.invalidateQueries({
        queryKey: adminUserKeys.detail(variables.userId),
      });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Assign role failed:", parsedError.message);
    },
  });
}

/**
 * Toggle user status (activate/deactivate)
 */
export function useToggleUserStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, status }: { userId: string; status: "active" | "inactive" }) =>
      toggleUserStatus(userId, status),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: adminUserKeys.lists() });
      void queryClient.invalidateQueries({
        queryKey: adminUserKeys.detail(variables.userId),
      });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Toggle status failed:", parsedError.message);
    },
  });
}
