// ============================================================================
// WebSocket React Hook - Real-time Event Subscriptions
// ============================================================================

"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { getStompClient } from "./stomp-client";
import type {
  WebSocketStatus,
  WebSocketEvent,
  WebSocketEventType,
  WebSocketEventHandler,
  WebSocketEventHandlers,
} from "@/types/websocket";

// ----------------------------------------------------------------------------
// Hook: WebSocket Connection
// ----------------------------------------------------------------------------

export interface UseWebSocketConnectionReturn {
  status: WebSocketStatus;
  isConnected: boolean;
  companyId: string | null;
  reconnectAttempts: number;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
}

/**
 * Manage WebSocket connection lifecycle
 */
export function useWebSocketConnection(): UseWebSocketConnectionReturn {
  const [status, setStatus] = useState<WebSocketStatus>("disconnected");
  const [reconnectAttempts, setReconnectAttempts] = useState(0);
  const clientRef = useRef(getStompClient());

  useEffect(() => {
    const client = clientRef.current;

    // Register status listener
    const handleStatusChange = (newStatus: WebSocketStatus) => {
      setStatus(newStatus);

      if (newStatus === "disconnected" || newStatus === "error") {
        setReconnectAttempts((prev) => prev + 1);
      } else if (newStatus === "connected") {
        setReconnectAttempts(0);
      }
    };

    client.onStatusChange(handleStatusChange);

    // Auto-connect on mount
    if (!client.isConnected()) {
      void client.connect();
    }

    return () => {
      client.offStatusChange(handleStatusChange);
    };
  }, []);

  const connect = useCallback(async () => {
    await clientRef.current.connect();
  }, []);

  const disconnect = useCallback(async () => {
    await clientRef.current.disconnect();
  }, []);

  return {
    status,
    isConnected: status === "connected",
    companyId: clientRef.current.getCompanyId(),
    reconnectAttempts,
    connect,
    disconnect,
  };
}

// ----------------------------------------------------------------------------
// Hook: Topic Subscription
// ----------------------------------------------------------------------------

export interface UseWebSocketSubscriptionOptions {
  enabled?: boolean;
  onMessage?: (message: unknown) => void;
}

export interface UseWebSocketSubscriptionReturn {
  isSubscribed: boolean;
  error: Error | null;
}

/**
 * Subscribe to a WebSocket topic
 */
export function useWebSocketSubscription(
  topic: string | null,
  options: UseWebSocketSubscriptionOptions = {}
): UseWebSocketSubscriptionReturn {
  const { enabled = true, onMessage } = options;
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const clientRef = useRef(getStompClient());
  const onMessageRef = useRef(onMessage);

  // Keep callback ref updated
  useEffect(() => {
    onMessageRef.current = onMessage;
  }, [onMessage]);

  useEffect(() => {
    if (!enabled || !topic) {
      setIsSubscribed(false);
      return;
    }

    const client = clientRef.current;

    // Wait for connection
    if (!client.isConnected()) {
      setIsSubscribed(false);
      return;
    }

    try {
      client.subscribe(topic, (message) => {
        try {
          const data = JSON.parse(message.body);
          onMessageRef.current?.(data);
        } catch (err) {
          console.error("[WebSocket] Failed to parse message:", err);
          setError(err instanceof Error ? err : new Error("Failed to parse message"));
        }
      });

      setIsSubscribed(true);
      setError(null);
    } catch (err) {
      console.error(`[WebSocket] Failed to subscribe to ${topic}:`, err);
      setError(err instanceof Error ? err : new Error("Failed to subscribe"));
      setIsSubscribed(false);
    }

    return () => {
      try {
        client.unsubscribe(topic);
        setIsSubscribed(false);
      } catch (err) {
        console.error(`[WebSocket] Failed to unsubscribe from ${topic}:`, err);
      }
    };
  }, [topic, enabled]);

  return { isSubscribed, error };
}

// ----------------------------------------------------------------------------
// Hook: Event Handlers
// ----------------------------------------------------------------------------

export interface UseWebSocketEventsOptions {
  enabled?: boolean;
}

/**
 * Register handlers for WebSocket events
 */
