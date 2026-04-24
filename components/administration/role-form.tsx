// ============================================================================
// Role Form Component - Create/Edit role with permission matrix
// ============================================================================

"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PermissionMatrix } from "./permission-matrix";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldIcon } from "@/components/icons/fluent-color-icons";
import type { Role, DataRightMatrix, CreateRoleRequest, UpdateRoleRequest } from "@/types/admin";
import { createEmptyPermissionMatrix } from "@/types/admin";

// ----------------------------------------------------------------------------
// Form Schema
// ----------------------------------------------------------------------------

const roleFormSchema = z.object({
  name: z
    .string()
    .min(3, "Der Rollenname muss mindestens 3 Zeichen lang sein")
    .max(50, "Der Rollenname darf maximal 50 Zeichen lang sein"),
  description: z
    .string()
    .min(10, "Die Beschreibung muss mindestens 10 Zeichen lang sein")
    .max(500, "Die Beschreibung darf maximal 500 Zeichen lang sein"),
});

type RoleFormValues = z.infer<typeof roleFormSchema>;

// ----------------------------------------------------------------------------
// Role Form Component
// ----------------------------------------------------------------------------

interface RoleFormProps {
  role?: Role;
  onSubmit: (data: CreateRoleRequest | UpdateRoleRequest) => void | Promise<void>;
  onCancel: () => void;
  isSubmitting?: boolean;
}

export function RoleForm({ role, onSubmit, onCancel, isSubmitting = false }: RoleFormProps) {
  const [permissions, setPermissions] = useState<DataRightMatrix>(
    role?.permissions ?? createEmptyPermissionMatrix()
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RoleFormValues>({
    resolver: zodResolver(roleFormSchema),
    defaultValues: {
      name: role?.name ?? "",
      description: role?.description ?? "",
    },
  });

  const onFormSubmit = (data: RoleFormValues) => {
    onSubmit({
      ...data,
      permissions,
    });
  };

  const isSystemRole = role?.isSystemRole ?? false;

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
      {/* Basic Information */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <ShieldIcon width={32} height={32} />
            <div>
              <CardTitle>Rollendaten</CardTitle>
              <CardDescription>
                Grundlegende Informationen über die Rolle
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">
              Rollenname <span className="text-destructive">*</span>
            </Label>
            <Input
              id="name"
              placeholder="z.B. Disponent, Fahrer, Manager"
              disabled={isSystemRole || isSubmitting}
              {...register("name")}
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">
              Beschreibung <span className="text-destructive">*</span>
            </Label>
            <textarea
              id="description"
              rows={3}
              placeholder="Beschreiben Sie die Rolle und ihre Verantwortlichkeiten..."
              disabled={isSystemRole || isSubmitting}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              {...register("description")}
            />
            {errors.description && (
              <p className="text-sm text-destructive">{errors.description.message}</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Permission Matrix */}
      <Card>
        <CardHeader>
          <CardTitle>Berechtigungen</CardTitle>
          <CardDescription>
            Legen Sie fest, welche Aktionen Benutzer mit dieser Rolle ausführen dürfen
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PermissionMatrix
            permissions={permissions}
            onChange={setPermissions}
            disabled={isSystemRole || isSubmitting}
          />
          {isSystemRole && (
            <p className="mt-4 text-sm text-muted-foreground">
              Systemrollen können nicht bearbeitet werden.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Form Actions */}
      <div className="flex items-center justify-end gap-4">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Abbrechen
        </Button>
        <Button type="submit" disabled={isSystemRole || isSubmitting}>
          {isSubmitting ? "Wird gespeichert..." : role ? "Aktualisieren" : "Erstellen"}
        </Button>
      </div>
    </form>
  );
}
