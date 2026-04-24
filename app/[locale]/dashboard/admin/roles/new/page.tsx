// ============================================================================
// Role Create Page - Administration > Role Management > New
// ============================================================================

"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RoleForm } from "@/components/administration/role-form";
import { ShieldIcon } from "@/components/icons/fluent-color-icons";
import { useCreateRole } from "@/lib/hooks/use-admin-roles";
import type { CreateRoleRequest, UpdateRoleRequest } from "@/types/admin";

// ----------------------------------------------------------------------------
// Role Create Page
// ----------------------------------------------------------------------------

export default function RoleCreatePage() {
  const router = useRouter();
  const createRoleMutation = useCreateRole();

  const handleSubmit = async (data: CreateRoleRequest | UpdateRoleRequest) => {
    // Type guard: In create mode, we know this is CreateRoleRequest
    await createRoleMutation.mutateAsync(data as CreateRoleRequest);
    router.push("/dashboard/admin/roles");
  };

  const handleCancel = () => {
    router.push("/dashboard/admin/roles");
  };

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
            <h1 className="text-3xl font-bold tracking-tight">Neue Rolle erstellen</h1>
            <p className="text-muted-foreground">
              Erstellen Sie eine neue Rolle mit individuellen Berechtigungen
            </p>
          </div>
        </div>
      </div>

      {/* Role Form */}
      <RoleForm
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        isSubmitting={createRoleMutation.isPending}
      />
    </div>
  );
}
