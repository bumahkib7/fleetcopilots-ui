// ============================================================================
// Customers List Page - Stammdaten > Customers
// ============================================================================

"use client";

import { CustomerTable } from "@/components/stammdaten/customers/CustomerTable";
import { useParams } from "next/navigation";

export default function CustomersPage() {
  const params = useParams();
  const locale = (params.locale as string) || "de";

  return (
    <div className="container mx-auto p-6">
      <CustomerTable locale={locale as "de" | "en"} />
    </div>
  );
}
