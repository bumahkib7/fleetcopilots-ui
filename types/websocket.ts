// ============================================================================
// WebSocket Types - Real-time Event System
// ============================================================================

import type { GeoLocation } from "./api";

// ----------------------------------------------------------------------------
// Connection Status
// ----------------------------------------------------------------------------

export type WebSocketStatus = "connected" | "disconnected" | "connecting" | "error";

export interface WebSocketConnectionState {
  status: WebSocketStatus;
  error?: string;
  reconnectAttempts: number;
  lastConnectedAt?: Date;
}

// ----------------------------------------------------------------------------
// Event Types
// ----------------------------------------------------------------------------

export type WebSocketEventType =
  | "GPS_UPDATE"
  | "ROUTE_STARTED"
  | "ROUTE_UPDATED"
  | "ROUTE_COMPLETED"
  | "POD_SUBMITTED"
  | "POD_APPROVED"
  | "POD_REJECTED"
  | "DELIVERY_STATUS_CHANGED"
  | "VEHICLE_STATUS_CHANGED"
  | "DRIVER_STATUS_CHANGED"
  | "GEOFENCE_ENTERED"
  | "GEOFENCE_EXITED"
  | "ARRIVAL_DETECTED"
  | "ALERT_CREATED";

// ----------------------------------------------------------------------------
// Base Event Interface
// ----------------------------------------------------------------------------

export interface WebSocketEvent<T = unknown> {
  type: WebSocketEventType;
  timestamp: string;
  companyId: string;
  payload: T;
}

// ----------------------------------------------------------------------------
// GPS Events
// ----------------------------------------------------------------------------

export interface GPSUpdatePayload {
  vehicleId: string;
  routeId?: string;
  location: GeoLocation;
  speed: number;
  heading: number;
  accuracy: number;
  timestamp: string;
}

export type GPSUpdateEvent = WebSocketEvent<GPSUpdatePayload>;

// ----------------------------------------------------------------------------
// Route Events
// ----------------------------------------------------------------------------

export interface RouteStartedPayload {
  routeId: string;
  vehicleId: string;
  driverId: string;
  startedAt: string;
  startLocation: GeoLocation;
}

export type RouteStartedEvent = WebSocketEvent<RouteStartedPayload>;

export interface RouteUpdatedPayload {
  routeId: string;
  vehicleId: string;
  driverId: string;
  status: "IN_PROGRESS" | "DELAYED" | "ON_TIME";
  currentWaypointIndex: number;
  completedWaypoints: number;
  totalWaypoints: number;
  estimatedCompletion: string;
  currentLocation: GeoLocation;
}

export type RouteUpdatedEvent = WebSocketEvent<RouteUpdatedPayload>;

export interface RouteCompletedPayload {
  routeId: string;
  vehicleId: string;
  driverId: string;
  completedAt: string;
  endLocation: GeoLocation;
  totalDistance: number;
  totalDuration: number;
  deliveriesCompleted: number;
  deliveriesFailed: number;
}

export type RouteCompletedEvent = WebSocketEvent<RouteCompletedPayload>;

// ----------------------------------------------------------------------------
// Delivery Events
// ----------------------------------------------------------------------------

export interface DeliveryStatusChangedPayload {
  deliveryId: string;
  routeId: string;
  waypointId: string;
  status: "PENDING" | "IN_TRANSIT" | "ARRIVED" | "DELIVERED" | "FAILED";
  timestamp: string;
  location?: GeoLocation;
  reason?: string;
}

export type DeliveryStatusChangedEvent = WebSocketEvent<DeliveryStatusChangedPayload>;

export interface ArrivalDetectedPayload {
  deliveryId: string;
  routeId: string;
  waypointId: string;
  vehicleId: string;
  location: GeoLocation;
  detectedAt: string;
  distanceToDestination: number;
}

export type ArrivalDetectedEvent = WebSocketEvent<ArrivalDetectedPayload>;

// ----------------------------------------------------------------------------
// POD Events
// ----------------------------------------------------------------------------

export interface PODSubmittedPayload {
  podId: string;
  deliveryId: string;
  routeId: string;
  vehicleId: string;
  driverId: string;
  submittedAt: string;
  recipientName: string;
  recipientRelation: string;
  hasPhoto: boolean;
  hasSignature: boolean;
  location: GeoLocation;
}

