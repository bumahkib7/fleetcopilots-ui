// ============================================================================
// Product Catalog API Client - Stammdaten (Master Data)
// ============================================================================

import { apiClient } from "../client";
import type {
  ProductResponse,
  CreateProductRequest,
  UpdateProductRequest,
  ProductFilters,
  ProductSearchDTO,
  CategoryTreeResponse,
  CategoryResponse,
  CreateCategoryRequest,
  UpdateCategoryRequest,
} from "@/types/stammdaten";
import type { PaginatedResponse } from "@/types/api";

const PRODUCTS_ENDPOINT = "/products";
const CATEGORIES_ENDPOINT = "/products/categories";

// ----------------------------------------------------------------------------
// Product Query Functions
// ----------------------------------------------------------------------------

export async function getProducts(filters?: ProductFilters): Promise<PaginatedResponse<ProductResponse>> {
  const params = new URLSearchParams();

  if (filters?.page !== undefined) params.append("page", filters.page.toString());
  if (filters?.pageSize !== undefined) params.append("size", filters.pageSize.toString());
  if (filters?.search) params.append("search", filters.search);
  if (filters?.categoryId) params.append("categoryId", filters.categoryId);
  if (filters?.status) params.append("status", filters.status);
  if (filters?.isHazmat !== undefined && filters?.isHazmat !== null) params.append("isHazmat", filters.isHazmat.toString());
  if (filters?.requiresRefrigeration !== undefined && filters?.requiresRefrigeration !== null) params.append("requiresRefrigeration", filters.requiresRefrigeration.toString());
  if (filters?.temperatureControlled !== undefined && filters?.temperatureControlled !== null) params.append("temperatureControlled", filters.temperatureControlled.toString());
  if (filters?.unitOfMeasure) params.append("unitOfMeasure", filters.unitOfMeasure);

  const queryString = params.toString();
  const endpoint = queryString ? `${PRODUCTS_ENDPOINT}?${queryString}` : PRODUCTS_ENDPOINT;

  const response = await apiClient.get<{
    content: ProductResponse[];
    totalElements: number;
    totalPages: number;
    number: number;
    size: number;
  }>(endpoint);

  // Unwrap Spring Page response
  const unwrapped = response as unknown as {
    content: ProductResponse[];
    totalElements: number;
    totalPages: number;
    number: number;
    size: number;
  };

  return {
    data: unwrapped.content,
    pagination: {
      page: unwrapped.number,
      pageSize: unwrapped.size,
      total: unwrapped.totalElements,
      totalPages: unwrapped.totalPages,
    },
  };
}

export async function getProduct(id: string): Promise<ProductResponse> {
  const response = await apiClient.get<ProductResponse>(`${PRODUCTS_ENDPOINT}/${id}`);
  return response as unknown as ProductResponse;
}

export async function searchProducts(query: string): Promise<ProductSearchDTO[]> {
  const response = await apiClient.get<ProductSearchDTO[]>(`${PRODUCTS_ENDPOINT}/search?q=${encodeURIComponent(query)}`);
  return response as unknown as ProductSearchDTO[];
}

// ----------------------------------------------------------------------------
// Product Mutation Functions
// ----------------------------------------------------------------------------

export async function createProduct(data: CreateProductRequest): Promise<ProductResponse> {
  const response = await apiClient.post<ProductResponse>(PRODUCTS_ENDPOINT, data);
  return response as unknown as ProductResponse;
}

export async function updateProduct(id: string, data: UpdateProductRequest): Promise<ProductResponse> {
  const response = await apiClient.put<ProductResponse>(`${PRODUCTS_ENDPOINT}/${id}`, data);
  return response as unknown as ProductResponse;
}

export async function deleteProduct(id: string): Promise<void> {
  await apiClient.delete(`${PRODUCTS_ENDPOINT}/${id}`);
}

// ----------------------------------------------------------------------------
// Category Query Functions
// ----------------------------------------------------------------------------

export async function getCategoryTree(): Promise<CategoryTreeResponse[]> {
  const response = await apiClient.get<CategoryTreeResponse[]>(CATEGORIES_ENDPOINT);
  return response as unknown as CategoryTreeResponse[];
}

export async function getCategory(id: string): Promise<CategoryResponse> {
  const response = await apiClient.get<CategoryResponse>(`${CATEGORIES_ENDPOINT}/${id}`);
  return response as unknown as CategoryResponse;
}

// ----------------------------------------------------------------------------
// Category Mutation Functions
// ----------------------------------------------------------------------------

export async function createCategory(data: CreateCategoryRequest): Promise<CategoryResponse> {
  const response = await apiClient.post<CategoryResponse>(CATEGORIES_ENDPOINT, data);
  return response as unknown as CategoryResponse;
}

export async function updateCategory(id: string, data: UpdateCategoryRequest): Promise<CategoryResponse> {
  const response = await apiClient.put<CategoryResponse>(`${CATEGORIES_ENDPOINT}/${id}`, data);
  return response as unknown as CategoryResponse;
}

export async function deleteCategory(id: string): Promise<void> {
  await apiClient.delete(`${CATEGORIES_ENDPOINT}/${id}`);
}

// ----------------------------------------------------------------------------
// Export as default object (matches other API clients pattern)
// ----------------------------------------------------------------------------

export const productCatalogApi = {
  // Products
  listProducts: getProducts,
  getProduct: getProduct,
  searchProducts: searchProducts,
  createProduct: createProduct,
  updateProduct: updateProduct,
  deleteProduct: deleteProduct,
  // Categories
  getCategoryTree: getCategoryTree,
  getCategory: getCategory,
  createCategory: createCategory,
  updateCategory: updateCategory,
  deleteCategory: deleteCategory,
};

export default productCatalogApi;
