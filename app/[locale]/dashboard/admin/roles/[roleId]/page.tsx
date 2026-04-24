// ============================================================================
// Role Edit Page - Administration > Role Management > Edit
// ============================================================================

"use client";

import { useRouter, useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RoleForm } from "@/components/administration/role-form";
import { ShieldIcon } from "@/components/icons/fluent-color-icons";
import { useRole, useUpdateRole } from "@/lib/hooks/use-admin-roles";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import type { UpdateRoleRequest } from "@/types/admin";

// ----------------------------------------------------------------------------
// Role Edit Page
// ----------------------------------------------------------------------------

export default function RoleEditPage() {
  const router = useRouter();
  const params = useParams();
  const roleId = params.roleId as string;

  const { data: role, isLoading } = useRole(roleId);
  const updateRoleMutation = useUpdateRole(roleId);

  const handleSubmit = async (data: UpdateRoleRequest) => {
    await updateRoleMutation.mutateAsync(data);
    router.push("/dashboard/admin/roles");
  };

  const handleCancel = () => {
    router.push("/dashboard/admin/roles");
  };

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <LoadingSpinner size="lg" label="Rolle wird geladen..." />
      </div>
    );
  }

  if (!role) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Rolle nicht gefunden</CardTitle>
            <CardDescription>
              Die angeforderte Rolle konnte nicht gefunden werden.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => router.push("/dashboard/admin/roles")}>
              Zurück zur Übersicht
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      {/* Page Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.push("/dashboard/admin/roles")}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
            <ShieldIcon width={32} height={32} />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Rolle bearbeiten</h1>
            <p className="text-muted-foreground">
              Bearbeiten Sie die Rolle &quot;{role.name}&quot;
            </p>
          </div>
        </div>
      </div>

      {/* Role Form */}
      <RoleForm
        role={role}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        isSubmitting={updateRoleMutation.isPending}
      />
    </div>
  );
}
