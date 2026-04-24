// ============================================================================
// Product Catalog Hooks - Stammdaten (Master Data)
// ============================================================================

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getProducts,
  getProduct,
  searchProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategoryTree,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
} from "@/lib/api/stammdaten/product-catalog";
import type {
  CreateProductRequest,
  UpdateProductRequest,
  ProductFilters,
  CreateCategoryRequest,
  UpdateCategoryRequest,
} from "@/types/stammdaten";
import { parseApiError } from "@/lib/api/errors";

// ----------------------------------------------------------------------------
// Query Keys
// ----------------------------------------------------------------------------

export const productKeys = {
  all: ["stammdaten", "products"] as const,
  lists: () => [...productKeys.all, "list"] as const,
  list: (filters?: ProductFilters) => [...productKeys.lists(), filters] as const,
  details: () => [...productKeys.all, "detail"] as const,
  detail: (id: string) => [...productKeys.details(), id] as const,
  search: (query: string) => [...productKeys.all, "search", query] as const,
};

export const categoryKeys = {
  all: ["stammdaten", "categories"] as const,
  tree: () => [...categoryKeys.all, "tree"] as const,
  details: () => [...categoryKeys.all, "detail"] as const,
  detail: (id: string) => [...categoryKeys.details(), id] as const,
};

// ----------------------------------------------------------------------------
// Product Queries
// ----------------------------------------------------------------------------

export function useProducts(filters?: ProductFilters) {
  return useQuery({
    queryKey: productKeys.list(filters),
    queryFn: () => getProducts(filters),
    staleTime: 60 * 1000, // 1 minute
  });
}

export function useProduct(id: string, enabled = true) {
  return useQuery({
    queryKey: productKeys.detail(id),
    queryFn: () => getProduct(id),
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useProductSearch(query: string, enabled = true) {
  return useQuery({
    queryKey: productKeys.search(query),
    queryFn: () => searchProducts(query),
    enabled: enabled && query.length >= 2,
    staleTime: 30 * 1000, // 30 seconds
  });
}

// ----------------------------------------------------------------------------
// Product Mutations
// ----------------------------------------------------------------------------

export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateProductRequest) => createProduct(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: productKeys.lists() });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Create product failed:", parsedError.message);
    },
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateProductRequest }) =>
      updateProduct(id, data),
    onSuccess: (product) => {
      void queryClient.invalidateQueries({ queryKey: productKeys.lists() });
      if (product.id) {
        queryClient.setQueryData(productKeys.detail(product.id), product);
      }
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Update product failed:", parsedError.message);
    },
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteProduct(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: productKeys.lists() });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Delete product failed:", parsedError.message);
    },
  });
}

// ----------------------------------------------------------------------------
// Category Queries
// ----------------------------------------------------------------------------

export function useCategoryTree() {
  return useQuery({
    queryKey: categoryKeys.tree(),
    queryFn: () => getCategoryTree(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useCategory(id: string, enabled = true) {
  return useQuery({
    queryKey: categoryKeys.detail(id),
    queryFn: () => getCategory(id),
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// ----------------------------------------------------------------------------
// Category Mutations
// ----------------------------------------------------------------------------

export function useCreateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateCategoryRequest) => createCategory(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: categoryKeys.tree() });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Create category failed:", parsedError.message);
    },
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCategoryRequest }) =>
      updateCategory(id, data),
    onSuccess: (category) => {
      void queryClient.invalidateQueries({ queryKey: categoryKeys.tree() });
      if (category.id) {
        queryClient.setQueryData(categoryKeys.detail(category.id), category);
      }
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Update category failed:", parsedError.message);
    },
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteCategory(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: categoryKeys.tree() });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Delete category failed:", parsedError.message);
    },
  });
}