export function useWebSocketEvents(
  handlers: WebSocketEventHandlers,
  options: UseWebSocketEventsOptions = {}
): void {
  const { enabled = true } = options;
  const clientRef = useRef(getStompClient());
  const handlersRef = useRef(handlers);

  // Keep handlers ref updated
  useEffect(() => {
    handlersRef.current = handlers;
  }, [handlers]);

  useEffect(() => {
    if (!enabled) return;

    const client = clientRef.current;
    const currentHandlers = handlersRef.current;

    // Register all event handlers
    const registeredHandlers: Array<{ type: WebSocketEventType; handler: WebSocketEventHandler }> =
      [];

    if (currentHandlers.onGPSUpdate) {
      const handler: WebSocketEventHandler = (event) => {
        const typedEvent = event as WebSocketEvent<unknown>;
        currentHandlers.onGPSUpdate?.(typedEvent);
      };
      client.on("GPS_UPDATE", handler);
      registeredHandlers.push({ type: "GPS_UPDATE", handler });
    }

    if (currentHandlers.onRouteStarted) {
      const handler: WebSocketEventHandler = (event) => {
        const typedEvent = event as WebSocketEvent<unknown>;
        currentHandlers.onRouteStarted?.(typedEvent);
      };
      client.on("ROUTE_STARTED", handler);
      registeredHandlers.push({ type: "ROUTE_STARTED", handler });
    }

    if (currentHandlers.onRouteUpdated) {
      const handler: WebSocketEventHandler = (event) => {
        const typedEvent = event as WebSocketEvent<unknown>;
        currentHandlers.onRouteUpdated?.(typedEvent);
      };
      client.on("ROUTE_UPDATED", handler);
      registeredHandlers.push({ type: "ROUTE_UPDATED", handler });
    }

    if (currentHandlers.onRouteCompleted) {
      const handler: WebSocketEventHandler = (event) => {
        const typedEvent = event as WebSocketEvent<unknown>;
        currentHandlers.onRouteCompleted?.(typedEvent);
      };
      client.on("ROUTE_COMPLETED", handler);
      registeredHandlers.push({ type: "ROUTE_COMPLETED", handler });
    }

    if (currentHandlers.onPODSubmitted) {
      const handler: WebSocketEventHandler = (event) => {
        const typedEvent = event as WebSocketEvent<unknown>;
        currentHandlers.onPODSubmitted?.(typedEvent);
      };
      client.on("POD_SUBMITTED", handler);
      registeredHandlers.push({ type: "POD_SUBMITTED", handler });
    }

    if (currentHandlers.onPODApproved) {
      const handler: WebSocketEventHandler = (event) => {
        const typedEvent = event as WebSocketEvent<unknown>;
        currentHandlers.onPODApproved?.(typedEvent);
      };
      client.on("POD_APPROVED", handler);
      registeredHandlers.push({ type: "POD_APPROVED", handler });
    }

    if (currentHandlers.onPODRejected) {
      const handler: WebSocketEventHandler = (event) => {
        const typedEvent = event as WebSocketEvent<unknown>;
        currentHandlers.onPODRejected?.(typedEvent);
      };
      client.on("POD_REJECTED", handler);
      registeredHandlers.push({ type: "POD_REJECTED", handler });
    }

    if (currentHandlers.onDeliveryStatusChanged) {
      const handler: WebSocketEventHandler = (event) => {
        const typedEvent = event as WebSocketEvent<unknown>;
        currentHandlers.onDeliveryStatusChanged?.(typedEvent);
      };
      client.on("DELIVERY_STATUS_CHANGED", handler);
      registeredHandlers.push({ type: "DELIVERY_STATUS_CHANGED", handler });
    }

    if (currentHandlers.onVehicleStatusChanged) {
      const handler: WebSocketEventHandler = (event) => {
        const typedEvent = event as WebSocketEvent<unknown>;
        currentHandlers.onVehicleStatusChanged?.(typedEvent);
      };
      client.on("VEHICLE_STATUS_CHANGED", handler);
      registeredHandlers.push({ type: "VEHICLE_STATUS_CHANGED", handler });
    }

    if (currentHandlers.onDriverStatusChanged) {
      const handler: WebSocketEventHandler = (event) => {
        const typedEvent = event as WebSocketEvent<unknown>;
        currentHandlers.onDriverStatusChanged?.(typedEvent);
      };
      client.on("DRIVER_STATUS_CHANGED", handler);
      registeredHandlers.push({ type: "DRIVER_STATUS_CHANGED", handler });
    }

    if (currentHandlers.onGeofenceEntered) {
      const handler: WebSocketEventHandler = (event) => {
        const typedEvent = event as WebSocketEvent<unknown>;
        currentHandlers.onGeofenceEntered?.(typedEvent);
      };
      client.on("GEOFENCE_ENTERED", handler);
      registeredHandlers.push({ type: "GEOFENCE_ENTERED", handler });
    }

    if (currentHandlers.onGeofenceExited) {
      const handler: WebSocketEventHandler = (event) => {
        const typedEvent = event as WebSocketEvent<unknown>;
        currentHandlers.onGeofenceExited?.(typedEvent);
      };
      client.on("GEOFENCE_EXITED", handler);
      registeredHandlers.push({ type: "GEOFENCE_EXITED", handler });
    }

    if (currentHandlers.onArrivalDetected) {
      const handler: WebSocketEventHandler = (event) => {
        const typedEvent = event as WebSocketEvent<unknown>;
        currentHandlers.onArrivalDetected?.(typedEvent);
      };
      client.on("ARRIVAL_DETECTED", handler);
      registeredHandlers.push({ type: "ARRIVAL_DETECTED", handler });
    }

    if (currentHandlers.onAlertCreated) {
      const handler: WebSocketEventHandler = (event) => {
        const typedEvent = event as WebSocketEvent<unknown>;
        currentHandlers.onAlertCreated?.(typedEvent);
      };
      client.on("ALERT_CREATED", handler);
      registeredHandlers.push({ type: "ALERT_CREATED", handler });
    }

    // Cleanup: unregister all handlers
    return () => {
      registeredHandlers.forEach(({ type, handler }) => {
        client.off(type, handler);
      });
    };
  }, [enabled]);
}

