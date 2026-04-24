// ============================================================================
// Edit Product Page - Stammdaten
// ============================================================================

"use client";

import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductForm } from "@/components/stammdaten/product-catalog/ProductForm";
import { Skeleton } from "@/components/ui/skeleton";
import { useProduct, useUpdateProduct } from "@/lib/hooks/stammdaten/use-product-catalog";
import { toast } from "sonner";
import type { CreateProductRequest } from "@/types/stammdaten";

interface EditProductPageProps {
  params: {
    id: string;
    locale: string;
  };
}

export default function EditProductPage({ params }: EditProductPageProps) {
  const t = useTranslations("stammdaten.products");
  const router = useRouter();
  const locale = useLocale();

  const { data: product, isLoading } = useProduct(params.id);
  const updateMutation = useUpdateProduct();

  const handleSubmit = async (data: CreateProductRequest) => {
    try {
      await updateMutation.mutateAsync({ id: params.id, data });
      toast.success(t("messages.updateSuccess"));
      router.push(`/${locale}/dashboard/masterdata/product-catalog/${params.id}`);
    } catch (error) {
      toast.error(t("messages.updateError"));
      console.error("Update product error:", error);
    }
  };

  const handleBack = () => {
    router.push(`/${locale}/dashboard/masterdata/product-catalog/${params.id}`);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10 rounded-md" />
          <Skeleton className="h-10 w-64" />
        </div>
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="space-y-6">
        <Button onClick={handleBack} variant="ghost" size="icon">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <p className="text-muted-foreground">{t("messages.notFound")}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button onClick={handleBack} variant="ghost" size="icon">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-3xl font-bold">{t("actions.edit")} - {product.productName}</h1>
      </div>

      {/* Form */}
      <ProductForm
        product={product}
        onSubmit={handleSubmit}
        isSubmitting={updateMutation.isPending}
      />
    </div>
  );
}
