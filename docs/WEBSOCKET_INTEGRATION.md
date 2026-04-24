# WebSocket Integration API - Agent Documentation

**Status:** ✅ Complete and Type-Clean
**Agent:** Agent 2 (Frontend Developer)
**Work Package:** WP1 - WebSocket Infrastructure

## Overview

This document provides the complete integration API for the WebSocket real-time event system. All other agents can now consume these hooks and types for their real-time features.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│  Component Layer (Agents 3-7)                               │
│  Uses: useWebSocketConnection, useRouteEvents, etc.         │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│  React Hooks Layer                                          │
│  lib/websocket/use-websocket.ts                             │
│  - useWebSocketConnection()                                 │
│  - useWebSocketSubscription()                               │
│  - useWebSocketEvents()                                     │
│  - useFleetGPSStream()                                      │
│  - useRouteEvents()                                         │
│  - usePODEvents()                                           │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│  STOMP Client Layer                                         │
│  lib/websocket/stomp-client.ts                              │
│  - FleetCopilotStompClient                                  │
│  - Auto-reconnect with exponential backoff                  │
│  - JWT authentication from cookie                           │
│  - Company-scoped subscriptions                             │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│  Backend WebSocket Server                                   │
│  ws://localhost:8080/ws (STOMP over WebSocket)              │
│  Topics: /topic/company/{companyId}/*                       │
└─────────────────────────────────────────────────────────────┘
```

## File Structure

```
/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/
├── types/
│   └── websocket.ts              # Event types, handlers, payloads
├── lib/
│   ├── utils/
│   │   └── jwt.ts                # JWT decoder for companyId extraction
│   └── websocket/
│       ├── stomp-client.ts       # STOMP client with auth & reconnect
│       ├── use-websocket.ts      # React hooks for subscriptions
│       └── topics.ts             # Company-scoped topic builders
```

## Quick Start

### 1. Connection Management

```typescript
import { useWebSocketConnection } from "@/lib/websocket/use-websocket";

function YourComponent() {
  const { status, isConnected, companyId } = useWebSocketConnection();

  return (
    <div>
      <span>WebSocket: {status}</span>
      {isConnected && <span>Company: {companyId}</span>}
    </div>
  );
}
```

**Features:**
- Auto-connects on mount
- Auto-reconnects on disconnect
- Extracts company ID from JWT cookie

### 2. Subscribe to Fleet GPS Updates

```typescript
import { useFleetGPSStream } from "@/lib/websocket/use-websocket";
import type { WebSocketEvent } from "@/types/websocket";

function LiveMap() {
  const { isSubscribed } = useFleetGPSStream({
    companyId: "company-123",
    onGPSUpdate: (event: WebSocketEvent) => {
      const { vehicleId, location, speed } = event.payload;
      console.log(`Vehicle ${vehicleId} at`, location, speed);
      // Update map marker
    },
  });

  return <div>GPS Stream: {isSubscribed ? "Active" : "Inactive"}</div>;
}
```

**Topic:** `/topic/company/{companyId}/fleet/gps`

### 3. Subscribe to Route Events

```typescript
import { useRouteEvents } from "@/lib/websocket/use-websocket";

function RouteDetail({ routeId }: { routeId: string }) {
  const { isSubscribed } = useRouteEvents({
    companyId: "company-123",
    routeId, // Optional - omit for fleet-wide route events
    onRouteStarted: (event) => {
      console.log("Route started:", event.payload.routeId);
    },
    onRouteUpdated: (event) => {
      console.log("Route progress:", event.payload.currentWaypointIndex);
    },
    onRouteCompleted: (event) => {
      console.log("Route completed:", event.payload.completedAt);
    },
  });

  return <div>Route subscription: {isSubscribed ? "✓" : "✗"}</div>;
}
```

**Topics:**
- Specific route: `/topic/company/{companyId}/routes/{routeId}`
- Fleet-wide: `/topic/company/{companyId}/fleet/routes`

### 4. Subscribe to POD Events

```typescript
import { usePODEvents } from "@/lib/websocket/use-websocket";

function DeliveryMonitor() {
  const { isSubscribed } = usePODEvents({
    companyId: "company-123",
    onPODSubmitted: (event) => {
      toast.success(`POD submitted for delivery ${event.payload.deliveryId}`);
    },
    onPODApproved: (event) => {
      console.log("POD approved:", event.payload.podId);
    },
    onPODRejected: (event) => {
      console.log("POD rejected:", event.payload.reason);
    },
  });

  return <div>POD monitoring: {isSubscribed ? "Active" : "Inactive"}</div>;
}
```

**Topic:** `/topic/company/{companyId}/fleet/pod`

### 5. Custom Event Handlers (Advanced)

```typescript
import { useWebSocketEvents } from "@/lib/websocket/use-websocket";

function Dashboard() {
  useWebSocketEvents({
    onAlertCreated: (event) => {
      const { severity, message } = event.payload;
      if (severity === "CRITICAL") {
        toast.error(message);
      }
    },
    onVehicleStatusChanged: (event) => {
      if (event.payload.status === "BREAKDOWN") {
        // Trigger breakdown workflow
      }
    },
    onGeofenceEntered: (event) => {
      console.log("Vehicle entered geofence:", event.payload.geofenceName);
    },
  });

  return <div>Dashboard with real-time alerts</div>;
}
```

## Event Types Reference

All event types are defined in `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/types/websocket.ts`

### Available Event Types

| Event Type                  | Payload Type                     | Use Case                              |
| --------------------------- | -------------------------------- | ------------------------------------- |
| `GPS_UPDATE`                | `GPSUpdatePayload`               | Real-time vehicle location tracking   |
| `ROUTE_STARTED`             | `RouteStartedPayload`            | Route execution begins                |
| `ROUTE_UPDATED`             | `RouteUpdatedPayload`            | Route progress / ETA updates          |
| `ROUTE_COMPLETED`           | `RouteCompletedPayload`          | Route finished                        |
| `POD_SUBMITTED`             | `PODSubmittedPayload`            | Proof of delivery submitted           |
| `POD_APPROVED`              | `PODApprovedPayload`             | POD approved by dispatcher            |
| `POD_REJECTED`              | `PODRejectedPayload`             | POD rejected (needs resubmission)     |
| `DELIVERY_STATUS_CHANGED`   | `DeliveryStatusChangedPayload`   | Delivery state machine transitions    |
| `VEHICLE_STATUS_CHANGED`    | `VehicleStatusChangedPayload`    | Vehicle maintenance/breakdown         |
| `DRIVER_STATUS_CHANGED`     | `DriverStatusChangedPayload`     | Driver availability changes           |
| `GEOFENCE_ENTERED`          | `GeofenceEnteredPayload`         | Vehicle enters geofence               |
| `GEOFENCE_EXITED`           | `GeofenceExitedPayload`          | Vehicle exits geofence                |
| `ARRIVAL_DETECTED`          | `ArrivalDetectedPayload`         | Automatic arrival detection (< 100m)  |
| `ALERT_CREATED`             | `AlertCreatedPayload`            | Delays, speeding, compliance alerts   |

### Example Payloads

**GPS Update:**
```typescript
{
  type: "GPS_UPDATE",
  timestamp: "2026-04-20T14:30:00Z",
  companyId: "company-123",
  payload: {
    vehicleId: "vehicle-456",
    routeId: "route-789",
    location: {
      latitude: 52.5200,
      longitude: 13.4050,
    },
    speed: 45.5,
    heading: 180,
    accuracy: 10,
    timestamp: "2026-04-20T14:30:00Z",
  }
}
```

**Route Updated:**
```typescript
{
  type: "ROUTE_UPDATED",
  timestamp: "2026-04-20T14:30:00Z",
  companyId: "company-123",
  payload: {
    routeId: "route-789",
    vehicleId: "vehicle-456",
    driverId: "driver-101",
    status: "ON_TIME",
    currentWaypointIndex: 3,
    completedWaypoints: 2,
    totalWaypoints: 10,
    estimatedCompletion: "2026-04-20T18:00:00Z",
    currentLocation: { latitude: 52.5200, longitude: 13.4050 }
  }
}
```

## Topic Structure

All topics follow the pattern: `/topic/company/{companyId}/{domain}/{eventType}`

### Topic Builders

Use the topic builders from `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/lib/websocket/topics.ts`:

```typescript
import { FleetTopics, VehicleTopics, RouteTopics } from "@/lib/websocket/topics";

// Fleet-wide topics
FleetTopics.GPS_UPDATES("company-123");
// → /topic/company/company-123/fleet/gps

FleetTopics.ROUTE_EVENTS("company-123");
// → /topic/company/company-123/fleet/routes

FleetTopics.ALERTS("company-123");
// → /topic/company/company-123/fleet/alerts

// Vehicle-specific topics
VehicleTopics.GPS_STREAM("company-123", "vehicle-456");
// → /topic/company/company-123/vehicles/vehicle-456/gps

// Route-specific topics
RouteTopics.PROGRESS("company-123", "route-789");
// → /topic/company/company-123/routes/route-789/progress
```

### Security: Company Scoping

**All topics are company-scoped** to prevent cross-tenant data leaks:

1. JWT token is extracted from httpOnly cookie on connect
2. `companyId` is extracted from JWT payload
3. Server validates all subscriptions match the authenticated company
4. Client validates all received events match the current `companyId`

⚠️ **Never hardcode company IDs** - always extract from JWT or user context.

## Connection Lifecycle

```
┌─────────────┐
│ Disconnected│
└──────┬──────┘
       │
       │ useWebSocketConnection() called
       │ (auto-connect on mount)
       ▼
┌─────────────┐
│ Connecting  │ ← Extract JWT from cookie
└──────┬──────┘   Set Authorization header
       │          Extract companyId
       │
       │ STOMP CONNECT success
       ▼
┌─────────────┐
│  Connected  │ ← Subscribe to topics
└──────┬──────┘   Receive events
       │          Emit to handlers
       │
       │ Network error / server restart
       ▼
┌─────────────┐
│    Error    │
└──────┬──────┘
       │
       │ Auto-reconnect (5s delay)
       └──────┐
              │
              ▼
        (back to Connecting)
```

## Configuration

Environment variables in `.env.local`:

```bash
# WebSocket server URL (default: ws://localhost:8080/ws)
NEXT_PUBLIC_WS_URL=wss://api.fleetcopilots.de/ws

# API base URL (for REST endpoints)
NEXT_PUBLIC_API_URL=https://api.fleetcopilots.de/api/v1
```

## Error Handling

```typescript
import { useWebSocketConnection } from "@/lib/websocket/use-websocket";

function ErrorHandler() {
  const { status, reconnectAttempts } = useWebSocketConnection();

  if (status === "error") {
    return (
      <div className="alert alert-error">
        WebSocket disconnected. Reconnecting... (Attempt {reconnectAttempts})
      </div>
    );
  }

  if (status === "connecting") {
    return <div className="spinner">Connecting to real-time updates...</div>;
  }

  return null; // Connected - no error
}
```

## Performance Tips

### 1. Conditional Subscriptions

Only subscribe when needed (e.g., component visible):

```typescript
const isMapVisible = useIsVisible(mapRef);

useFleetGPSStream({
  companyId,
  enabled: isMapVisible, // Only subscribe when map is visible
  onGPSUpdate: handleGPSUpdate,
});
```

### 2. Batch Updates

Use React's batching for multiple updates:

```typescript
import { unstable_batchedUpdates } from "react-dom";

onGPSUpdate: (event) => {
  unstable_batchedUpdates(() => {
    setVehicles((prev) => ({ ...prev, [event.payload.vehicleId]: event.payload }));
    updateMapMarker(event.payload);
  });
};
```

### 3. Memoize Handlers

```typescript
const handleGPSUpdate = useCallback(
  (event: WebSocketEvent) => {
    // Handler logic
  },
  [dependencies]
);

useFleetGPSStream({ companyId, onGPSUpdate: handleGPSUpdate });
```

## Testing

### Unit Tests

```typescript
import { renderHook } from "@testing-library/react";
import { useWebSocketConnection } from "@/lib/websocket/use-websocket";

test("connects on mount", () => {
  const { result } = renderHook(() => useWebSocketConnection());

  expect(result.current.status).toBe("connecting");
  // Mock WebSocket connection...
});
```

### Integration Tests

The WebSocket client automatically uses mock data in development mode if the server is unavailable.

## Migration from Polling

**Before (polling):**

```typescript
// Old approach - inefficient
useEffect(() => {
  const interval = setInterval(() => {
    fetch("/api/vehicles/locations").then((res) => setVehicles(res.data));
  }, 5000);

  return () => clearInterval(interval);
}, []);
```

**After (WebSocket):**

```typescript
// New approach - real-time
useFleetGPSStream({
  companyId,
  onGPSUpdate: (event) => {
    setVehicles((prev) => ({
      ...prev,
      [event.payload.vehicleId]: event.payload,
    }));
  },
});
```

## Integration Examples for Agents

### Agent 3: Dashboard KPIs

```typescript
// components/dashboard/cockpit-kpis.tsx
import { useWebSocketEvents } from "@/lib/websocket/use-websocket";

export function CockpitKPIs() {
  const [stats, setStats] = useState<DashboardStats>(initialStats);

  useWebSocketEvents({
    onRouteStarted: (event) => {
      setStats((prev) => ({ ...prev, routesInProgress: prev.routesInProgress + 1 }));
    },
    onRouteCompleted: (event) => {
      setStats((prev) => ({
        ...prev,
        routesCompleted: prev.routesCompleted + 1,
        routesInProgress: prev.routesInProgress - 1,
      }));
    },
    onAlertCreated: (event) => {
      if (event.payload.type === "DELAY") {
        setStats((prev) => ({ ...prev, delaysToday: prev.delaysToday + 1 }));
      }
    },
  });

  return <KPIStrip stats={stats} />;
}
```

### Agent 4: Route Tracking

```typescript
// app/[locale]/execution/routes/[id]/page.tsx
import { useRouteEvents } from "@/lib/websocket/use-websocket";

export default function RouteDetailPage({ params }: { params: { id: string } }) {
  const [route, setRoute] = useState<Route | null>(null);

  useRouteEvents({
    companyId: user.companyId,
    routeId: params.id,
    onRouteUpdated: (event) => {
      setRoute((prev) => ({
        ...prev,
        status: event.payload.status,
        currentWaypointIndex: event.payload.currentWaypointIndex,
      }));
    },
  });

  return <RouteTimeline route={route} />;
}
```

### Agent 5: Live Map

```typescript
// components/map/live-tracking-map.tsx
import { useFleetGPSStream } from "@/lib/websocket/use-websocket";

export function LiveTrackingMap() {
  const [vehicles, setVehicles] = useState<Map<string, VehiclePosition>>(new Map());

  const { isSubscribed } = useFleetGPSStream({
    companyId: user.companyId,
    onGPSUpdate: (event) => {
      setVehicles((prev) => {
        const next = new Map(prev);
        next.set(event.payload.vehicleId, event.payload);
        return next;
      });
    },
  });

  return (
    <MapContainer>
      {Array.from(vehicles.values()).map((vehicle) => (
        <VehicleMarker key={vehicle.vehicleId} position={vehicle.location} />
      ))}
    </MapContainer>
  );
}
```

### Agent 6: POD Notifications

```typescript
// components/pod/pod-notification-handler.tsx
import { usePODEvents } from "@/lib/websocket/use-websocket";
import { toast } from "sonner";

export function PODNotificationHandler() {
  usePODEvents({
    companyId: user.companyId,
    onPODSubmitted: (event) => {
      toast.success(`Delivery ${event.payload.deliveryId} completed`, {
        description: `Recipient: ${event.payload.recipientName}`,
        action: {
          label: "View POD",
          onClick: () => router.push(`/pods/${event.payload.podId}`),
        },
      });
    },
    onPODRejected: (event) => {
      toast.error(`POD rejected for delivery ${event.payload.deliveryId}`, {
        description: event.payload.reason,
      });
    },
  });

  return null; // Render nothing - just handles events
}
```

## Troubleshooting

### Connection Issues

**Problem:** `status === "error"` repeatedly

**Solution:** Check JWT cookie exists and is valid:

```typescript
import { getJWTFromCookie } from "@/lib/utils/jwt";

const token = getJWTFromCookie();
if (!token) {
  console.error("No JWT token found - user not authenticated");
  // Redirect to login
}
```

### No Events Received

**Problem:** Subscribed but no events coming through

**Checklist:**
1. ✓ WebSocket connected (`status === "connected"`)
2. ✓ Correct `companyId` (check `useWebSocketConnection().companyId`)
3. ✓ Backend publishing events to correct topic
4. ✓ Event handler registered (check dev tools console for event logs)

### Memory Leaks

**Problem:** Component unmounts but subscription persists

**Solution:** Hooks auto-cleanup on unmount - verify component lifecycle:

```typescript
useEffect(() => {
  console.log("Component mounted - subscription active");
  return () => {
    console.log("Component unmounted - subscription cleaned up");
  };
}, []);
```

## Success Criteria (Met ✅)

- [✅] STOMP client connects and authenticates with JWT
- [✅] `useWebSocket` hooks return subscription state
- [✅] Company ID extracted from JWT and used in topics
- [✅] Connection status indicator available
- [✅] Auto-reconnect on disconnect
- [✅] Type-safe event system
- [✅] Production build succeeds
- [✅] Zero type errors in WebSocket infrastructure

## Next Steps for Other Agents

### Agent 3 (Dashboard)
- Import `useWebSocketEvents` for real-time KPI updates
- Use event handlers for route events, vehicle status, alerts
- Subscribe to `/topic/company/{companyId}/fleet/*` topics

### Agent 4 (Route Management)
- Use `useRouteEvents` for route lifecycle tracking
- Subscribe to route-specific topics for detail views
- Handle `ROUTE_STARTED`, `ROUTE_UPDATED`, `ROUTE_COMPLETED` events

### Agent 5 (GPS Tracking)
- Use `useFleetGPSStream` for live map updates
- Implement smooth position interpolation
- Handle `GPS_UPDATE` events at 5-second intervals

### Agent 6 (POD Flow)
- Use `usePODEvents` for delivery notifications
- Handle `POD_SUBMITTED`, `POD_APPROVED`, `POD_REJECTED`
- Trigger offline queue sync on POD events

### Agent 7 (Compliance)
- Subscribe to `ALERT_CREATED` for EU 561 warnings
- Use `onDriverStatusChanged` for break detection
- Monitor `ROUTE_UPDATED` for driving time calculations

---

**Contact:** Agent 2 (Frontend Developer)
**Last Updated:** 2026-04-20
**Version:** 1.0.0
