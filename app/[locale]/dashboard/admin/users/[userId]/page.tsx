"use client";

// ============================================================================
// User Management - Edit User Page
// ============================================================================

import { motion } from "framer-motion";
import { useRouter, useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft, Activity, Mail, Shield } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { UserForm, type UserFormData } from "@/components/administration/user-form";
import {
  useUser,
  useUserActivity,
  useUpdateUser,
  useResetUserPassword,
} from "@/lib/hooks/use-admin-users";
import { toast } from "sonner";

// ----------------------------------------------------------------------------
// Component
// ----------------------------------------------------------------------------

export default function UserDetailPage() {
  const t = useTranslations("administration.users");
  const router = useRouter();
  const params = useParams();
  const userId = params.userId as string;

  // Queries & Mutations
  const { data: user, isLoading } = useUser(userId);
  const { data: activity } = useUserActivity(userId, 10);
  const updateUser = useUpdateUser();
  const resetPassword = useResetUserPassword();

  const handleSubmit = async (data: UserFormData) => {
    try {
      await updateUser.mutateAsync({
        userId,
        data: {
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          phone: data.phone || undefined,
          role: data.role,
          status: data.status,
        },
      });
      toast.success(t("messages.updateSuccess"));
      router.push("/dashboard/admin/users");
    } catch {
      toast.error(t("messages.updateFailed"));
      throw new Error("Update failed");
    }
  };

  const handleResetPassword = async () => {
    if (!confirm(t("actions.resetPasswordConfirm"))) return;

    try {
      await resetPassword.mutateAsync(userId);
      toast.success(t("actions.passwordResetSuccess"));
    } catch {
      toast.error(t("actions.error"));
    }
  };

  const handleCancel = () => {
    router.push("/dashboard/admin/users");
  };

  if (isLoading) {
    return (
      <div className="flex flex-1 flex-col gap-4 p-4 md:p-8">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-1 flex-col gap-4 p-4 md:p-8">
        <Card>
          <CardContent className="py-10 text-center">
            <p className="text-muted-foreground">{t("messages.notFound")}</p>
            <Button
              onClick={() => router.push("/dashboard/admin/users")}
              className="mt-4"
            >
              {t("actions.backToList")}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col gap-4"
      >
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push("/dashboard/admin/users")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold tracking-tight">
              {user.firstName} {user.lastName}
            </h1>
            <p className="mt-1 text-muted-foreground">{t("detail.subtitle")}</p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
          {/* Main Form */}
          <div className="space-y-4">
            <UserForm
              user={user}
              onSubmit={handleSubmit}
              onCancel={handleCancel}
              isLoading={updateUser.isPending}
            />
          </div>

          {/* Sidebar Info */}
          <div className="space-y-4">
            {/* Account Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  {t("detail.accountInfo.title")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-sm font-medium text-muted-foreground">
                    {t("detail.accountInfo.userId")}
                  </div>
                  <div className="text-sm font-mono">{user.id}</div>
                </div>

                <Separator />

                <div>
                  <div className="text-sm font-medium text-muted-foreground">
                    {t("detail.accountInfo.status")}
                  </div>
                  <Badge variant={user.status === "active" ? "default" : "secondary"}>
                    {t(`status.${user.status}`)}
                  </Badge>
                </div>

                <Separator />

                <div>
                  <div className="text-sm font-medium text-muted-foreground">
                    {t("detail.accountInfo.lastLogin")}
                  </div>
                  <div className="text-sm">
                    {user.lastLogin
                      ? new Date(user.lastLogin).toLocaleString("de-DE")
                      : t("table.neverLoggedIn")}
                  </div>
                </div>

                <Separator />

                <div>
                  <div className="text-sm font-medium text-muted-foreground">
                    {t("detail.accountInfo.created")}
                  </div>
                  <div className="text-sm">
                    {user.createdAt
                      ? new Date(user.createdAt).toLocaleDateString("de-DE")
                      : "-"}
                  </div>
                </div>

                <Separator />

                <Button
                  variant="outline"
                  className="w-full gap-2"
                  onClick={handleResetPassword}
                  disabled={resetPassword.isPending}
                >
                  <Mail className="h-4 w-4" />
                  {t("actions.resetPassword")}
                </Button>
              </CardContent>
            </Card>

            {/* Activity History */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  {t("detail.activity.title")}
                </CardTitle>
                <CardDescription>{t("detail.activity.description")}</CardDescription>
              </CardHeader>
              <CardContent>
                {activity && activity.length > 0 ? (
                  <div className="space-y-3">
                    {activity.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col gap-1 text-sm border-l-2 border-muted pl-3"
                      >
                        <span className="font-medium">{item.action}</span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(item.timestamp).toLocaleString("de-DE")}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    {t("detail.activity.noActivity")}
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
