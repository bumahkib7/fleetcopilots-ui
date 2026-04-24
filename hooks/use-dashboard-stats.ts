// ============================================================================
// Dashboard Cockpit Stats Hook - Flow #4 Tagesstart Cockpit
// ============================================================================

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import type { CockpitData } from "@/types/api";

// ----------------------------------------------------------------------------
// Query Keys
// ----------------------------------------------------------------------------

export const cockpitKeys = {
  all: ["cockpit"] as const,
  today: () => [...cockpitKeys.all, "today"] as const,
};

// ----------------------------------------------------------------------------
// Cockpit Data Query
// ----------------------------------------------------------------------------

export function useCockpitData(options?: {
  refetchInterval?: number;
  enabled?: boolean;
}) {
  return useQuery({
    queryKey: cockpitKeys.today(),
    queryFn: async () => {
      const response = await apiClient.get<CockpitData>("/cockpit/today");
      return response.data;
    },
    refetchInterval: options?.refetchInterval ?? 30 * 1000, // Auto-refresh every 30s
    staleTime: 10 * 1000, // Consider data stale after 10s
    enabled: options?.enabled ?? true,
    retry: 2,
  });
}

// ----------------------------------------------------------------------------
// WebSocket Integration Hook (prepared for Agent 2's work)
// ----------------------------------------------------------------------------

/**
 * This hook will be enhanced once Agent 2 completes the WebSocket infrastructure.
 * It will subscribe to `/topic/company/{companyId}/events` for real-time updates.
 *
 * TODO: Replace polling with WebSocket subscriptions when available:
 * - useWebSocket("/topic/company/{companyId}/events")
 * - Merge WebSocket events with polled data
 * - Update KPIs, actions, and events in real-time
 */
export function useCockpitRealtime() {
  // Placeholder for WebSocket integration
  // Agent 2 will provide: useWebSocket, useWebSocketEvent, etc.

  const cockpitData = useCockpitData({
    refetchInterval: 30 * 1000, // Poll every 30s until WebSocket is ready
  });

  return {
    ...cockpitData,
    // Future: isConnected, connectionStatus from WebSocket
  };
}
