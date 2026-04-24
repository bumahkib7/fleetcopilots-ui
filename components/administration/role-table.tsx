// ============================================================================
// Role Table Component - TanStack Table for role management
// ============================================================================

"use client";

import { useMemo } from "react";
import { type ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal, Pencil, Copy, Trash2, Users } from "lucide-react";
import { DataTable } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Role } from "@/types/admin";
import { format } from "date-fns";
import { de } from "date-fns/locale";

// ----------------------------------------------------------------------------
// Role Table Component
// ----------------------------------------------------------------------------

interface RoleTableProps {
  roles: Role[];
  isLoading?: boolean;
  onEdit: (role: Role) => void;
  onDelete: (role: Role) => void;
  onClone: (role: Role) => void;
  onViewUsers: (role: Role) => void;
}

export function RoleTable({
  roles,
  isLoading = false,
  onEdit,
  onDelete,
  onClone,
  onViewUsers,
}: RoleTableProps) {

  const columns = useMemo<ColumnDef<Role>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Rollenname",
        cell: ({ row }) => {
          const role = row.original;
          return (
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div className="flex flex-col">
                <span className="font-medium">{role.name}</span>
                {role.description && (
                  <span className="text-sm text-muted-foreground line-clamp-1">
                    {role.description}
                  </span>
                )}
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "userCount",
        header: "Benutzer",
        cell: ({ row }) => {
          const count = row.original.userCount;
          return (
            <Badge variant="secondary" className="font-mono">
              {count}
            </Badge>
          );
        },
      },
      {
        accessorKey: "isSystemRole",
        header: "Typ",
        cell: ({ row }) => {
          const isSystem = row.original.isSystemRole;
          return isSystem ? (
            <Badge variant="outline" className="border-primary text-primary">
              System
            </Badge>
          ) : (
            <Badge variant="outline">Benutzerdefiniert</Badge>
          );
        },
      },
      {
        accessorKey: "updatedAt",
        header: "Zuletzt geändert",
        cell: ({ row }) => {
          const date = new Date(row.original.updatedAt);
          return (
            <span className="text-sm text-muted-foreground">
              {format(date, "dd.MM.yyyy HH:mm", { locale: de })}
            </span>
          );
        },
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => {
          const role = row.original;
          const isSystem = role.isSystemRole;

          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreHorizontal className="h-4 w-4" />
                  <span className="sr-only">Menü öffnen</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Aktionen</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onViewUsers(role)}>
                  <Users className="mr-2 h-4 w-4" />
                  Benutzer anzeigen ({role.userCount})
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onEdit(role)}
                  disabled={isSystem}
                >
                  <Pencil className="mr-2 h-4 w-4" />
                  Bearbeiten
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onClone(role)}>
                  <Copy className="mr-2 h-4 w-4" />
                  Duplizieren
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => onDelete(role)}
                  disabled={isSystem || role.userCount > 0}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Löschen
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          );
        },
      },
    ],
    [onEdit, onDelete, onClone, onViewUsers]
  );

  return (
    <DataTable
      columns={columns}
      data={roles}
      isLoading={isLoading}
      searchKey="name"
      searchPlaceholder="Rollen durchsuchen..."
      emptyStateTitle="Keine Rollen gefunden"
      emptyStateDescription="Es wurden keine Rollen im System gefunden."
      onRowClick={(role) => onEdit(role)}
    />
  );
}
