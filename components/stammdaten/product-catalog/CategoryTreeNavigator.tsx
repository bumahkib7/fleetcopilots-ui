// ============================================================================
// Category Tree Navigator Component - Product Catalog
// ============================================================================

"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronRight, ChevronDown, Folder, FolderOpen } from "lucide-react";
import type { CategoryTreeResponse } from "@/types/stammdaten";
import { cn } from "@/lib/utils";

interface CategoryTreeNavigatorProps {
  categories: CategoryTreeResponse[];
  selectedCategoryId?: string | null;
  onCategorySelect: (categoryId: string | null) => void;
  isLoading?: boolean;
}

export function CategoryTreeNavigator({
  categories,
  selectedCategoryId,
  onCategorySelect,
  isLoading = false,
}: CategoryTreeNavigatorProps) {
  const t = useTranslations("stammdaten.products.categories");
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());

  const toggleExpand = (categoryId: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(categoryId)) {
      newExpanded.delete(categoryId);
    } else {
      newExpanded.add(categoryId);
    }
    setExpandedCategories(newExpanded);
  };

  const renderCategory = (category: CategoryTreeResponse, level = 0) => {
    const hasChildren = category.children && category.children.length > 0;
    const isExpanded = category.id ? expandedCategories.has(category.id) : false;
    const isSelected = category.id === selectedCategoryId;

    return (
      <div key={category.id || category.categoryCode}>
        <div
          className={cn(
            "flex items-center gap-1 py-1.5 px-2 rounded-md cursor-pointer hover:bg-accent transition-colors",
            isSelected && "bg-primary/10 text-primary font-medium",
            level > 0 && "ml-4"
          )}
          style={{ paddingLeft: `${level * 16 + 8}px` }}
        >
          {hasChildren && category.id && (
            <Button
              variant="ghost"
              size="icon"
              className="h-5 w-5 p-0"
              onClick={(e) => {
                e.stopPropagation();
                toggleExpand(category.id!);
              }}
            >
              {isExpanded ? (
                <ChevronDown className="h-3 w-3" />
              ) : (
                <ChevronRight className="h-3 w-3" />
              )}
            </Button>
          )}
          {!hasChildren && <div className="w-5" />}

          <div
            className="flex items-center gap-2 flex-1"
            onClick={() => onCategorySelect(category.id || null)}
          >
            {isExpanded ? (
              <FolderOpen className="h-4 w-4 text-muted-foreground" />
            ) : (
              <Folder className="h-4 w-4 text-muted-foreground" />
            )}
            <span className="text-sm">{category.categoryName}</span>
            {category.description && (
              <span className="text-xs text-muted-foreground">
                ({category.description})
              </span>
            )}
          </div>
        </div>

        {hasChildren && isExpanded && (
          <div>
            {category.children.map((child) => renderCategory(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{t("title")}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">{t("loading")}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>{t("title")}</CardTitle>
          {selectedCategoryId && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onCategorySelect(null)}
            >
              {t("clearFilter")}
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-1">
        {categories.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("empty")}</p>
        ) : (
          <>
            <div
              className={cn(
                "flex items-center gap-2 py-1.5 px-2 rounded-md cursor-pointer hover:bg-accent transition-colors",
                !selectedCategoryId && "bg-primary/10 text-primary font-medium"
              )}
              onClick={() => onCategorySelect(null)}
            >
              <Folder className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">{t("allCategories")}</span>
            </div>
            {categories.map((category) => renderCategory(category))}
          </>
        )}
      </CardContent>
    </Card>
  );
}
