// ============================================================================
// Admin Roles Hooks - React Query hooks for role management
// ============================================================================

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { rolesApi } from "@/lib/api/admin/roles";
import type {
  Role,
  CreateRoleRequest,
  UpdateRoleRequest,
  AssignRoleRequest,
} from "@/types/admin";
import { parseApiError } from "@/lib/api/errors";
import { toast } from "sonner";

// ----------------------------------------------------------------------------
// Query Keys
// ----------------------------------------------------------------------------

export const roleKeys = {
  all: ["roles"] as const,
  lists: () => [...roleKeys.all, "list"] as const,
  list: (filters?: { search?: string; page?: number }) =>
    [...roleKeys.lists(), filters] as const,
  details: () => [...roleKeys.all, "detail"] as const,
  detail: (id: string) => [...roleKeys.details(), id] as const,
  users: (id: string) => [...roleKeys.all, "users", id] as const,
};

// ----------------------------------------------------------------------------
// Queries
// ----------------------------------------------------------------------------

/**
 * Get all roles (unpaginated)
 */
export function useRoles() {
  return useQuery({
    queryKey: roleKeys.lists(),
    queryFn: () => rolesApi.listRoles(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Get paginated roles
 */
export function useRolesPaginated(params?: {
  page?: number;
  pageSize?: number;
  search?: string;
}) {
  return useQuery({
    queryKey: roleKeys.list(params),
    queryFn: () => rolesApi.getRoles(params),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

/**
 * Get single role by ID
 */
export function useRole(roleId: string | undefined) {
  return useQuery({
    queryKey: roleId ? roleKeys.detail(roleId) : [],
    queryFn: () => rolesApi.getRole(roleId!),
    enabled: !!roleId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Get users assigned to role
 */
export function useRoleUsers(roleId: string | undefined) {
  return useQuery({
    queryKey: roleId ? roleKeys.users(roleId) : [],
    queryFn: () => rolesApi.getRoleUsers(roleId!),
    enabled: !!roleId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

// ----------------------------------------------------------------------------
// Mutations
// ----------------------------------------------------------------------------

/**
 * Create new role
 */
export function useCreateRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateRoleRequest) => rolesApi.createRole(data),
    onSuccess: (newRole) => {
      // Invalidate and refetch roles list
      void queryClient.invalidateQueries({ queryKey: roleKeys.lists() });

      // Add to cache
      queryClient.setQueryData(roleKeys.detail(newRole.id), newRole);

      toast.success("Rolle erfolgreich erstellt", {
        description: `Die Rolle "${newRole.name}" wurde erstellt.`,
      });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      toast.error("Fehler beim Erstellen der Rolle", {
        description: parsedError.message,
      });
    },
  });
}

/**
 * Update role
 */
export function useUpdateRole(roleId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateRoleRequest) => rolesApi.updateRole(roleId, data),
    onMutate: async (newData) => {
      // Cancel outgoing queries
      await queryClient.cancelQueries({ queryKey: roleKeys.detail(roleId) });

      // Snapshot previous value
      const previousRole = queryClient.getQueryData<Role>(roleKeys.detail(roleId));

      // Optimistically update
      if (previousRole) {
        queryClient.setQueryData(roleKeys.detail(roleId), {
          ...previousRole,
          ...newData,
        });
      }

      return { previousRole };
    },
    onError: (error, _variables, context) => {
      // Rollback on error
      if (context?.previousRole) {
        queryClient.setQueryData(roleKeys.detail(roleId), context.previousRole);
      }

      const parsedError = parseApiError(error);
      toast.error("Fehler beim Aktualisieren der Rolle", {
        description: parsedError.message,
      });
    },
    onSuccess: (updatedRole) => {
      // Update cache
      queryClient.setQueryData(roleKeys.detail(roleId), updatedRole);

      // Invalidate lists
      void queryClient.invalidateQueries({ queryKey: roleKeys.lists() });

      toast.success("Rolle erfolgreich aktualisiert", {
        description: `Die Rolle "${updatedRole.name}" wurde aktualisiert.`,
      });
    },
  });
}

/**
 * Delete role
 */
export function useDeleteRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (roleId: string) => rolesApi.deleteRole(roleId),
    onSuccess: (_data, roleId) => {
      // Remove from cache
      queryClient.removeQueries({ queryKey: roleKeys.detail(roleId) });

      // Invalidate lists
      void queryClient.invalidateQueries({ queryKey: roleKeys.lists() });

      toast.success("Rolle erfolgreich gelöscht", {
        description: "Die Rolle wurde aus dem System entfernt.",
      });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      toast.error("Fehler beim Löschen der Rolle", {
        description: parsedError.message,
      });
    },
  });
}

/**
 * Assign role to user
 */
export function useAssignRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: AssignRoleRequest) => rolesApi.assignRole(data),
    onSuccess: (_data, variables) => {
      // Invalidate role users
      void queryClient.invalidateQueries({ queryKey: roleKeys.users(variables.roleId) });

      toast.success("Rolle erfolgreich zugewiesen", {
        description: "Die Rolle wurde dem Benutzer zugewiesen.",
      });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      toast.error("Fehler beim Zuweisen der Rolle", {
        description: parsedError.message,
      });
    },
  });
}

/**
 * Clone role
 */
export function useCloneRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ roleId, name }: { roleId: string; name: string }) =>
      rolesApi.cloneRole(roleId, name),
    onSuccess: (newRole) => {
      // Invalidate lists
      void queryClient.invalidateQueries({ queryKey: roleKeys.lists() });

      // Add to cache
      queryClient.setQueryData(roleKeys.detail(newRole.id), newRole);

      toast.success("Rolle erfolgreich kopiert", {
        description: `Die Rolle "${newRole.name}" wurde erstellt.`,
      });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      toast.error("Fehler beim Kopieren der Rolle", {
        description: parsedError.message,
      });
    },
  });
}
