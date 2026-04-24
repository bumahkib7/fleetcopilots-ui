// ============================================================================
// Category Management Page - Stammdaten
// ============================================================================

"use client";

import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CategoryManager } from "@/components/stammdaten/product-catalog/CategoryManager";
import { CategoryTreeNavigator } from "@/components/stammdaten/product-catalog/CategoryTreeNavigator";
import { useCategoryTree, useCreateCategory } from "@/lib/hooks/stammdaten/use-product-catalog";
import { toast } from "sonner";
import type { CreateCategoryRequest } from "@/types/stammdaten";

export default function CategoriesPage() {
  const t = useTranslations("stammdaten.products.categories");
  const router = useRouter();
  const locale = useLocale();

  const { data: categories, isLoading } = useCategoryTree();
  const createMutation = useCreateCategory();

  const handleBack = () => {
    router.push(`/${locale}/dashboard/masterdata/product-catalog`);
  };

  const handleSubmit = async (data: CreateCategoryRequest) => {
    try {
      await createMutation.mutateAsync(data);
      toast.success(t("messages.createSuccess"));
    } catch (error) {
      toast.error(t("messages.createError"));
      console.error("Create category error:", error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button onClick={handleBack} variant="ghost" size="icon">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-3xl font-bold">{t("pageTitle")}</h1>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-2 gap-6">
        {/* Category Manager Form */}
        <CategoryManager
          categories={categories || []}
          onSubmit={handleSubmit}
          isSubmitting={createMutation.isPending}
        />

        {/* Category Tree Preview */}
        <CategoryTreeNavigator
          categories={categories || []}
          selectedCategoryId={null}
          onCategorySelect={() => {}}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}
