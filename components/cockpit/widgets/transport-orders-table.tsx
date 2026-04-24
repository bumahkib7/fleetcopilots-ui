"use client";

import { useMemo } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
  type ColumnFiltersState,
} from "@tanstack/react-table";
import { ArrowUpDown, Search, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import type { Assignment } from "@/lib/api/types/planning";
import { format } from "date-fns";
import { useState } from "react";

interface TransportOrdersTableProps {
  orders: Assignment[];
  onOrderSelect?: (order: Assignment) => void;
  selectedOrderId?: string | undefined;
}

export function TransportOrdersTable({
  orders,
  onOrderSelect,
  selectedOrderId,
}: TransportOrdersTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columns = useMemo<ColumnDef<Assignment>[]>(
    () => [
      {
        accessorKey: "assignmentNumber",
        header: ({ column }) => {
          return (
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
              className="h-8 px-2"
            >
              Order #
              <ArrowUpDown className="ml-2 h-3 w-3" />
            </Button>
          );
        },
        cell: ({ row }) => (
          <div className="font-medium">{row.getValue("assignmentNumber")}</div>
        ),
      },
      {
        accessorKey: "pickupLocation.name",
        header: "Pickup Location",
        cell: ({ row }) => (
          <div className="max-w-[200px] truncate">
            {row.original.pickupLocation.name}
          </div>
        ),
      },
      {
        accessorKey: "deliveryLocation.name",
        header: "Delivery Location",
        cell: ({ row }) => (
          <div className="max-w-[200px] truncate">
            {row.original.deliveryLocation.name}
          </div>
        ),
      },
      {
        accessorKey: "pickupWindow.start",
        header: "Pickup Time",
        cell: ({ row }) => {
          const time = row.original.pickupWindow.start;
          return time ? format(new Date(time), "MMM dd, HH:mm") : "-";
        },
      },
      {
        accessorKey: "deliveryWindow.start",
        header: "Delivery Time",
        cell: ({ row }) => {
          const time = row.original.deliveryWindow.start;
          return time ? format(new Date(time), "MMM dd, HH:mm") : "-";
        },
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
          const status = row.getValue("status") as string;
          const statusStyles = {
            unassigned: "bg-gray-100 text-gray-800 border-gray-300",
            assigned: "bg-blue-100 text-blue-800 border-blue-300",
            in_progress: "bg-yellow-100 text-yellow-800 border-yellow-300",
            completed: "bg-green-100 text-green-800 border-green-300",
            cancelled: "bg-red-100 text-red-800 border-red-300",
            failed: "bg-red-100 text-red-800 border-red-300",
          };
          return (
            <Badge
              variant="outline"
              className={statusStyles[status as keyof typeof statusStyles]}
            >
              {status.replace("_", " ")}
            </Badge>
          );
        },
      },
      {
        accessorKey: "priority",
        header: "Priority",
        cell: ({ row }) => {
          const priority = row.getValue("priority") as string;
          const priorityStyles = {
            low: "bg-gray-100 text-gray-700",
            normal: "bg-blue-100 text-blue-700",
            high: "bg-orange-100 text-orange-700",
            urgent: "bg-red-100 text-red-700",
          };
          return (
            <Badge className={priorityStyles[priority as keyof typeof priorityStyles]}>
              {priority}
            </Badge>
          );
        },
      },
      {
        accessorKey: "shipments",
        header: "Packages",
        cell: ({ row }) => {
          const shipments = row.original.shipments;
          const totalWeight = shipments.reduce((sum, s) => sum + s.weight, 0);
          const totalQty = shipments.reduce((sum, s) => sum + s.quantity, 0);
          return (
            <div className="flex items-center gap-1 text-sm">
              <Package className="h-3 w-3" />
              <span>{totalQty} ({totalWeight}kg)</span>
            </div>
          );
        },
      },
    ],
    []
  );

  const table = useReactTable({
    data: orders,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    state: {
      sorting,
      columnFilters,
      globalFilter,
    },
  });

  return (
    <div className="flex flex-col h-full">
      {/* Search Bar */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border bg-muted/30">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search orders..."
            value={globalFilter ?? ""}
            onChange={(e) => setGlobalFilter(e.target.value)}
            className="pl-8 h-9"
          />
        </div>
        <div className="text-sm text-muted-foreground">
          {table.getFilteredRowModel().rows.length} orders
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <table className="w-full border-collapse">
          <thead className="sticky top-0 bg-muted/50 backdrop-blur-sm z-10">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="border-b border-border">
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className="text-left font-semibold text-xs uppercase tracking-wide px-3 py-3"
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="text-center py-12 text-muted-foreground"
                >
                  No transport orders found
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => onOrderSelect?.(row.original)}
                  className={`
                    border-b border-border cursor-pointer transition-colors
                    hover:bg-muted/50
                    ${selectedOrderId === row.original.id ? "bg-primary/10" : ""}
                  `}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-3 py-3 text-sm">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
