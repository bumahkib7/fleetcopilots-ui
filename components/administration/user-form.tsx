"use client";

// ============================================================================
// User Form Component - Create/Edit Users
// ============================================================================

import * as React from "react";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { Loader2, Save, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import type { AdminUser } from "@/lib/api/admin/users";
import type { UserRole } from "@/types/api";

// ----------------------------------------------------------------------------
// Types
// ----------------------------------------------------------------------------

export interface UserFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: UserRole;
  status: "active" | "inactive";
}

interface UserFormProps {
  user?: AdminUser;
  onSubmit: (data: UserFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

// ----------------------------------------------------------------------------
// Component
// ----------------------------------------------------------------------------

export function UserForm({ user, onSubmit, onCancel, isLoading }: UserFormProps) {
  const t = useTranslations("administration.users.form");
  const [isActive, setIsActive] = React.useState<boolean>(user ? user.status === "active" : true);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    setValue,
  } = useForm<UserFormData>({
    defaultValues: {
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      email: user?.email || "",
      phone: user?.phone || "",
      role: user?.role || "VIEWER",
      status: user?.status || "active",
    },
  });

  const selectedRole = watch("role");

  const onFormSubmit = async (data: UserFormData) => {
    await onSubmit({
      ...data,
      status: isActive ? "active" : "inactive",
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{user ? t("editTitle") : t("createTitle")}</CardTitle>
        <CardDescription>
          {user ? t("editDescription") : t("createDescription")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
          {/* Personal Information */}
          <div className="space-y-4">
            <div className="text-sm font-semibold">{t("sections.personal")}</div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="firstName">
                  {t("fields.firstName")}
                  <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="firstName"
                  {...register("firstName", {
                    required: t("validation.firstNameRequired"),
                  })}
                  placeholder={t("placeholders.firstName")}
                />
                {errors.firstName && (
                  <p className="text-sm text-red-600">{errors.firstName.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="lastName">
                  {t("fields.lastName")}
                  <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="lastName"
                  {...register("lastName", {
                    required: t("validation.lastNameRequired"),
                  })}
                  placeholder={t("placeholders.lastName")}
                />
                {errors.lastName && (
                  <p className="text-sm text-red-600">{errors.lastName.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">
                {t("fields.email")}
                <span className="text-red-500">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                {...register("email", {
                  required: t("validation.emailRequired"),
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: t("validation.emailInvalid"),
                  },
                })}
                placeholder={t("placeholders.email")}
              />
              {errors.email && (
                <p className="text-sm text-red-600">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">{t("fields.phone")}</Label>
              <Input
                id="phone"
                type="tel"
                {...register("phone")}
                placeholder={t("placeholders.phone")}
              />
            </div>
          </div>

          {/* Role & Permissions */}
          <div className="space-y-4">
            <div className="text-sm font-semibold">{t("sections.rolePermissions")}</div>

            <div className="space-y-2">
              <Label htmlFor="role">
                {t("fields.role")}
                <span className="text-red-500">*</span>
              </Label>
              <Select
                value={selectedRole}
                onValueChange={(value) => setValue("role", value as UserRole)}
              >
                <SelectTrigger id="role">
                  <SelectValue placeholder={t("placeholders.role")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ADMIN">
                    <div className="flex flex-col items-start">
                      <span className="font-medium">{t("roles.admin")}</span>
                      <span className="text-xs text-muted-foreground">
                        {t("roleDescriptions.admin")}
                      </span>
                    </div>
                  </SelectItem>
                  <SelectItem value="DISPATCHER">
                    <div className="flex flex-col items-start">
                      <span className="font-medium">{t("roles.dispatcher")}</span>
                      <span className="text-xs text-muted-foreground">
                        {t("roleDescriptions.dispatcher")}
                      </span>
                    </div>
                  </SelectItem>
                  <SelectItem value="DRIVER">
                    <div className="flex flex-col items-start">
                      <span className="font-medium">{t("roles.driver")}</span>
                      <span className="text-xs text-muted-foreground">
                        {t("roleDescriptions.driver")}
                      </span>
                    </div>
                  </SelectItem>
                  <SelectItem value="VIEWER">
                    <div className="flex flex-col items-start">
                      <span className="font-medium">{t("roles.viewer")}</span>
                      <span className="text-xs text-muted-foreground">
                        {t("roleDescriptions.viewer")}
                      </span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
              {errors.role && (
                <p className="text-sm text-red-600">{errors.role.message}</p>
              )}
            </div>

            {/* Role Permissions Info */}
            <div className="rounded-lg bg-muted p-4">
              <p className="text-sm font-medium mb-2">{t("rolePermissions.title")}</p>
              <ul className="text-xs text-muted-foreground space-y-1">
                {selectedRole === "ADMIN" && (
                  <>
                    <li>• {t("rolePermissions.admin.1")}</li>
                    <li>• {t("rolePermissions.admin.2")}</li>
                    <li>• {t("rolePermissions.admin.3")}</li>
                  </>
                )}
                {selectedRole === "DISPATCHER" && (
                  <>
                    <li>• {t("rolePermissions.dispatcher.1")}</li>
                    <li>• {t("rolePermissions.dispatcher.2")}</li>
                    <li>• {t("rolePermissions.dispatcher.3")}</li>
                  </>
                )}
                {selectedRole === "DRIVER" && (
                  <>
                    <li>• {t("rolePermissions.driver.1")}</li>
                    <li>• {t("rolePermissions.driver.2")}</li>
                    <li>• {t("rolePermissions.driver.3")}</li>
                  </>
                )}
                {selectedRole === "VIEWER" && (
                  <>
                    <li>• {t("rolePermissions.viewer.1")}</li>
                    <li>• {t("rolePermissions.viewer.2")}</li>
                  </>
                )}
              </ul>
            </div>
          </div>

          {/* Account Status */}
          <div className="space-y-4">
            <div className="text-sm font-semibold">{t("sections.status")}</div>

            <div className="flex items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <Label htmlFor="status" className="text-base">
                  {t("fields.activeStatus")}
                </Label>
                <div className="text-sm text-muted-foreground">
                  {isActive ? t("statusHelp.active") : t("statusHelp.inactive")}
                </div>
              </div>
              <Switch
                id="status"
                checked={isActive}
                onCheckedChange={(checked) => setIsActive(checked)}
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center gap-2 pt-4 border-t">
            <Button
              type="submit"
              disabled={isSubmitting || isLoading}
              className="gap-2"
            >
              {isSubmitting || isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {t("buttons.saving")}
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  {user ? t("buttons.update") : t("buttons.create")}
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isSubmitting || isLoading}
              className="gap-2"
            >
              <X className="h-4 w-4" />
              {t("buttons.cancel")}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
