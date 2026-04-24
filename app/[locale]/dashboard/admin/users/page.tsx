"use client";

// ============================================================================
// User Management - List View
// ============================================================================

import * as React from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { UserPlus, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { UserTable } from "@/components/administration/user-table";
import { RoleAssignmentDialog } from "@/components/administration/role-assignment-dialog";
import {
  useUsers,
  useBulkUpdateUsers,
  useAssignRole,
} from "@/lib/hooks/use-admin-users";
import type { AdminUser } from "@/lib/api/admin/users";
import type { UserRole } from "@/types/api";
import { toast } from "sonner";

// ----------------------------------------------------------------------------
// Component
// ----------------------------------------------------------------------------

export default function UsersPage() {
  const t = useTranslations("administration.users");
  const router = useRouter();
  const [roleDialogOpen, setRoleDialogOpen] = React.useState(false);
  const [selectedUser, setSelectedUser] = React.useState<AdminUser | null>(null);

  // Filters state
  const [filters] = React.useState({
    page: 1,
    pageSize: 20,
  });

  // Queries & Mutations
  const { data: usersData, isLoading } = useUsers(filters);
  const bulkUpdate = useBulkUpdateUsers();
  const assignRole = useAssignRole();

  const users = usersData?.data ?? [];

  // Handlers
  const handleRoleChange = (userId: string) => {
    const user = users.find((u) => u.id === userId);
    if (user) {
      setSelectedUser(user);
      setRoleDialogOpen(true);
    }
  };

  const handleAssignRole = async (userId: string, role: UserRole) => {
    try {
      await assignRole.mutateAsync({ userId, role });
      toast.success(t("messages.roleAssigned"));
    } catch {
      toast.error(t("messages.roleAssignFailed"));
      throw new Error("Role assignment failed");
    }
  };

  const handleBulkAction = async (
    userIds: string[],
    action: "deactivate" | "activate" | "change_role"
  ) => {
    try {
      await bulkUpdate.mutateAsync({
        userIds,
        action,
      });

      const actionKey = action === "deactivate" ? "deactivated" : "activated";
      toast.success(t(`messages.bulk.${actionKey}`, { count: userIds.length }));
    } catch {
      toast.error(t("messages.bulk.error"));
    }
  };

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col gap-4"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
              <Users className="h-8 w-8" />
              {t("title")}
            </h1>
            <p className="mt-1 text-muted-foreground">{t("subtitle")}</p>
          </div>
          <Button
            onClick={() => router.push("/dashboard/admin/users/new")}
            className="gap-2"
          >
            <UserPlus className="h-4 w-4" />
            {t("actions.addUser")}
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t("stats.total")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{usersData?.pagination.total ?? 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t("stats.active")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {users.filter((u) => u.status === "active").length}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t("stats.admins")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {users.filter((u) => u.role === "ADMIN").length}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t("stats.drivers")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {users.filter((u) => u.role === "DRIVER").length}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Users Table */}
        <Card>
          <CardHeader>
            <CardTitle>{t("table.title")}</CardTitle>
            <CardDescription>{t("table.description")}</CardDescription>
          </CardHeader>
          <CardContent>
            <UserTable
              data={users}
              isLoading={isLoading}
              onRoleChange={handleRoleChange}
              onBulkAction={handleBulkAction}
            />
          </CardContent>
        </Card>
      </motion.div>

      {/* Role Assignment Dialog */}
      <RoleAssignmentDialog
        open={roleDialogOpen}
        onOpenChange={setRoleDialogOpen}
        user={selectedUser}
        onAssign={handleAssignRole}
        isLoading={assignRole.isPending}
      />
    </div>
  );
}
