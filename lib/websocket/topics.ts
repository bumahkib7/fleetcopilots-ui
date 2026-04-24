// ============================================================================
// WebSocket Topics - Company-Scoped Subscriptions
// ============================================================================

/**
 * Topic prefix structure:
 * /topic/company/{companyId}/{domain}/{eventType}
 *
 * This ensures:
 * 1. Multi-tenant isolation at the topic level
 * 2. Server-side enforcement of company scoping
 * 3. Subscription-level access control
 */

// ----------------------------------------------------------------------------
// Topic Builders
// ----------------------------------------------------------------------------

/**
 * Build company-scoped topic path
 */
export function buildTopic(companyId: string, domain: string, eventType?: string): string {
  const baseTopic = `/topic/company/${companyId}/${domain}`;
  return eventType ? `${baseTopic}/${eventType}` : baseTopic;
}

/**
 * Build vehicle-specific topic
 */
export function buildVehicleTopic(companyId: string, vehicleId: string): string {
  return `/topic/company/${companyId}/vehicles/${vehicleId}`;
}

/**
 * Build route-specific topic
 */
export function buildRouteTopic(companyId: string, routeId: string): string {
  return `/topic/company/${companyId}/routes/${routeId}`;
}

/**
 * Build driver-specific topic
 */
export function buildDriverTopic(companyId: string, driverId: string): string {
  return `/topic/company/${companyId}/drivers/${driverId}`;
}

// ----------------------------------------------------------------------------
// Topic Constants
// ----------------------------------------------------------------------------

/**
 * Fleet-wide topics (all events for company)
 */
export const FleetTopics = {
  /**
   * All GPS updates for company fleet
   */
  GPS_UPDATES: (companyId: string) => buildTopic(companyId, "fleet", "gps"),

  /**
   * All route lifecycle events
   */
  ROUTE_EVENTS: (companyId: string) => buildTopic(companyId, "fleet", "routes"),

  /**
   * All delivery status changes
   */
  DELIVERY_EVENTS: (companyId: string) => buildTopic(companyId, "fleet", "deliveries"),

  /**
   * All POD submissions and approvals
   */
  POD_EVENTS: (companyId: string) => buildTopic(companyId, "fleet", "pod"),

  /**
   * Vehicle status changes
   */
  VEHICLE_EVENTS: (companyId: string) => buildTopic(companyId, "fleet", "vehicles"),

  /**
   * Driver status changes
   */
  DRIVER_EVENTS: (companyId: string) => buildTopic(companyId, "fleet", "drivers"),

  /**
   * All alerts and notifications
   */
  ALERTS: (companyId: string) => buildTopic(companyId, "fleet", "alerts"),

  /**
   * Geofence events
   */
  GEOFENCE_EVENTS: (companyId: string) => buildTopic(companyId, "fleet", "geofences"),
};

/**
 * Vehicle-specific topics
 */
export const VehicleTopics = {
  /**
   * GPS updates for specific vehicle
   */
  GPS_STREAM: (companyId: string, vehicleId: string) =>
    `${buildVehicleTopic(companyId, vehicleId)}/gps`,

  /**
   * Status changes for specific vehicle
   */
  STATUS: (companyId: string, vehicleId: string) => `${buildVehicleTopic(companyId, vehicleId)}/status`,

  /**
   * All events for specific vehicle
   */
  ALL: (companyId: string, vehicleId: string) => buildVehicleTopic(companyId, vehicleId),
};

/**
 * Route-specific topics
 */
export const RouteTopics = {
  /**
   * All events for specific route
   */
  ALL: (companyId: string, routeId: string) => buildRouteTopic(companyId, routeId),

  /**
   * GPS tracking for route
   */
  GPS_TRACKING: (companyId: string, routeId: string) => `${buildRouteTopic(companyId, routeId)}/gps`,

  /**
   * Delivery progress for route
   */
  PROGRESS: (companyId: string, routeId: string) => `${buildRouteTopic(companyId, routeId)}/progress`,

  /**
   * POD submissions for route
   */
  POD: (companyId: string, routeId: string) => `${buildRouteTopic(companyId, routeId)}/pod`,
};

/**
 * Driver-specific topics
 */
export const DriverTopics = {
  /**
   * All events for specific driver
   */
  ALL: (companyId: string, driverId: string) => buildDriverTopic(companyId, driverId),

  /**
   * Location updates for driver
   */
  LOCATION: (companyId: string, driverId: string) => `${buildDriverTopic(companyId, driverId)}/location`,

  /**
   * Status changes for driver
   */
  STATUS: (companyId: string, driverId: string) => `${buildDriverTopic(companyId, driverId)}/status`,
};

// ----------------------------------------------------------------------------
// Topic Validation
// ----------------------------------------------------------------------------

/**
 * Validate if topic belongs to company
 */
export function isCompanyTopic(topic: string, companyId: string): boolean {
  return topic.startsWith(`/topic/company/${companyId}/`);
}

/**
 * Extract company ID from topic
 */
export function extractCompanyId(topic: string): string | null {
  const match = topic.match(/^\/topic\/company\/([^/]+)\//);
  return match?.[1] ?? null;
}

/**
 * Validate topic format
 */
export function isValidTopic(topic: string): boolean {
  return /^\/topic\/company\/[^/]+\/[^/]+/.test(topic);
}
