"use client";

// ============================================================================
// Role Assignment Dialog - Assign/Change User Roles
// ============================================================================

import * as React from "react";
import { useTranslations } from "next-intl";
import { UserCog, AlertCircle, CheckCircle2 } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import type { AdminUser } from "@/lib/api/admin/users";
import type { UserRole } from "@/types/api";

// ----------------------------------------------------------------------------
// Props & Types
// ----------------------------------------------------------------------------

interface RoleAssignmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: AdminUser | null;
  onAssign: (userId: string, role: UserRole) => Promise<void>;
  isLoading?: boolean;
}

// ----------------------------------------------------------------------------
// Helper Functions
// ----------------------------------------------------------------------------

function getRoleBadgeVariant(role: UserRole): "default" | "secondary" | "outline" | "destructive" {
  switch (role.toUpperCase()) {
    case "ADMIN":
      return "destructive";
    case "DISPATCHER":
    case "MANAGER":
      return "default";
    case "DRIVER":
      return "secondary";
    default:
      return "outline";
  }
}

// ----------------------------------------------------------------------------
// Component
// ----------------------------------------------------------------------------

export function RoleAssignmentDialog({
  open,
  onOpenChange,
  user,
  onAssign,
  isLoading,
}: RoleAssignmentDialogProps) {
  const t = useTranslations("administration.users.roleDialog");
  const [selectedRole, setSelectedRole] = React.useState<UserRole>("VIEWER");
  const [showSuccess, setShowSuccess] = React.useState(false);

  // Reset state when user changes or dialog closes
  React.useEffect(() => {
    if (user) {
      setSelectedRole(user.role);
      setShowSuccess(false);
    }
  }, [user]);

  const handleAssign = async () => {
    if (!user) return;

    try {
      await onAssign(user.id, selectedRole);
      setShowSuccess(true);

      // Auto-close after success
      setTimeout(() => {
        onOpenChange(false);
        setShowSuccess(false);
      }, 1500);
    } catch (error) {
      console.error("Failed to assign role:", error);
    }
  };

  const hasRoleChanged = user && selectedRole !== user.role;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserCog className="h-5 w-5" />
            {t("title")}
          </DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
        </DialogHeader>

        {user && (
          <div className="space-y-6 py-4">
            {/* User Info */}
            <div className="rounded-lg border p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{t("fields.user")}</span>
                <span className="text-sm">
                  {user.firstName} {user.lastName}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{t("fields.email")}</span>
                <span className="text-sm text-muted-foreground">{user.email}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{t("fields.currentRole")}</span>
                <Badge variant={getRoleBadgeVariant(user.role)}>
                  {t(`roles.${user.role.toLowerCase()}`)}
                </Badge>
              </div>
            </div>

            {/* Role Selection */}
            <div className="space-y-3">
              <Label htmlFor="role">{t("fields.newRole")}</Label>
              <Select value={selectedRole} onValueChange={(value) => setSelectedRole(value as UserRole)}>
                <SelectTrigger id="role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ADMIN">
                    <div className="flex flex-col items-start py-1">
                      <span className="font-medium">{t("roles.admin")}</span>
                      <span className="text-xs text-muted-foreground">
                        {t("roleDescriptions.admin")}
                      </span>
                    </div>
                  </SelectItem>
                  <SelectItem value="DISPATCHER">
                    <div className="flex flex-col items-start py-1">
                      <span className="font-medium">{t("roles.dispatcher")}</span>
                      <span className="text-xs text-muted-foreground">
                        {t("roleDescriptions.dispatcher")}
                      </span>
                    </div>
                  </SelectItem>
                  <SelectItem value="DRIVER">
                    <div className="flex flex-col items-start py-1">
                      <span className="font-medium">{t("roles.driver")}</span>
                      <span className="text-xs text-muted-foreground">
                        {t("roleDescriptions.driver")}
                      </span>
                    </div>
                  </SelectItem>
                  <SelectItem value="VIEWER">
                    <div className="flex flex-col items-start py-1">
                      <span className="font-medium">{t("roles.viewer")}</span>
                      <span className="text-xs text-muted-foreground">
                        {t("roleDescriptions.viewer")}
                      </span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Permissions Preview */}
            <div className="rounded-lg bg-muted p-4">
              <p className="text-sm font-medium mb-2">{t("permissions.title")}</p>
              <ul className="text-xs text-muted-foreground space-y-1">
                {selectedRole === "ADMIN" && (
                  <>
                    <li>• {t("permissions.admin.1")}</li>
                    <li>• {t("permissions.admin.2")}</li>
                    <li>• {t("permissions.admin.3")}</li>
                  </>
                )}
                {selectedRole === "DISPATCHER" && (
                  <>
                    <li>• {t("permissions.dispatcher.1")}</li>
                    <li>• {t("permissions.dispatcher.2")}</li>
                    <li>• {t("permissions.dispatcher.3")}</li>
                  </>
                )}
                {selectedRole === "DRIVER" && (
                  <>
                    <li>• {t("permissions.driver.1")}</li>
                    <li>• {t("permissions.driver.2")}</li>
                    <li>• {t("permissions.driver.3")}</li>
                  </>
                )}
                {selectedRole === "VIEWER" && (
                  <>
                    <li>• {t("permissions.viewer.1")}</li>
                    <li>• {t("permissions.viewer.2")}</li>
                  </>
                )}
              </ul>
            </div>

            {/* Warning/Success Messages */}
            {hasRoleChanged && selectedRole === "ADMIN" && !showSuccess && (
              <div className="flex items-start gap-2 rounded-lg bg-yellow-50 dark:bg-yellow-950/20 p-3 border border-yellow-200 dark:border-yellow-900">
                <AlertCircle className="h-4 w-4 text-yellow-600 dark:text-yellow-400 mt-0.5" />
                <p className="text-xs text-yellow-800 dark:text-yellow-200">
                  {t("warnings.adminRole")}
                </p>
              </div>
            )}

            {showSuccess && (
              <div className="flex items-center gap-2 rounded-lg bg-green-50 dark:bg-green-950/20 p-3 border border-green-200 dark:border-green-900">
                <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                <p className="text-sm text-green-800 dark:text-green-200">
                  {t("messages.success")}
                </p>
              </div>
            )}
          </div>
        )}

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isLoading || showSuccess}
          >
            {t("buttons.cancel")}
          </Button>
          <Button
            onClick={handleAssign}
            disabled={!hasRoleChanged || isLoading || showSuccess}
          >
            {isLoading ? t("buttons.assigning") : t("buttons.assign")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
