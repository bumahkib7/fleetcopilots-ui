// ============================================================================
// Customer Details Page - Stammdaten > Customers > [id]
// ============================================================================

"use client";

import { CustomerDetails } from "@/components/stammdaten/customers/CustomerDetails";
import { useCustomer } from "@/lib/hooks/stammdaten/use-customers";
import { useParams } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";

export default function CustomerDetailPage() {
  const params = useParams();
  const locale = (params.locale as string) || "de";
  const customerId = params.id as string;

  const { data: customer, isLoading } = useCustomer(customerId);

  if (isLoading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="container mx-auto p-6">
        <p>Kunde nicht gefunden</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <CustomerDetails customer={customer} locale={locale as "de" | "en"} />
    </div>
  );
}
