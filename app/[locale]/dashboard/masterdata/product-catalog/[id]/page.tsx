// ============================================================================
// Product Details Page - Stammdaten
// ============================================================================

"use client";

import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { ArrowLeft, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductDetails } from "@/components/stammdaten/product-catalog/ProductDetails";
import { Skeleton } from "@/components/ui/skeleton";
import { useProduct } from "@/lib/hooks/stammdaten/use-product-catalog";

interface ProductDetailsPageProps {
  params: {
    id: string;
    locale: string;
  };
}

export default function ProductDetailsPage({ params }: ProductDetailsPageProps) {
  const t = useTranslations("stammdaten.products");
  const router = useRouter();
  const locale = useLocale();

  const { data: product, isLoading } = useProduct(params.id);

  const handleBack = () => {
    router.push(`/${locale}/dashboard/masterdata/product-catalog`);
  };

  const handleEdit = () => {
    router.push(`/${locale}/dashboard/masterdata/product-catalog/${params.id}/edit`);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-10 w-24" />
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
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button onClick={handleBack} variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">{product.productName}</h1>
            <p className="text-muted-foreground">{product.productCode}</p>
          </div>
        </div>
        <Button onClick={handleEdit}>
          <Edit className="mr-2 h-4 w-4" />
          {t("actions.edit")}
        </Button>
      </div>

      {/* Details */}
      <ProductDetails product={product} />
    </div>
  );
}
