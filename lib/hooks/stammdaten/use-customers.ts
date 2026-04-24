// ============================================================================
// Customer Hooks - React Query hooks for customer management
// ============================================================================

"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  updateCustomerStatus,
  getCustomerBalance,
  getCustomerOrders,
} from "@/lib/api/stammdaten/customers";
import type {
  Customer,
  CreateCustomerRequest,
  UpdateCustomerRequest,
  CustomerFilters,
} from "@/types/stammdaten";

// ----------------------------------------------------------------------------
// Query Keys
// ----------------------------------------------------------------------------

export const customerKeys = {
  all: ["stammdaten", "customers"] as const,
  lists: () => [...customerKeys.all, "list"] as const,
  list: (filters?: CustomerFilters) => [...customerKeys.lists(), filters] as const,
  details: () => [...customerKeys.all, "detail"] as const,
  detail: (id: string) => [...customerKeys.details(), id] as const,
  balance: (id: string) => [...customerKeys.all, "balance", id] as const,
  orders: (id: string, filters?: { page?: number; pageSize?: number }) =>
    [...customerKeys.all, "orders", id, filters] as const,
};

// ----------------------------------------------------------------------------
// Query Hooks
// ----------------------------------------------------------------------------

/**
 * Get all customers with optional filters
 */
export function useCustomers(filters?: CustomerFilters) {
  return useQuery({
    queryKey: customerKeys.list(filters),
    queryFn: () => getCustomers(filters),
    staleTime: 60 * 1000, // 1 minute
  });
}

/**
 * Get a single customer by ID
 */
export function useCustomer(id: string, enabled = true) {
  return useQuery({
    queryKey: customerKeys.detail(id),
    queryFn: () => getCustomer(id),
    enabled: !!id && enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Get customer balance information
 */
export function useCustomerBalance(customerId: string, enabled = true) {
  return useQuery({
    queryKey: customerKeys.balance(customerId),
    queryFn: () => getCustomerBalance(customerId),
    enabled: !!customerId && enabled,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

/**
 * Get customer orders
 */
export function useCustomerOrders(
  customerId: string,
  filters?: { page?: number; pageSize?: number },
  enabled = true
) {
  return useQuery({
    queryKey: customerKeys.orders(customerId, filters),
    queryFn: () => getCustomerOrders(customerId, filters),
    enabled: !!customerId && enabled,
    staleTime: 60 * 1000, // 1 minute
  });
}

// ----------------------------------------------------------------------------
// Mutation Hooks
// ----------------------------------------------------------------------------

/**
 * Create a new customer
 */
export function useCreateCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateCustomerRequest) => createCustomer(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: customerKeys.lists() });
    },
  });
}

/**
 * Update an existing customer
 */
export function useUpdateCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCustomerRequest }) =>
      updateCustomer(id, data),
    onSuccess: (customer) => {
      void queryClient.invalidateQueries({ queryKey: customerKeys.lists() });
      queryClient.setQueryData(customerKeys.detail(customer.id), customer);
    },
  });
}

/**
 * Delete a customer
 */
export function useDeleteCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteCustomer(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: customerKeys.lists() });
    },
  });
}

/**
 * Update customer status
 */
export function useUpdateCustomerStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: Customer["status"] }) =>
      updateCustomerStatus(id, status),
    onSuccess: (customer) => {
      void queryClient.invalidateQueries({ queryKey: customerKeys.lists() });
      queryClient.setQueryData(customerKeys.detail(customer.id), customer);
    },
  });
}
