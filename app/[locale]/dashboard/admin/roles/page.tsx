// ============================================================================
// Roles List Page - Administration > Role Management
// ============================================================================

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { RoleTable } from "@/components/administration/role-table";
import { ShieldIcon, PeopleTeamIcon } from "@/components/icons/fluent-color-icons";
import { useRoles, useDeleteRole, useCloneRole } from "@/lib/hooks/use-admin-roles";
import type { Role } from "@/types/admin";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";

// ----------------------------------------------------------------------------
// Roles List Page
// ----------------------------------------------------------------------------

export default function RolesPage() {
  const router = useRouter();
  const { data: roles, isLoading } = useRoles();
  const deleteRoleMutation = useDeleteRole();
  const cloneRoleMutation = useCloneRole();

  const [roleToDelete, setRoleToDelete] = useState<Role | null>(null);
  const [roleToClone, setRoleToClone] = useState<Role | null>(null);
  const [cloneName, setCloneName] = useState("");
  const [viewUsersRole, setViewUsersRole] = useState<Role | null>(null);

  const handleEdit = (role: Role) => {
    router.push(`/dashboard/admin/roles/${role.id}`);
  };

  const handleCreate = () => {
    router.push("/dashboard/admin/roles/new");
  };

  const handleDelete = (role: Role) => {
    setRoleToDelete(role);
  };

  const confirmDelete = async () => {
    if (!roleToDelete) return;

    await deleteRoleMutation.mutateAsync(roleToDelete.id);
    setRoleToDelete(null);
  };

  const handleClone = (role: Role) => {
    setRoleToClone(role);
    setCloneName(`${role.name} (Kopie)`);
  };

  const confirmClone = async () => {
    if (!roleToClone || !cloneName.trim()) return;

    await cloneRoleMutation.mutateAsync({
      roleId: roleToClone.id,
      name: cloneName.trim(),
    });
    setRoleToClone(null);
    setCloneName("");
  };

  const handleViewUsers = (role: Role) => {
    setViewUsersRole(role);
  };

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
            <ShieldIcon width={32} height={32} />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Rollenverwaltung</h1>
            <p className="text-muted-foreground">
              Verwalten Sie Rollen und Berechtigungen für Ihre Organisation
            </p>
          </div>
        </div>
        <Button onClick={handleCreate} size="lg">
          <Plus className="mr-2 h-4 w-4" />
          Neue Rolle
        </Button>
      </div>

      {/* Stats Card */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gesamt Rollen</CardTitle>
            <ShieldIcon width={20} height={20} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{roles?.length ?? 0}</div>
            <p className="text-xs text-muted-foreground">
              Im System konfiguriert
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Systemrollen</CardTitle>
            <ShieldIcon width={20} height={20} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {roles?.filter((r) => r.isSystemRole).length ?? 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Vordefinierte Rollen
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Benutzerdefiniert</CardTitle>
            <PeopleTeamIcon width={20} height={20} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {roles?.filter((r) => !r.isSystemRole).length ?? 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Angepasste Rollen
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Roles Table */}
      <Card>
        <CardHeader>
          <CardTitle>Alle Rollen</CardTitle>
          <CardDescription>
            Übersicht über alle konfigurierten Rollen und deren Berechtigungen
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex h-[400px] items-center justify-center">
              <LoadingSpinner size="lg" label="Rollen werden geladen..." />
            </div>
          ) : (
            <RoleTable
              roles={roles ?? []}
              isLoading={isLoading}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onClone={handleClone}
              onViewUsers={handleViewUsers}
            />
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!roleToDelete} onOpenChange={() => setRoleToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Rolle löschen?</AlertDialogTitle>
            <AlertDialogDescription>
              Sind Sie sicher, dass Sie die Rolle &quot;{roleToDelete?.name}&quot; löschen möchten?
              Diese Aktion kann nicht rückgängig gemacht werden.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Abbrechen</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Löschen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Clone Role Dialog */}
      <Dialog open={!!roleToClone} onOpenChange={() => setRoleToClone(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rolle duplizieren</DialogTitle>
            <DialogDescription>
              Erstellen Sie eine Kopie von &quot;{roleToClone?.name}&quot; mit denselben Berechtigungen
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label htmlFor="clone-name" className="text-sm font-medium">
                Name der neuen Rolle
              </label>
              <input
                id="clone-name"
                type="text"
                value={cloneName}
                onChange={(e) => setCloneName(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                placeholder="Name eingeben..."
              />
            </div>
          </div>
          <div className="flex justify-end gap-4">
            <Button variant="outline" onClick={() => setRoleToClone(null)}>
              Abbrechen
            </Button>
            <Button onClick={confirmClone} disabled={!cloneName.trim()}>
              Duplizieren
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* View Users Dialog */}
      <Dialog open={!!viewUsersRole} onOpenChange={() => setViewUsersRole(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Benutzer mit Rolle: {viewUsersRole?.name}
              </div>
            </DialogTitle>
            <DialogDescription>
              {viewUsersRole?.userCount ?? 0} Benutzer haben diese Rolle zugewiesen
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-muted-foreground">
              Benutzerübersicht wird in einer zukünftigen Version hinzugefügt.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
