// ============================================================================
// Planning Domain Types - Tours, Routes, Assignments
// ============================================================================

// Re-export common types from main API types
export type {
  Route,
  RouteStatus,
  Waypoint,
  WaypointType,
  CreateRouteRequest,
  OptimizeRouteRequest,
  OptimizedRoute,
  RouteFilters,
  GeoLocation,
} from "@/types/api";

// ----------------------------------------------------------------------------
// Tour/Route Extended Types
// ----------------------------------------------------------------------------

export interface RouteTemplate {
  id: string;
  organizationId: string;
  name: string;
  description?: string;
  waypoints: TemplateWaypoint[];
  estimatedDuration: number;
  distance: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TemplateWaypoint {
  sequence: number;
  locationId: string;
  locationName: string;
  address: string;
  latitude: number;
  longitude: number;
  type: "pickup" | "delivery" | "stop";
  serviceTime: number; // minutes
  notes?: string;
}

export interface CreateRouteTemplateRequest {
  name: string;
  description?: string;
  waypoints: {
    locationId: string;
    type: "pickup" | "delivery" | "stop";
    serviceTime: number;
    notes?: string;
  }[];
}

// ----------------------------------------------------------------------------
// Assignment / Transport Order Types
// ----------------------------------------------------------------------------

export interface Assignment {
  id: string;
  organizationId: string;
  assignmentNumber: string;
  status: AssignmentStatus;
  routeId?: string;
  vehicleId?: string;
  driverId?: string;
  shipments: AssignmentShipment[];
  pickupLocation: LocationInfo;
  deliveryLocation: LocationInfo;
  pickupWindow: TimeWindow;
  deliveryWindow: TimeWindow;
  priority: AssignmentPriority;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type AssignmentStatus =
  | "unassigned"
  | "assigned"
  | "in_progress"
  | "completed"
  | "cancelled"
  | "failed";

export type AssignmentPriority = "low" | "normal" | "high" | "urgent";

export interface AssignmentShipment {
  id: string;
  shipmentNumber: string;
  description: string;
  weight: number;
  volume: number;
  quantity: number;
  packageType: string;
}

export interface LocationInfo {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  contactName?: string;
  contactPhone?: string;
}

export interface TimeWindow {
  start: string; // ISO datetime
  end: string; // ISO datetime
}

export interface CreateAssignmentRequest {
  shipmentIds: string[];
  pickupLocationId: string;
  deliveryLocationId: string;
  pickupWindowStart: string;
  pickupWindowEnd: string;
  deliveryWindowStart: string;
  deliveryWindowEnd: string;
  priority?: AssignmentPriority;
  notes?: string;
}

export interface UpdateAssignmentRequest {
  status?: AssignmentStatus;
  routeId?: string;
  vehicleId?: string;
  driverId?: string;
  priority?: AssignmentPriority;
  notes?: string;
}

export interface AssignmentFilters {
  page?: number;
  pageSize?: number;
  status?: AssignmentStatus;
  priority?: AssignmentPriority;
  routeId?: string;
  vehicleId?: string;
  driverId?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
}

// ----------------------------------------------------------------------------
// Route Optimization Types
// ----------------------------------------------------------------------------

export interface OptimizationRequest {
  assignmentIds: string[];
  vehicleIds?: string[];
  startLocation?: { latitude: number; longitude: number; altitude?: number };
  endLocation?: { latitude: number; longitude: number; altitude?: number };
  startTime?: string;
  constraints?: OptimizationConstraints;
}

export interface OptimizationConstraints {
  maxRoutes?: number;
  maxDistance?: number;
  maxDuration?: number;
  maxStopsPerRoute?: number;
  timeWindowEnforcement?: "hard" | "soft";
}

export interface OptimizationResult {
  routes: OptimizedRouteAssignment[];
  unassignedAssignments: string[];
  totalDistance: number;
  totalDuration: number;
  totalCost: number;
  metrics: {
    utilizationRate: number;
    onTimeDeliveryRate: number;
    averageStopsPerRoute: number;
  };
}

export interface OptimizedRouteAssignment {
  vehicleId: string;
  driverId?: string;
  assignments: Assignment[];
  waypoints: import("@/types/api").Waypoint[];
  distance: number;
  duration: number;
  estimatedCost: number;
}

// ----------------------------------------------------------------------------
// Route Management Types
// ----------------------------------------------------------------------------

export interface BulkRouteAction {
  routeIds: string[];
  action: "start" | "complete" | "cancel" | "reassign";
  targetVehicleId?: string;
  targetDriverId?: string;
}

export interface RouteAnalytics {
  routeId: string;
  completionRate: number;
  onTimeRate: number;
  averageSpeed: number;
  fuelConsumption: number;
  totalCost: number;
  deviations: RouteDeviation[];
}

export interface RouteDeviation {
  type: "delay" | "detour" | "missed_stop" | "early_arrival";
  waypointId: string;
  expectedTime: string;
  actualTime: string;
  reason?: string;
}

// ----------------------------------------------------------------------------
// Planning Dashboard KPIs
// ----------------------------------------------------------------------------

export interface PlanningKPIs {
  totalRoutes: number;
  routesPlanned: number;
  routesInProgress: number;
  routesCompleted: number;
  unassignedOrders: number;
  utilizationRate: number;
  onTimeDeliveryRate: number;
  averageRouteDuration: number;
  period: {
    startDate: string;
    endDate: string;
  };
}
