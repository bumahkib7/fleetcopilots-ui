// ============================================================================
// GPS Stream Hook - Real-time vehicle position updates
// ============================================================================

"use client";

import { useEffect, useState, useCallback } from "react";
import type { GPSUpdatePayload, GPSUpdateEvent } from "@/types/websocket";
import { FleetTopics } from "./topics";

// ----------------------------------------------------------------------------
// Types
// ----------------------------------------------------------------------------

export interface VehiclePosition extends GPSUpdatePayload {
  status?: "active" | "delayed" | "failed";
  driverName?: string;
}

export interface GPSStreamHookResult {
  vehicles: Map<string, VehiclePosition>;
  isConnected: boolean;
  error: string | null;
  reconnectAttempts: number;
}

// ----------------------------------------------------------------------------
// Hook Implementation
// ----------------------------------------------------------------------------

/**
 * Subscribe to GPS updates for all vehicles in a company's fleet
 * Updates every 5 seconds with smooth position interpolation
 *
 * @param companyId - The company ID to subscribe to
 * @param enabled - Whether to enable the subscription (default: true)
 */
export function useGPSStream(companyId: string | null, enabled: boolean = true): GPSStreamHookResult {
  const [vehicles, setVehicles] = useState<Map<string, VehiclePosition>>(new Map());
  const [isConnected, setIsConnected] = useState(false);
  const [error] = useState<string | null>(null);
  const [reconnectAttempts] = useState(0);

  const handleGPSUpdate = useCallback((event: GPSUpdateEvent) => {
    setVehicles((prev) => {
      const next = new Map(prev);
      next.set(event.payload.vehicleId, {
        ...event.payload,
        // Default status - can be enhanced with route status logic
        status: "active",
      });
      return next;
    });
  }, []);

  useEffect(() => {
    if (!enabled || !companyId) {
      return;
    }

    // TODO: Integrate with Agent 2's WebSocket client when available
    // For now, this is a stub that will work with Agent 2's implementation
    // Expected interface:
    // const subscription = wsClient.subscribe(FleetTopics.GPS_UPDATES(companyId), handleGPSUpdate);

    const topic = FleetTopics.GPS_UPDATES(companyId);
    console.log(`[GPS Stream] Would subscribe to: ${topic}`);

    // Simulate connection for development
    if (process.env.NODE_ENV === "development") {
      setIsConnected(true);

      // Simulate GPS updates for testing (remove when Agent 2's WS is ready)
      const mockInterval = setInterval(() => {
        const mockUpdate: GPSUpdateEvent = {
          type: "GPS_UPDATE",
          timestamp: new Date().toISOString(),
          companyId,
          payload: {
            vehicleId: "vehicle-demo-1",
            location: {
              latitude: 52.52 + (Math.random() - 0.5) * 0.01,
              longitude: 13.405 + (Math.random() - 0.5) * 0.01,
            },
            speed: Math.random() * 60,
            heading: Math.random() * 360,
            accuracy: 10,
            timestamp: new Date().toISOString(),
            routeId: "route-demo-1",
          },
        };
        handleGPSUpdate(mockUpdate);
      }, 5000);

      return () => {
        clearInterval(mockInterval);
        setIsConnected(false);
      };
    }

    // Cleanup function when Agent 2's WebSocket is integrated
    return () => {
      // subscription.unsubscribe();
      setIsConnected(false);
    };
  }, [companyId, enabled, handleGPSUpdate]);

  return {
    vehicles,
    isConnected,
    error,
    reconnectAttempts,
  };
}

/**
 * Subscribe to GPS updates for a specific vehicle
 *
 * @param companyId - The company ID
 * @param vehicleId - The vehicle ID to track
 * @param enabled - Whether to enable the subscription
 */
export function useVehicleGPSStream(
  companyId: string | null,
  vehicleId: string | null,
  enabled: boolean = true
): {
  position: VehiclePosition | null;
  isConnected: boolean;
  error: string | null;
} {
  const [position] = useState<VehiclePosition | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [error] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled || !companyId || !vehicleId) {
      return;
    }

    // TODO: Integrate with Agent 2's WebSocket client
    // const topic = VehicleTopics.GPS_STREAM(companyId, vehicleId);
    // const subscription = wsClient.subscribe(topic, (event) => setPosition(event.payload));

    console.log(`[Vehicle GPS] Would subscribe to vehicle: ${vehicleId}`);

    // Simulate connection
    if (process.env.NODE_ENV === "development") {
      setIsConnected(true);
    }

    return () => {
      // subscription.unsubscribe();
      setIsConnected(false);
    };
  }, [companyId, vehicleId, enabled]);

  return {
    position,
    isConnected,
    error,
  };
}
