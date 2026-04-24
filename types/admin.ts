// ============================================================================
// Administration Types - Role Management & Permissions
// ============================================================================

// ----------------------------------------------------------------------------
// Permission System Types
// ----------------------------------------------------------------------------

export type PermissionAction =
  | "create"
  | "read"
  | "update"
  | "delete"
  | "import"
  | "export"
  | "print";

export type ResourceType =
  | "routes"
  | "vehicles"
  | "drivers"
  | "orders"
  | "invoices"
  | "reports"
  | "planning"
  | "analytics"
  | "compliance"
  | "settings"
  | "users"
  | "roles";

export interface Permission {
  resource: ResourceType;
  action: PermissionAction;
  granted: boolean;
}

export interface DataRightMatrix {
  [resource: string]: {
    [action: string]: boolean;
  };
}

// ----------------------------------------------------------------------------
// Role Types
// ----------------------------------------------------------------------------

export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: DataRightMatrix;
  isSystemRole: boolean; // Cannot be deleted/modified
  userCount: number;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  updatedBy?: string;
}

export interface CreateRoleRequest {
  name: string;
  description: string;
  permissions: DataRightMatrix;
}

export interface UpdateRoleRequest {
  name?: string;
  description?: string;
  permissions?: DataRightMatrix;
}

export interface AssignRoleRequest {
  userId: string;
  roleId: string;
}

// ----------------------------------------------------------------------------
// User Management Types
// ----------------------------------------------------------------------------

export interface AdminUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  roleId: string;
  role?: Role;
  status: "active" | "inactive" | "suspended";
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserRequest {
  firstName: string;
  lastName: string;
  email: string;
  roleId: string;
  password: string;
}

export interface UpdateUserRequest {
  firstName?: string;
  lastName?: string;
  email?: string;
  roleId?: string;
  status?: "active" | "inactive" | "suspended";
}

// ----------------------------------------------------------------------------
// Permission Matrix Helpers
// ----------------------------------------------------------------------------

export const DEFAULT_RESOURCES: ResourceType[] = [
  "routes",
  "vehicles",
  "drivers",
  "orders",
  "invoices",
  "reports",
  "planning",
  "analytics",
  "compliance",
  "settings",
  "users",
  "roles",
];

export const DEFAULT_ACTIONS: PermissionAction[] = [
  "create",
  "read",
  "update",
  "delete",
  "import",
  "export",
  "print",
];

export function createEmptyPermissionMatrix(): DataRightMatrix {
  const matrix: DataRightMatrix = {};

  DEFAULT_RESOURCES.forEach((resource) => {
    matrix[resource] = {};
    DEFAULT_ACTIONS.forEach((action) => {
      if (matrix[resource]) {
        matrix[resource][action] = false;
      }
    });
  });

  return matrix;
}

export function createAdminPermissionMatrix(): DataRightMatrix {
  const matrix: DataRightMatrix = {};

  DEFAULT_RESOURCES.forEach((resource) => {
    matrix[resource] = {};
    DEFAULT_ACTIONS.forEach((action) => {
      if (matrix[resource]) {
        matrix[resource][action] = true;
      }
    });
  });

  return matrix;
}

export function hasPermission(
  matrix: DataRightMatrix | undefined,
  resource: ResourceType,
  action: PermissionAction
): boolean {
  return matrix?.[resource]?.[action] ?? false;
}
