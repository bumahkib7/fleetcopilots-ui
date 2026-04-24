// ============================================================================
// Customers API Client - Customer Management (Stammdaten)
// ============================================================================

import { apiClient } from "../client";
import type { PaginatedResponse } from "@/types/api";
import type {
  Customer,
  CreateCustomerRequest,
  UpdateCustomerRequest,
  CustomerFilters,
  CustomerBalance,
  CustomerOrder,
} from "@/types/stammdaten";

const CUSTOMERS_ENDPOINT = "/customers";

// ----------------------------------------------------------------------------
// Query Functions
// ----------------------------------------------------------------------------

/**
 * Get all customers with optional filters
 */
export async function getCustomers(
  filters?: CustomerFilters
): Promise<PaginatedResponse<Customer>> {
  const params = new URLSearchParams();

  if (filters?.page !== undefined) params.append("page", filters.page.toString());
  if (filters?.pageSize !== undefined) params.append("pageSize", filters.pageSize.toString());
  if (filters?.type) params.append("type", filters.type);
  if (filters?.status) params.append("status", filters.status);
  if (filters?.paymentStatus) params.append("paymentStatus", filters.paymentStatus);
  if (filters?.search) params.append("search", filters.search);

  const queryString = params.toString();
  const endpoint = queryString ? `${CUSTOMERS_ENDPOINT}?${queryString}` : CUSTOMERS_ENDPOINT;

  const response = await apiClient.get<{
    success: boolean;
    message: string;
    customers: Customer[];
    totalElements: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
  }>(endpoint);

  // Unwrap backend response
  const unwrapped = response as unknown as {
    customers: Customer[];
    totalElements: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
  };

  return {
    data: unwrapped.customers,
    pagination: {
      page: unwrapped.currentPage,
      pageSize: unwrapped.pageSize,
      total: unwrapped.totalElements,
      totalPages: unwrapped.totalPages,
    },
  };
}

/**
 * Get a single customer by ID
 */
export async function getCustomer(id: string): Promise<Customer> {
  const response = await apiClient.get<Customer>(`${CUSTOMERS_ENDPOINT}/${id}`);
  return response as unknown as Customer;
}

/**
 * Get customer balance and credit info
 */
export async function getCustomerBalance(customerId: string): Promise<CustomerBalance> {
  const response = await apiClient.get<CustomerBalance>(
    `${CUSTOMERS_ENDPOINT}/${customerId}/balance`
  );
  return response as unknown as CustomerBalance;
}

/**
 * Get customer orders
 */
export async function getCustomerOrders(
  customerId: string,
  filters?: { page?: number; pageSize?: number }
): Promise<PaginatedResponse<CustomerOrder>> {
  const params = new URLSearchParams();
  if (filters?.page !== undefined) params.append("page", filters.page.toString());
  if (filters?.pageSize !== undefined) params.append("pageSize", filters.pageSize.toString());

  const queryString = params.toString();
  const endpoint = queryString
    ? `${CUSTOMERS_ENDPOINT}/${customerId}/orders?${queryString}`
    : `${CUSTOMERS_ENDPOINT}/${customerId}/orders`;

  const response = await apiClient.get<{
    orders: CustomerOrder[];
    totalElements: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
  }>(endpoint);

  const unwrapped = response as unknown as {
    orders: CustomerOrder[];
    totalElements: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
  };

  return {
    data: unwrapped.orders,
    pagination: {
      page: unwrapped.currentPage,
      pageSize: unwrapped.pageSize,
      total: unwrapped.totalElements,
      totalPages: unwrapped.totalPages,
    },
  };
}

// ----------------------------------------------------------------------------
// Mutation Functions
// ----------------------------------------------------------------------------

/**
 * Create a new customer
 */
export async function createCustomer(data: CreateCustomerRequest): Promise<Customer> {
  const response = await apiClient.post<Customer>(CUSTOMERS_ENDPOINT, data);
  return response as unknown as Customer;
}

/**
 * Update an existing customer
 */
export async function updateCustomer(id: string, data: UpdateCustomerRequest): Promise<Customer> {
  const response = await apiClient.put<Customer>(`${CUSTOMERS_ENDPOINT}/${id}`, data);
  return response as unknown as Customer;
}

/**
 * Delete a customer
 */
export async function deleteCustomer(id: string): Promise<void> {
  await apiClient.delete(`${CUSTOMERS_ENDPOINT}/${id}`);
}

/**
 * Update customer status
 */
export async function updateCustomerStatus(
  id: string,
  status: Customer["status"]
): Promise<Customer> {
  const response = await apiClient.patch<Customer>(`${CUSTOMERS_ENDPOINT}/${id}/status`, {
    status,
  });
  return response as unknown as Customer;
}
