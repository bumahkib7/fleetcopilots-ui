// ============================================================================
// New Customer Page - Stammdaten > Customers > New
// ============================================================================

"use client";

import { CustomerForm } from "@/components/stammdaten/customers/CustomerForm";
import { useParams } from "next/navigation";

export default function NewCustomerPage() {
  const params = useParams();
  const locale = (params.locale as string) || "de";

  return (
    <div className="container mx-auto p-6">
      <CustomerForm locale={locale as "de" | "en"} />
    </div>
  );
}
