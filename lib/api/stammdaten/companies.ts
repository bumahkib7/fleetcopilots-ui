// ============================================================================
// Companies API Client - Company Management (Stammdaten)
// ============================================================================

import { apiClient } from "../client";
import type { PaginatedResponse } from "@/types/api";
import type {
  Company,
  CreateCompanyRequest,
  UpdateCompanyRequest,
  CompanyFilters,
} from "@/types/stammdaten";

// ----------------------------------------------------------------------------
// Companies API Client
// ----------------------------------------------------------------------------

export const companiesApi = {
  /**
   * Get all companies with optional filters
   */
  list: async (filters?: CompanyFilters): Promise<PaginatedResponse<Company>> => {
    const params = new URLSearchParams();
    if (filters?.page !== undefined) params.append("page", filters.page.toString());
    if (filters?.pageSize !== undefined) params.append("pageSize", filters.pageSize.toString());
    if (filters?.search) params.append("search", filters.search);

    // Backend returns: { data: { success, message, companies[], totalElements, totalPages, currentPage, pageSize } }
    const response = await apiClient.get<{
      success: boolean;
      message: string;
      companies: Company[];
      totalElements: number;
      totalPages: number;
      currentPage: number;
      pageSize: number;
    }>(`/companies?${params.toString()}`);

    // The apiClient wraps responses in a data field
    const unwrapped = response as unknown as {
      companies: Company[];
      totalElements: number;
      totalPages: number;
      currentPage: number;
      pageSize: number;
    };

    return {
      data: unwrapped.companies,
      pagination: {
        page: unwrapped.currentPage,
        pageSize: unwrapped.pageSize,
        total: unwrapped.totalElements,
        totalPages: unwrapped.totalPages,
      },
    };
  },

  /**
   * Get a single company by ID
   */
  getById: async (id: string): Promise<Company> => {
    const response = await apiClient.get<Company>(`/companies/${id}`);
    return response as unknown as Company;
  },

  /**
   * Create a new company
   */
  create: async (data: CreateCompanyRequest): Promise<Company> => {
    const response = await apiClient.post<Company>("/companies", data);
    return response as unknown as Company;
  },

  /**
   * Update an existing company
   */
  update: async (id: string, data: UpdateCompanyRequest): Promise<Company> => {
    const response = await apiClient.put<Company>(`/companies/${id}`, data);
    return response as unknown as Company;
  },

  /**
   * Delete a company
   */
  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/companies/${id}`);
  },
};

export default companiesApi;
