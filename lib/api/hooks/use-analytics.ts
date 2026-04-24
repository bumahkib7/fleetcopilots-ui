// ============================================================================
// Analytics & Reports API Hooks
// ============================================================================

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "../client";
import type {
  DashboardStats,
  VehicleUtilization,
  DriverPerformance,
  FuelConsumptionReport,
  MaintenanceAlert,
  AnalyticsDateRange,
} from "@/types/api";

// ----------------------------------------------------------------------------
// Query Keys
// ----------------------------------------------------------------------------

export const analyticsKeys = {
  all: ["analytics"] as const,
  dashboard: (range?: AnalyticsDateRange) => [...analyticsKeys.all, "dashboard", range] as const,
  vehicleUtilization: (range?: AnalyticsDateRange) =>
    [...analyticsKeys.all, "vehicle-utilization", range] as const,
  driverPerformance: (range?: AnalyticsDateRange) =>
    [...analyticsKeys.all, "driver-performance", range] as const,
  fuelConsumption: (vehicleId?: string, range?: AnalyticsDateRange) =>
    [...analyticsKeys.all, "fuel-consumption", vehicleId, range] as const,
  maintenanceAlerts: () => [...analyticsKeys.all, "maintenance-alerts"] as const,
};

// ----------------------------------------------------------------------------
// Queries
// ----------------------------------------------------------------------------

export function useDashboardStats(range?: AnalyticsDateRange) {
  return useQuery({
    queryKey: analyticsKeys.dashboard(range),
    queryFn: async () => {
      const params = new URLSearchParams();
      if (range?.startDate) params.append("startDate", range.startDate);
      if (range?.endDate) params.append("endDate", range.endDate);

      const response = await apiClient.get<DashboardStats>(
        `/analytics/dashboard?${params.toString()}`
      );
      return response.data;
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
    refetchInterval: 5 * 60 * 1000, // Refetch every 5 minutes
  });
}

export function useVehicleUtilization(range?: AnalyticsDateRange) {
  return useQuery({
    queryKey: analyticsKeys.vehicleUtilization(range),
    queryFn: async () => {
      const params = new URLSearchParams();
      if (range?.startDate) params.append("startDate", range.startDate);
      if (range?.endDate) params.append("endDate", range.endDate);

      const response = await apiClient.get<VehicleUtilization[]>(
        `/analytics/vehicle-utilization?${params.toString()}`
      );
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useDriverPerformance(range?: AnalyticsDateRange) {
  return useQuery({
    queryKey: analyticsKeys.driverPerformance(range),
    queryFn: async () => {
      const params = new URLSearchParams();
      if (range?.startDate) params.append("startDate", range.startDate);
      if (range?.endDate) params.append("endDate", range.endDate);

      const response = await apiClient.get<DriverPerformance[]>(
        `/analytics/driver-performance?${params.toString()}`
      );
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useFuelConsumption(vehicleId?: string, range?: AnalyticsDateRange) {
  return useQuery({
    queryKey: analyticsKeys.fuelConsumption(vehicleId, range),
    queryFn: async () => {
      const params = new URLSearchParams();
      if (vehicleId) params.append("vehicleId", vehicleId);
      if (range?.startDate) params.append("startDate", range.startDate);
      if (range?.endDate) params.append("endDate", range.endDate);

      const response = await apiClient.get<FuelConsumptionReport>(
        `/analytics/fuel-consumption?${params.toString()}`
      );
      return response.data;
    },
    enabled: !!vehicleId || !vehicleId, // Always enabled
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useMaintenanceAlerts() {
  return useQuery({
    queryKey: analyticsKeys.maintenanceAlerts(),
    queryFn: async () => {
      const response = await apiClient.get<MaintenanceAlert[]>("/analytics/maintenance-alerts");
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 10 * 60 * 1000, // Refetch every 10 minutes
  });
}

// ----------------------------------------------------------------------------
// Helper Hooks for Common Use Cases
// ----------------------------------------------------------------------------

export function useTodayStats() {
  const today = new Date();
  const startOfDay = new Date(today.setHours(0, 0, 0, 0));
  const endOfDay = new Date(today.setHours(23, 59, 59, 999));

  return useDashboardStats({
    startDate: startOfDay.toISOString(),
    endDate: endOfDay.toISOString(),
  });
}

export function useThisWeekStats() {
  const today = new Date();
  const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay()));
  startOfWeek.setHours(0, 0, 0, 0);

  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(endOfWeek.getDate() + 6);
  endOfWeek.setHours(23, 59, 59, 999);

  return useDashboardStats({
    startDate: startOfWeek.toISOString(),
    endDate: endOfWeek.toISOString(),
  });
}

export function useThisMonthStats() {
  const today = new Date();
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  endOfMonth.setHours(23, 59, 59, 999);

  return useDashboardStats({
    startDate: startOfMonth.toISOString(),
    endDate: endOfMonth.toISOString(),
  });
}

export function useCriticalMaintenanceAlerts() {
  const { data: alerts, ...rest } = useMaintenanceAlerts();

  const criticalAlerts = alerts?.filter(
    (alert) => alert.severity === "critical" || alert.severity === "high"
  );

  return {
    data: criticalAlerts,
    ...rest,
  };
}
