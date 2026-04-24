// ============================================================================
// Roles API Client - Role Management CRUD Operations
// ============================================================================

import { apiClient } from "../client";
import type { PaginatedResponse } from "@/types/api";
import type {
  Role,
  CreateRoleRequest,
  UpdateRoleRequest,
  AssignRoleRequest,
  AdminUser,
} from "@/types/admin";

// ----------------------------------------------------------------------------
// Role Management API
// ----------------------------------------------------------------------------

export const rolesApi = {
  /**
   * Get all roles
   */
  async listRoles(): Promise<Role[]> {
    const response = await apiClient.get<Role[]>("/admin/roles");
    return response as unknown as Role[];
  },

  /**
   * Get paginated roles
   */
  async getRoles(params?: {
    page?: number;
    pageSize?: number;
    search?: string;
  }): Promise<PaginatedResponse<Role>> {
    const searchParams = new URLSearchParams();
    if (params?.page !== undefined) searchParams.set("page", params.page.toString());
    if (params?.pageSize !== undefined) searchParams.set("pageSize", params.pageSize.toString());
    if (params?.search) searchParams.set("search", params.search);

    const query = searchParams.toString();
    const endpoint = query ? `/admin/roles?${query}` : "/admin/roles";

    const response = await apiClient.get<{
      success: boolean;
      message: string;
      roles: Role[];
      totalElements: number;
      totalPages: number;
      currentPage: number;
      pageSize: number;
    }>(endpoint);

    // Unwrap backend response
    const unwrapped = response as unknown as {
      roles: Role[];
      totalElements: number;
      totalPages: number;
      currentPage: number;
      pageSize: number;
    };

    return {
      data: unwrapped.roles,
      pagination: {
        page: unwrapped.currentPage,
        pageSize: unwrapped.pageSize,
        total: unwrapped.totalElements,
        totalPages: unwrapped.totalPages,
      },
    };
  },

  /**
   * Get role by ID
   */
  async getRole(roleId: string): Promise<Role> {
    const response = await apiClient.get<Role>(`/admin/roles/${roleId}`);
    return response as unknown as Role;
  },

  /**
   * Create new role
   */
  async createRole(data: CreateRoleRequest): Promise<Role> {
    const response = await apiClient.post<Role>("/admin/roles", data);
    return response as unknown as Role;
  },

  /**
   * Update role
   */
  async updateRole(roleId: string, data: UpdateRoleRequest): Promise<Role> {
    const response = await apiClient.patch<Role>(`/admin/roles/${roleId}`, data);
    return response as unknown as Role;
  },

  /**
   * Delete role
   */
  async deleteRole(roleId: string): Promise<void> {
    await apiClient.delete<void>(`/admin/roles/${roleId}`);
  },

  /**
   * Assign role to user
   */
  async assignRole(data: AssignRoleRequest): Promise<void> {
    await apiClient.post<void>("/admin/roles/assign", data);
  },

  /**
   * Get users with specific role
   */
  async getRoleUsers(roleId: string): Promise<AdminUser[]> {
    const response = await apiClient.get<AdminUser[]>(`/admin/roles/${roleId}/users`);
    return response as unknown as AdminUser[];
  },

  /**
   * Clone role (copy permissions to new role)
   */
  async cloneRole(roleId: string, name: string): Promise<Role> {
    const response = await apiClient.post<Role>(`/admin/roles/${roleId}/clone`, { name });
    return response as unknown as Role;
  },
};

export default rolesApi;
