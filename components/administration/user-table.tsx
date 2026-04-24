"use client";

// ============================================================================
// User Management Table - TanStack Table with filters and bulk actions
// ============================================================================

import * as React from "react";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
  type VisibilityState,
} from "@tanstack/react-table";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  MoreHorizontal,
  ArrowUpDown,
  Search,
  UserPlus,
  UserX,
  UserCog,
  Mail,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import type { AdminUser } from "@/lib/api/admin/users";
import type { UserRole } from "@/types/api";
import { useToggleUserStatus, useResetUserPassword, useDeleteUser } from "@/lib/hooks/use-admin-users";

// ----------------------------------------------------------------------------
// Props & Types
// ----------------------------------------------------------------------------

interface UserTableProps {
  data: AdminUser[];
  isLoading?: boolean;
  onRoleChange: (userId: string) => void;
  onBulkAction: (userIds: string[], action: "deactivate" | "activate" | "change_role") => void;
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

function getStatusBadgeVariant(status: string): "default" | "secondary" | "outline" {
  return status === "active" ? "default" : "secondary";
}

// ----------------------------------------------------------------------------
// Component
// ----------------------------------------------------------------------------

export function UserTable({ data, isLoading, onBulkAction }: UserTableProps) {
  const t = useTranslations("administration.users");
  const router = useRouter();
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});
  const [roleFilter, setRoleFilter] = React.useState<string>("all");
  const [statusFilter, setStatusFilter] = React.useState<string>("all");

  const toggleStatus = useToggleUserStatus();
  const resetPassword = useResetUserPassword();
  const deleteUser = useDeleteUser();

  // Column definitions
  const columns: ColumnDef<AdminUser>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <input
          type="checkbox"
          checked={table.getIsAllPageRowsSelected()}
          onChange={(e) => table.toggleAllPageRowsSelected(!!e.target.checked)}
          className="h-4 w-4 rounded border-gray-300"
        />
      ),
      cell: ({ row }) => (
        <input
          type="checkbox"
          checked={row.getIsSelected()}
          onChange={(e) => row.toggleSelected(!!e.target.checked)}
          className="h-4 w-4 rounded border-gray-300"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "firstName",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          {t("table.name")}
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="font-medium">
          {row.original.firstName} {row.original.lastName}
        </div>
      ),
    },
    {
      accessorKey: "email",
      header: t("table.email"),
      cell: ({ row }) => <div className="lowercase">{row.getValue("email")}</div>,
    },
    {
      accessorKey: "role",
      header: t("table.role"),
      cell: ({ row }) => {
        const role = row.getValue("role") as UserRole;
        return (
          <Badge variant={getRoleBadgeVariant(role)}>
            {t(`roles.${role.toLowerCase()}`)}
          </Badge>
        );
      },
    },
    {
      accessorKey: "status",
      header: t("table.status"),
      cell: ({ row }) => {
        const status = row.getValue("status") as string;
        return (
          <Badge variant={getStatusBadgeVariant(status)}>
            {t(`status.${status}`)}
          </Badge>
        );
      },
    },
    {
      accessorKey: "lastLogin",
      header: t("table.lastLogin"),
      cell: ({ row }) => {
        const lastLogin = row.getValue("lastLogin") as string | undefined;
        return lastLogin
          ? new Date(lastLogin).toLocaleDateString("de-DE", {
              year: "numeric",
              month: "2-digit",
              day: "2-digit",
              hour: "2-digit",
              minute: "2-digit",
            })
          : t("table.neverLoggedIn");
      },
    },
    {
      id: "actions",
      header: t("table.actions"),
      cell: ({ row }) => {
        const user = row.original;

        return (
          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">{t("actions.openMenu")}</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>{t("actions.title")}</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => router.push(`/dashboard/admin/users/${user.id}`)}>
                <UserCog className="mr-2 h-4 w-4" />
                {t("actions.edit")}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={async () => {
                  try {
                    await toggleStatus.mutateAsync({
                      userId: user.id,
                      status: user.status === "active" ? "inactive" : "active",
                    });
                    toast.success(
                      user.status === "active"
                        ? t("actions.deactivateSuccess")
                        : t("actions.activateSuccess")
                    );
                  } catch {
                    toast.error(t("actions.error"));
                  }
                }}
              >
                {user.status === "active" ? (
                  <>
                    <UserX className="mr-2 h-4 w-4" />
                    {t("actions.deactivate")}
                  </>
                ) : (
                  <>
                    <UserPlus className="mr-2 h-4 w-4" />
                    {t("actions.activate")}
                  </>
                )}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={async () => {
                  try {
                    await resetPassword.mutateAsync(user.id);
                    toast.success(t("actions.passwordResetSuccess"));
                  } catch {
                    toast.error(t("actions.error"));
                  }
                }}
              >
                <Mail className="mr-2 h-4 w-4" />
                {t("actions.resetPassword")}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-red-600"
                onClick={async () => {
                  if (confirm(t("actions.deleteConfirm"))) {
                    try {
                      await deleteUser.mutateAsync(user.id);
                      toast.success(t("actions.deleteSuccess"));
                    } catch {
                      toast.error(t("actions.error"));
                    }
                  }
                }}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                {t("actions.delete")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  const table = useReactTable({
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
  });

  // Apply role filter
  React.useEffect(() => {
    if (roleFilter === "all") {
      table.getColumn("role")?.setFilterValue(undefined);
    } else {
      table.getColumn("role")?.setFilterValue(roleFilter);
    }
  }, [roleFilter, table]);

  // Apply status filter
  React.useEffect(() => {
    if (statusFilter === "all") {
      table.getColumn("status")?.setFilterValue(undefined);
    } else {
      table.getColumn("status")?.setFilterValue(statusFilter);
    }
  }, [statusFilter, table]);

  const selectedRows = table.getFilteredSelectedRowModel().rows;
  const selectedUserIds = selectedRows.map((row) => row.original.id);

  return (
    <div className="w-full space-y-4">
      {/* Filters & Search */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 items-center gap-2">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t("search.placeholder")}
              value={(table.getColumn("email")?.getFilterValue() as string) ?? ""}
              onChange={(e) => table.getColumn("email")?.setFilterValue(e.target.value)}
              className="pl-8"
            />
          </div>

          <Select value={roleFilter} onValueChange={(value) => setRoleFilter(value ?? "all")}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder={t("filters.role")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("filters.allRoles")}</SelectItem>
              <SelectItem value="ADMIN">{t("roles.admin")}</SelectItem>
              <SelectItem value="DISPATCHER">{t("roles.dispatcher")}</SelectItem>
              <SelectItem value="DRIVER">{t("roles.driver")}</SelectItem>
              <SelectItem value="VIEWER">{t("roles.viewer")}</SelectItem>
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value ?? "all")}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder={t("filters.status")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("filters.allStatus")}</SelectItem>
              <SelectItem value="active">{t("status.active")}</SelectItem>
              <SelectItem value="inactive">{t("status.inactive")}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Bulk Actions */}
        {selectedUserIds.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">
              {t("bulkActions.selected", { count: selectedUserIds.length })}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                onBulkAction(selectedUserIds, "deactivate");
                setRowSelection({});
              }}
            >
              <UserX className="mr-2 h-4 w-4" />
              {t("bulkActions.deactivate")}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                onBulkAction(selectedUserIds, "activate");
                setRowSelection({});
              }}
            >
              <UserPlus className="mr-2 h-4 w-4" />
              {t("bulkActions.activate")}
            </Button>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  {t("table.loading")}
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  {t("table.noResults")}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          {t("pagination.showing", {
            from: table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1,
            to: Math.min(
              (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
              table.getFilteredRowModel().rows.length
            ),
            total: table.getFilteredRowModel().rows.length,
          })}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            {t("pagination.previous")}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            {t("pagination.next")}
          </Button>
        </div>
      </div>
    </div>
  );
}
