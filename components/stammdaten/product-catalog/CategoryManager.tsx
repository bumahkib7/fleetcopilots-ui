// ============================================================================
// Category Manager Component - Product Catalog
// ============================================================================

"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { CreateCategoryRequest, CategoryTreeResponse } from "@/types/stammdaten";

const categoryFormSchema = z.object({
  categoryCode: z.string().min(1, "Kategoriecode ist erforderlich"),
  categoryName: z.string().min(1, "Kategoriename ist erforderlich"),
  description: z.string().optional().nullable(),
  parentId: z.string().optional().nullable(),
  sortOrder: z.number().min(0).default(0),
});

type CategoryFormValues = z.infer<typeof categoryFormSchema>;

interface CategoryManagerProps {
  categories: CategoryTreeResponse[];
  onSubmit: (data: CreateCategoryRequest) => Promise<void>;
  isSubmitting?: boolean;
}

export function CategoryManager({
  categories,
  onSubmit,
  isSubmitting = false,
}: CategoryManagerProps) {
  const t = useTranslations("stammdaten.products.categoryManager");

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      categoryCode: "",
      categoryName: "",
      description: null,
      parentId: null,
      sortOrder: 0,
    },
  });

  const flattenCategories = (cats: CategoryTreeResponse[], level = 0): Array<{ id: string; name: string; level: number }> => {
    const result: Array<{ id: string; name: string; level: number }> = [];
    for (const cat of cats) {
      if (cat.id) {
        result.push({ id: cat.id, name: cat.categoryName, level });
      }
      if (cat.children && cat.children.length > 0) {
        result.push(...flattenCategories(cat.children, level + 1));
      }
    }
    return result;
  };

  const flatCategories = flattenCategories(categories);

  const handleSubmit = async (data: CategoryFormValues) => {
    await onSubmit(data);
    form.reset();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="categoryCode">{t("fields.categoryCode")}</Label>
              <Input
                id="categoryCode"
                {...form.register("categoryCode")}
                disabled={isSubmitting}
                placeholder="z.B. FOOD-001"
              />
              {form.formState.errors.categoryCode && (
                <p className="text-sm text-destructive mt-1">
                  {form.formState.errors.categoryCode.message}
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="categoryName">{t("fields.categoryName")}</Label>
              <Input
                id="categoryName"
                {...form.register("categoryName")}
                disabled={isSubmitting}
                placeholder="z.B. Lebensmittel"
              />
              {form.formState.errors.categoryName && (
                <p className="text-sm text-destructive mt-1">
                  {form.formState.errors.categoryName.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="description">{t("fields.description")}</Label>
            <Textarea
              id="description"
              {...form.register("description")}
              disabled={isSubmitting}
              placeholder="Optionale Beschreibung"
            />
          </div>

          <div>
            <Label htmlFor="parentId">{t("fields.parentCategory")}</Label>
            <Select
              value={form.watch("parentId") || ""}
              onValueChange={(value) => form.setValue("parentId", value || null)}
              disabled={isSubmitting}
            >
              <SelectTrigger>
                <SelectValue placeholder={t("fields.parentCategoryPlaceholder")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">{t("fields.noParent")}</SelectItem>
                {flatCategories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {"─".repeat(cat.level * 2)} {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="sortOrder">{t("fields.sortOrder")}</Label>
            <Input
              id="sortOrder"
              type="number"
              {...form.register("sortOrder", { valueAsNumber: true })}
              disabled={isSubmitting}
            />
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? t("actions.creating") : t("actions.create")}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
