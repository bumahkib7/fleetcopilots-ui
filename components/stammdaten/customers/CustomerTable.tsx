// ============================================================================
// CustomerTable - Customer list with filters and search
// ============================================================================

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Person24Regular } from "@fluentui/react-icons";
import { useCustomers } from "@/lib/hooks/stammdaten/use-customers";
import type { Customer, CustomerType, CustomerStatus } from "@/types/stammdaten";

// ----------------------------------------------------------------------------
// Status Badge Component
// ----------------------------------------------------------------------------

function CustomerStatusBadge({
  status,
}: {
  status: CustomerStatus;
}) {
  const tStatuses = useTranslations("stammdaten.customers.statuses");

  const variantMap: Record<CustomerStatus, "default" | "secondary" | "destructive"> = {
    ACTIVE: "default",
    INACTIVE: "secondary",
    BLOCKED: "destructive",
  };

  return <Badge variant={variantMap[status]}>{tStatuses(status)}</Badge>;
}

// ----------------------------------------------------------------------------
// Balance Display Component
// ----------------------------------------------------------------------------

function BalanceDisplay({
  balance,
  creditLimit,
  locale = "de",
}: {
  balance: number;
  creditLimit: number;
  locale?: "de" | "en";
}) {
  const percentage = (balance / creditLimit) * 100;
  const formatter = new Intl.NumberFormat(locale === "de" ? "de-DE" : "en-US", {
    style: "currency",
    currency: "EUR",
  });

  let color = "text-green-600";
  if (percentage >= 100) {
    color = "text-red-600";
  } else if (percentage >= 80) {
    color = "text-yellow-600";
  }

  return <span className={color}>{formatter.format(balance)}</span>;
}

// ----------------------------------------------------------------------------
// CustomerTable Component
// ----------------------------------------------------------------------------

interface CustomerTableProps {
  locale?: "de" | "en";
}

export function CustomerTable({ locale = "de" }: CustomerTableProps) {
  const router = useRouter();
  const t = useTranslations("stammdaten.customers.table");
  const tTypes = useTranslations("stammdaten.customers.types");
  const tStatuses = useTranslations("stammdaten.customers.statuses");
  const tPaymentTerms = useTranslations("stammdaten.customers.paymentTermsOptions");

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<CustomerType | "all">("all");
  const [statusFilter, setStatusFilter] = useState<CustomerStatus | "all">("all");

  const filters = {
    page: 0,
    pageSize: 10,
    ...(search && { search }),
    ...(typeFilter !== "all" && { type: typeFilter }),
    ...(statusFilter !== "all" && { status: statusFilter }),
  };

  const { data, isLoading } = useCustomers(filters);

  const columns: ColumnDef<Customer>[] = [
    {
      accessorKey: "customerNumber",
      header: t("customerNumber"),
    },
    {
      accessorKey: "name",
      header: t("name"),
      cell: ({ row }) => {
        const customer = row.original;
        if (customer.type === "BUSINESS") {
          return customer.companyName || customer.name;
        }
        return `${customer.firstName || ""} ${customer.lastName || ""}`.trim() || customer.name;
      },
    },
    {
      accessorKey: "type",
      header: t("type"),
      cell: ({ row }) => (
        <Badge variant="outline">{tTypes(row.original.type)}</Badge>
      ),
    },
    {
      accessorKey: "address.city",
      header: t("city"),
      cell: ({ row }) => row.original.address?.city || "-",
    },
    {
      accessorKey: "paymentTerms",
      header: t("paymentTerms"),
      cell: ({ row }) => tPaymentTerms(row.original.paymentTerms),
    },
    {
      accessorKey: "currentBalance",
      header: t("balance"),
      cell: ({ row }) => (
        <BalanceDisplay
          balance={row.original.currentBalance}
          creditLimit={row.original.creditLimit}
          locale={locale}
        />
      ),
    },
    {
      accessorKey: "status",
      header: t("status"),
      cell: ({ row }) => <CustomerStatusBadge status={row.original.status} />,
    },
  ];

  const handleRowClick = (customer: Customer) => {
    router.push(`/${locale}/dashboard/masterdata/customers/${customer.id}`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">{t("title")}</h2>
        <Button onClick={() => router.push(`/${locale}/dashboard/masterdata/customers/new`)}>
          <Person24Regular className="mr-2" />
          {t("addCustomer")}
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <Input
          placeholder={t("search")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />

        <Select
          value={typeFilter}
          onValueChange={(value) => setTypeFilter(value as CustomerType | "all")}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder={t("filterByType")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("allTypes")}</SelectItem>
            <SelectItem value="BUSINESS">{tTypes("BUSINESS")}</SelectItem>
            <SelectItem value="PRIVATE">{tTypes("PRIVATE")}</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={statusFilter}
          onValueChange={(value) => setStatusFilter(value as CustomerStatus | "all")}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder={t("filterByStatus")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("allStatuses")}</SelectItem>
            <SelectItem value="ACTIVE">{tStatuses("ACTIVE")}</SelectItem>
            <SelectItem value="INACTIVE">{tStatuses("INACTIVE")}</SelectItem>
            <SelectItem value="BLOCKED">{tStatuses("BLOCKED")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <DataTable
        columns={columns}
        data={data?.data || []}
        isLoading={isLoading}
        onRowClick={handleRowClick}
        emptyStateTitle={t("noCustomers")}
        emptyStateDescription={t("noCustomersDescription")}
        pagination={true}
      />
    </div>
  );
}
