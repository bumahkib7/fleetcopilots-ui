// ============================================================================
// Products List Page - Stammdaten
// ============================================================================

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Plus, AlertTriangle } from "lucide-react";
import { ProductTable } from "@/components/stammdaten/product-catalog/ProductTable";
import { ProductTableSkeleton } from "@/components/stammdaten/product-catalog/ProductTableSkeleton";
import { CategoryTreeNavigator } from "@/components/stammdaten/product-catalog/CategoryTreeNavigator";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useProducts, useDeleteProduct, useCategoryTree } from "@/lib/hooks/stammdaten/use-product-catalog";
import { toast } from "sonner";
import type { ProductResponse } from "@/types/stammdaten";

export default function ProductsPage() {
  const t = useTranslations("stammdaten.products");
  const router = useRouter();
  const locale = useLocale();

  const [deleteProduct, setDeleteProduct] = useState<ProductResponse | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);

  const { data: productsData, isLoading: productsLoading } = useProducts(
    selectedCategoryId ? { categoryId: selectedCategoryId } : {}
  );
  const { data: categories, isLoading: categoriesLoading } = useCategoryTree();
  const deleteMutation = useDeleteProduct();

  const handleView = (product: ProductResponse) => {
    if (product.id) {
      router.push(`/${locale}/dashboard/masterdata/product-catalog/${product.id}`);
    }
  };

  const handleEdit = (product: ProductResponse) => {
    if (product.id) {
      router.push(`/${locale}/dashboard/masterdata/product-catalog/${product.id}/edit`);
    }
  };

  const handleDeleteClick = (product: ProductResponse) => {
    setDeleteProduct(product);
  };

  const confirmDelete = async () => {
    if (!deleteProduct?.id) return;

    try {
      await deleteMutation.mutateAsync(deleteProduct.id);
      toast.success(t("messages.deleteSuccess"));
      setDeleteProduct(null);
    } catch (error) {
      toast.error(t("messages.deleteError"));
      console.error("Delete product error:", error);
    }
  };

  const handleCreateNew = () => {
    router.push(`/${locale}/dashboard/masterdata/product-catalog/new`);
  };

  const handleManageCategories = () => {
    router.push(`/${locale}/dashboard/masterdata/product-catalog/categories`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">{t("title")}</h1>
        <div className="flex gap-2">
          <Button onClick={handleManageCategories} variant="outline">
            {t("actions.manageCategories")}
          </Button>
          <Button onClick={handleCreateNew} disabled={productsLoading}>
            <Plus className="mr-2 h-4 w-4" />
            {t("actions.createNew")}
          </Button>
        </div>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-12 gap-6">
        {/* Category Navigator */}
        <div className="col-span-3">
          <CategoryTreeNavigator
            categories={categories || []}
            selectedCategoryId={selectedCategoryId}
            onCategorySelect={setSelectedCategoryId}
            isLoading={categoriesLoading}
          />
        </div>

        {/* Products Table */}
        <div className="col-span-9">
          {productsLoading ? (
            <ProductTableSkeleton />
          ) : (
            <ProductTable
              products={productsData?.data || []}
              isLoading={false}
              onView={handleView}
              onEdit={handleEdit}
              onDelete={handleDeleteClick}
            />
          )}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteProduct} onOpenChange={(open: boolean) => !open && setDeleteProduct(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              {t("deleteDialog.title")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("deleteDialog.description", {
                name: deleteProduct?.productName || "",
              })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("deleteDialog.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {t("deleteDialog.confirm")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