// ----------------------------------------------------------------------------
// Hook: Fleet GPS Stream
// ----------------------------------------------------------------------------

export interface UseFleetGPSStreamOptions {
  companyId: string;
  enabled?: boolean;
  onGPSUpdate?: (event: WebSocketEvent) => void;
}

/**
 * Subscribe to fleet-wide GPS updates
 */
export function useFleetGPSStream(options: UseFleetGPSStreamOptions): UseWebSocketSubscriptionReturn {
  const { companyId, enabled = true, onGPSUpdate } = options;
  const topic = companyId ? `/topic/company/${companyId}/fleet/gps` : null;

  useWebSocketEvents(
    {
      ...(onGPSUpdate && { onGPSUpdate }),
    },
    { enabled: enabled && !!onGPSUpdate }
  );

  return useWebSocketSubscription(topic, {
    enabled,
  });
}

// ----------------------------------------------------------------------------
// Hook: Route Events
// ----------------------------------------------------------------------------

export interface UseRouteEventsOptions {
  companyId: string;
  routeId?: string;
  enabled?: boolean;
  onRouteStarted?: (event: WebSocketEvent) => void;
  onRouteUpdated?: (event: WebSocketEvent) => void;
  onRouteCompleted?: (event: WebSocketEvent) => void;
}

/**
 * Subscribe to route lifecycle events
 */
export function useRouteEvents(options: UseRouteEventsOptions): UseWebSocketSubscriptionReturn {
  const { companyId, routeId, enabled = true, onRouteStarted, onRouteUpdated, onRouteCompleted } =
    options;

  const topic = routeId
    ? `/topic/company/${companyId}/routes/${routeId}`
    : `/topic/company/${companyId}/fleet/routes`;

  useWebSocketEvents(
    {
      ...(onRouteStarted && { onRouteStarted }),
      ...(onRouteUpdated && { onRouteUpdated }),
      ...(onRouteCompleted && { onRouteCompleted }),
    },
    { enabled }
  );

  return useWebSocketSubscription(topic, {
    enabled: enabled && !!companyId,
  });
}

// ----------------------------------------------------------------------------
// Hook: POD Events
// ----------------------------------------------------------------------------

export interface UsePODEventsOptions {
  companyId: string;
  enabled?: boolean;
  onPODSubmitted?: (event: WebSocketEvent) => void;
  onPODApproved?: (event: WebSocketEvent) => void;
  onPODRejected?: (event: WebSocketEvent) => void;
}

/**
 * Subscribe to POD events
 */
export function usePODEvents(options: UsePODEventsOptions): UseWebSocketSubscriptionReturn {
  const { companyId, enabled = true, onPODSubmitted, onPODApproved, onPODRejected } = options;
  const topic = companyId ? `/topic/company/${companyId}/fleet/pod` : null;

  useWebSocketEvents(
    {
      ...(onPODSubmitted && { onPODSubmitted }),
      ...(onPODApproved && { onPODApproved }),
      ...(onPODRejected && { onPODRejected }),
    },
    { enabled }
  );

  return useWebSocketSubscription(topic, {
    enabled: enabled && !!companyId,
  });
}
