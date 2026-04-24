// ============================================================================
// POD Submission API Hook
// ============================================================================

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "../client";
import type { PodSubmitRequest, PodSubmitResponse } from "@/types/pod";
import { parseApiError } from "../errors";
import {
  enqueuePod,
  getPendingPods,
  removePod,
  updatePodAttempt,
  isOnline,
  shouldRetry,
  getQueueStats,
} from "@/lib/offline/pod-queue";
import { useEffect, useRef } from "react";

// ----------------------------------------------------------------------------
// Query Keys
// ----------------------------------------------------------------------------

export const podKeys = {
  all: ["pods"] as const,
  queue: () => [...podKeys.all, "queue"] as const,
  stats: () => [...podKeys.all, "stats"] as const,
  byDelivery: (deliveryId: string) => [...podKeys.all, "delivery", deliveryId] as const,
};

// ----------------------------------------------------------------------------
// POD Submission Hook
// ----------------------------------------------------------------------------

export function useSubmitPod() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: PodSubmitRequest) => {
      // Check if online
      if (!isOnline()) {
        // Queue for later submission
        const queueId = await enqueuePod(data);
        throw new Error(`offline:${queueId}`);
      }

      // Submit immediately if online
      try {
        const response = await apiClient.post<PodSubmitResponse>(
          `/driver/deliveries/${data.deliveryId}/pod`,
          data
        );
        return response.data;
      } catch (error) {
        // Network error - queue for retry
        const queueId = await enqueuePod(data);
        throw new Error(`offline:${queueId}`);
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: podKeys.all });
      // Also invalidate route queries since POD changes delivery status
      void queryClient.invalidateQueries({ queryKey: ["routes"] });
    },
    onError: (error) => {
      const errorMessage = error instanceof Error ? error.message : String(error);

      // Don't log offline errors as failures
      if (!errorMessage.startsWith("offline:")) {
        const parsedError = parseApiError(error);
        console.error("POD submission failed:", parsedError.message);
      }
    },
  });
}

// ----------------------------------------------------------------------------
// Queue Management Hooks
// ----------------------------------------------------------------------------

export function usePendingPods() {
  return useQuery({
    queryKey: podKeys.queue(),
    queryFn: getPendingPods,
    refetchInterval: 30 * 1000, // Check every 30 seconds
    staleTime: 10 * 1000,
  });
}

export function useQueueStats() {
  return useQuery({
    queryKey: podKeys.stats(),
    queryFn: getQueueStats,
    refetchInterval: 30 * 1000,
    staleTime: 10 * 1000,
  });
}

// ----------------------------------------------------------------------------
// Auto-Sync Hook (processes queue when online)
// ----------------------------------------------------------------------------

export function usePodAutoSync() {
  const { data: pendingPods, refetch } = usePendingPods();
  const isProcessing = useRef(false);

  useEffect(() => {
    if (!isOnline() || !pendingPods?.length || isProcessing.current) {
      return;
    }

    const processQueue = async () => {
      isProcessing.current = true;

      try {
        for (const queuedPod of pendingPods) {
          const canRetry = await shouldRetry(queuedPod.id);
          if (!canRetry) continue;

          try {
            // Attempt submission
            const response = await apiClient.post<PodSubmitResponse>(
              `/driver/deliveries/${queuedPod.data.deliveryId}/pod`,
              queuedPod.data
            );

            if (response.data) {
              // Success - remove from queue
              await removePod(queuedPod.id);
              console.log(`POD ${queuedPod.id} submitted successfully`);
            }
          } catch (error) {
            // Failure - update attempt count
            const parsedError = parseApiError(error);
            await updatePodAttempt(queuedPod.id, parsedError.message);
            console.warn(
              `POD ${queuedPod.id} submission failed (attempt ${queuedPod.attempts + 1}):`,
              parsedError.message
            );
          }
        }

        // Refetch queue to update UI
        await refetch();
      } finally {
        isProcessing.current = false;
      }
    };

    void processQueue();
  }, [pendingPods, refetch]);

  // Listen for online events to trigger sync
  useEffect(() => {
    const handleOnline = () => {
      void refetch();
    };

    window.addEventListener("online", handleOnline);
    return () => window.removeEventListener("online", handleOnline);
  }, [refetch]);
}

// ----------------------------------------------------------------------------
// Get POD by Delivery ID
// ----------------------------------------------------------------------------

export function usePodByDelivery(deliveryId: string, enabled = true) {
  return useQuery({
    queryKey: podKeys.byDelivery(deliveryId),
    queryFn: async () => {
      const response = await apiClient.get<PodSubmitResponse>(
        `/driver/deliveries/${deliveryId}/pod`
      );
      return response.data;
    },
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