export type PODSubmittedEvent = WebSocketEvent<PODSubmittedPayload>;

export interface PODApprovedPayload {
  podId: string;
  deliveryId: string;
  approvedAt: string;
  approvedBy: string;
}

export type PODApprovedEvent = WebSocketEvent<PODApprovedPayload>;

export interface PODRejectedPayload {
  podId: string;
  deliveryId: string;
  rejectedAt: string;
  rejectedBy: string;
  reason: string;
}

export type PODRejectedEvent = WebSocketEvent<PODRejectedPayload>;

// ----------------------------------------------------------------------------
// Vehicle Events
// ----------------------------------------------------------------------------

export interface VehicleStatusChangedPayload {
  vehicleId: string;
  status: "ACTIVE" | "INACTIVE" | "MAINTENANCE" | "BREAKDOWN";
  previousStatus: string;
  changedAt: string;
  location?: GeoLocation;
  reason?: string;
}

export type VehicleStatusChangedEvent = WebSocketEvent<VehicleStatusChangedPayload>;

// ----------------------------------------------------------------------------
// Driver Events
// ----------------------------------------------------------------------------

export interface DriverStatusChangedPayload {
  driverId: string;
  status: "AVAILABLE" | "ON_DUTY" | "OFF_DUTY" | "BREAK";
  previousStatus: string;
  changedAt: string;
  location?: GeoLocation;
}

export type DriverStatusChangedEvent = WebSocketEvent<DriverStatusChangedPayload>;

// ----------------------------------------------------------------------------
// Geofence Events
// ----------------------------------------------------------------------------

export interface GeofenceEnteredPayload {
  vehicleId: string;
  geofenceId: string;
  geofenceName: string;
  enteredAt: string;
  location: GeoLocation;
}

export type GeofenceEnteredEvent = WebSocketEvent<GeofenceEnteredPayload>;

export interface GeofenceExitedPayload {
  vehicleId: string;
  geofenceId: string;
  geofenceName: string;
  exitedAt: string;
  location: GeoLocation;
  dwellTime: number;
}

export type GeofenceExitedEvent = WebSocketEvent<GeofenceExitedPayload>;

// ----------------------------------------------------------------------------
// Alert Events
// ----------------------------------------------------------------------------

export interface AlertCreatedPayload {
  alertId: string;
  type: "DELAY" | "BREAKDOWN" | "GEOFENCE_VIOLATION" | "SPEEDING" | "IDLE" | "COMPLIANCE";
  severity: "INFO" | "WARNING" | "CRITICAL";
  message: string;
  vehicleId?: string;
  driverId?: string;
  routeId?: string;
  createdAt: string;
  location?: GeoLocation;
  metadata?: Record<string, unknown>;
}

export type AlertCreatedEvent = WebSocketEvent<AlertCreatedPayload>;

// ----------------------------------------------------------------------------
// Event Handler Types
// ----------------------------------------------------------------------------

export type WebSocketEventHandler<T = unknown> = (event: WebSocketEvent<T>) => void;

export interface WebSocketEventHandlers {
  onGPSUpdate?: WebSocketEventHandler<unknown>;
  onRouteStarted?: WebSocketEventHandler<unknown>;
  onRouteUpdated?: WebSocketEventHandler<unknown>;
  onRouteCompleted?: WebSocketEventHandler<unknown>;
  onPODSubmitted?: WebSocketEventHandler<unknown>;
  onPODApproved?: WebSocketEventHandler<unknown>;
  onPODRejected?: WebSocketEventHandler<unknown>;
  onDeliveryStatusChanged?: WebSocketEventHandler<unknown>;
  onVehicleStatusChanged?: WebSocketEventHandler<unknown>;
  onDriverStatusChanged?: WebSocketEventHandler<unknown>;
  onGeofenceEntered?: WebSocketEventHandler<unknown>;
  onGeofenceExited?: WebSocketEventHandler<unknown>;
  onArrivalDetected?: WebSocketEventHandler<unknown>;
  onAlertCreated?: WebSocketEventHandler<unknown>;
}

// ----------------------------------------------------------------------------
// Subscription Types
// ----------------------------------------------------------------------------

export interface WebSocketSubscription {
  topic: string;
  unsubscribe: () => void;
}

export interface WebSocketSubscriptionOptions {
  companyId?: string;
  vehicleId?: string;
  routeId?: string;
  driverId?: string;
}
