// ============================================================================
// Create Product Page - Stammdaten
// ============================================================================

"use client";

import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductForm } from "@/components/stammdaten/product-catalog/ProductForm";
import { useCreateProduct } from "@/lib/hooks/stammdaten/use-product-catalog";
import { toast } from "sonner";
import type { CreateProductRequest } from "@/types/stammdaten";

export default function NewProductPage() {
  const t = useTranslations("stammdaten.products");
  const router = useRouter();
  const locale = useLocale();
  const createMutation = useCreateProduct();

  const handleSubmit = async (data: CreateProductRequest) => {
    try {
      const product = await createMutation.mutateAsync(data);
      toast.success(t("messages.createSuccess"));
      router.push(`/${locale}/dashboard/masterdata/product-catalog/${product.id}`);
    } catch (error) {
      toast.error(t("messages.createError"));
      console.error("Create product error:", error);
    }
  };

  const handleBack = () => {
    router.push(`/${locale}/dashboard/masterdata/product-catalog`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button onClick={handleBack} variant="ghost" size="icon">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-3xl font-bold">{t("actions.createNew")}</h1>
      </div>

      {/* Form */}
      <ProductForm
        onSubmit={handleSubmit}
        isSubmitting={createMutation.isPending}
      />
    </div>
  );
}
