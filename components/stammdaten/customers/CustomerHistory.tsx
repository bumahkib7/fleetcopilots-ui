// ============================================================================
// CustomerHistory - Customer order history and balance
// ============================================================================

"use client";

import { useTranslations } from "next-intl";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/shared/DataTable";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  useCustomerOrders,
  useCustomerBalance,
} from "@/lib/hooks/stammdaten/use-customers";
import type { CustomerOrder } from "@/types/stammdaten";

// ----------------------------------------------------------------------------
// CustomerHistory Component
// ----------------------------------------------------------------------------

interface CustomerHistoryProps {
  customerId: string;
  locale?: "de" | "en";
}

export function CustomerHistory({ customerId, locale = "de" }: CustomerHistoryProps) {
  const t = useTranslations("stammdaten.customers.history");

  const { data: balanceData } = useCustomerBalance(customerId);
  const { data: ordersData, isLoading } = useCustomerOrders(customerId, {
    page: 0,
    pageSize: 10,
  });

  const formatter = new Intl.NumberFormat(locale === "de" ? "de-DE" : "en-US", {
    style: "currency",
    currency: "EUR",
  });

  const dateFormatter = new Intl.DateTimeFormat(locale === "de" ? "de-DE" : "en-US");

  const columns: ColumnDef<CustomerOrder>[] = [
    {
      accessorKey: "orderNumber",
      header: t("orderNumber"),
    },
    {
      accessorKey: "orderDate",
      header: t("orderDate"),
      cell: ({ row }) => dateFormatter.format(new Date(row.original.orderDate)),
    },
    {
      accessorKey: "deliveryDate",
      header: t("deliveryDate"),
      cell: ({ row }) =>
        row.original.deliveryDate
          ? dateFormatter.format(new Date(row.original.deliveryDate))
          : "-",
    },
    {
      accessorKey: "status",
      header: t("status"),
      cell: ({ row }) => <Badge variant="outline">{row.original.status}</Badge>,
    },
    {
      accessorKey: "totalAmount",
      header: t("amount"),
      cell: ({ row }) => formatter.format(row.original.totalAmount),
    },
    {
      accessorKey: "isPaid",
      header: t("status"),
      cell: ({ row }) => (
        <Badge variant={row.original.isPaid ? "default" : "destructive"}>
          {row.original.isPaid ? t("paid") : t("unpaid")}
        </Badge>
      ),
    },
  ];

  const getBalanceColor = (status: string) => {
    switch (status) {
      case "OK":
        return "text-green-600";
      case "WARNING":
        return "text-yellow-600";
      case "OVER_LIMIT":
        return "text-red-600";
      default:
        return "";
    }
  };

  return (
    <div className="space-y-6">
      {/* Balance Card */}
      {balanceData && (
        <Card>
          <CardHeader>
            <CardTitle>{t("balanceTitle")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">{t("currentBalance")}</p>
                <p
                  className={`text-2xl font-bold ${getBalanceColor(
                    balanceData.status
                  )}`}
                >
                  {formatter.format(balanceData.currentBalance)}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t("creditLimit")}</p>
                <p className="text-2xl font-bold">
                  {formatter.format(balanceData.creditLimit)}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t("availableCredit")}</p>
                <p className="text-2xl font-bold">
                  {formatter.format(balanceData.availableCredit)}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t("overdueAmount")}</p>
                <p className="text-2xl font-bold text-red-600">
                  {formatter.format(balanceData.overdueAmount)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Orders Table */}
      <Card>
        <CardHeader>
          <CardTitle>{t("ordersTitle")}</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={ordersData?.data || []}
            isLoading={isLoading}
            emptyStateTitle={t("noOrders")}
            emptyStateDescription={t("noOrdersDescription")}
            pagination={true}
          />
        </CardContent>
      </Card>
    </div>
  );
}
