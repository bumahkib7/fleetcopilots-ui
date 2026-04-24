// ============================================================================
// API Types & Interfaces - FleetCopilots Backend Integration
// ============================================================================

// ----------------------------------------------------------------------------
// Common Types
// ----------------------------------------------------------------------------

export interface ApiResponse<T = unknown> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiError {
  message: string;
  code: string;
  field?: string;
  details?: Record<string, unknown>;
}

// ----------------------------------------------------------------------------
// Authentication Types
// ----------------------------------------------------------------------------

export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  organizationName?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

// Backend response structure (no wrapping in data field)
export interface AuthResponse {
  success: boolean;
  message: string;
  expiresIn: number;
  user: User;
  company?: Company; // Company data included in auth response
  mfaRequired?: boolean;
  mfaMethods?: string[];
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

// ----------------------------------------------------------------------------
// User Types
// ----------------------------------------------------------------------------

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  companyId?: string; // Backend uses companyId
  organizationId?: string; // Keep for compatibility
  preferredLocale?: string | null; // User's preferred locale override
  avatar?: string;
  phone?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type UserRole = "ADMIN" | "DISPATCHER" | "DRIVER" | "VIEWER" | "admin" | "manager" | "driver" | "viewer";

export interface UpdateUserRequest {
  name?: string;
  phone?: string;
  avatar?: string;
}

export interface UpdateUserLocaleRequest {
  locale: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

// ----------------------------------------------------------------------------
// Company Types
// ----------------------------------------------------------------------------

export interface Company {
  id: string;
  name: string;
  defaultLocale: string; // Company-wide default locale (e.g., "de")
  supportedLocales: string[]; // Available locales for the company
  logo?: string;
  address?: string;
  phone?: string;
  email?: string;
  subscriptionTier?: SubscriptionTier;
  subscriptionStatus?: SubscriptionStatus;
  createdAt?: string;
  updatedAt?: string;
}

// ----------------------------------------------------------------------------
// Organization Types (Legacy - keep for compatibility)
// ----------------------------------------------------------------------------

export interface Organization {
  id: string;
  name: string;
  logo?: string;
  address?: string;
  phone?: string;
  email?: string;
  subscriptionTier: SubscriptionTier;
  subscriptionStatus: SubscriptionStatus;
  createdAt: string;
  updatedAt: string;
}

export type SubscriptionTier = "free" | "basic" | "pro" | "enterprise";
export type SubscriptionStatus = "active" | "trial" | "expired" | "cancelled";

export interface UpdateOrganizationRequest {
  name?: string;
  logo?: string;
  address?: string;
  phone?: string;
  email?: string;
}

// ----------------------------------------------------------------------------
// Vehicle Types
// ----------------------------------------------------------------------------

export interface Vehicle {
  id: string;
  organizationId: string;
  licensePlate: string;
  make: string;
  model: string;
  year: number;
  vin?: string;
  fuelType: FuelType;
  status: VehicleStatus;
  currentDriverId?: string;
  currentLocation?: GeoLocation;
  odometer?: number;
  maintenanceDue?: string;
  insuranceExpiry?: string;
  createdAt: string;
  updatedAt: string;
}

export type FuelType = "petrol" | "diesel" | "electric" | "hybrid";
export type VehicleStatus = "active" | "inactive" | "maintenance" | "decommissioned";

export interface CreateVehicleRequest {
  licensePlate: string;
  make: string;
  model: string;
  year: number;
  vin?: string;
  fuelType: FuelType;
}

export interface UpdateVehicleRequest {
  licensePlate?: string;
  make?: string;
  model?: string;
  year?: number;
  vin?: string;
  fuelType?: FuelType;
  status?: VehicleStatus;
  odometer?: number;
}

// ----------------------------------------------------------------------------
// Driver Types
// ----------------------------------------------------------------------------

export interface Driver {
  id: string;
  organizationId: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  status: DriverStatus;
  currentVehicleId?: string;
  currentLocation?: GeoLocation;
  rating?: number;
  totalTrips?: number;
  licenses: DriverLicense[];
  documents: DriverDocument[];
  availability?: DriverAvailability[];
  createdAt: string;
  updatedAt: string;
}

export type DriverStatus = "AVAILABLE" | "ON_DUTY" | "OFF_DUTY" | "ON_LEAVE";

export interface DriverLicense {
  id: string;
  type: LicenseType;
  number: string;
  expiryDate: string;
  issuedDate: string;
  issuingAuthority?: string;
  isPrimary: boolean;
}

export type LicenseType = "B" | "C" | "C1" | "CE" | "C1E" | "D" | "D1" | "DE" | "D1E";

export interface DriverDocument {
  id: string;
  type: DocumentType;
  name: string;
  url: string;
  expiryDate?: string;
  uploadedAt: string;
}

export type DocumentType = "ID_CARD" | "PASSPORT" | "MEDICAL_CERTIFICATE" | "QUALIFICATION_CARD" | "OTHER";

export interface DriverAvailability {
  id: string;
  dayOfWeek: number; // 0=Sunday, 1=Monday, etc.
  startTime: string; // HH:mm format
  endTime: string; // HH:mm format
  isAvailable: boolean;
}

export interface CreateDriverRequest {
  employeeId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  status?: DriverStatus;
}

export interface UpdateDriverRequest {
  employeeId?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  status?: DriverStatus;
  currentVehicleId?: string;
}

export interface AddDriverLicenseRequest {
  type: LicenseType;
  number: string;
  expiryDate: string;
  issuedDate: string;
  issuingAuthority?: string;
  isPrimary: boolean;
}

export interface UpdateDriverLicenseRequest {
  number?: string;
  expiryDate?: string;
  issuedDate?: string;
  issuingAuthority?: string;
  isPrimary?: boolean;
}

export interface UploadDriverDocumentRequest {
  type: DocumentType;
  name: string;
  file: File;
  expiryDate?: string;
}

export interface SetDriverAvailabilityRequest {
  availability: {
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    isAvailable: boolean;
  }[];
}

// ----------------------------------------------------------------------------
// Route Types
// ----------------------------------------------------------------------------

export interface Route {
  id: string;
  organizationId: string;
  name: string;
  vehicleId?: string;
  driverId?: string;
  status: RouteStatus;
  waypoints: Waypoint[];
  stops?: Waypoint[]; // Alias for waypoints (used by some components)
  distance: number;
  estimatedDuration: number;
  plannedStartTime?: string; // Planned start time for the route
  actualDuration?: number;
  startedAt?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type RouteStatus = "PLANNED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED" | "planned" | "in_progress" | "completed" | "cancelled";

export interface Waypoint {
  id: string;
  location: GeoLocation;
  address: string;
  sequence: number;
  type: WaypointType;
  estimatedArrival?: string;
  actualArrival?: string;
  notes?: string;
}

export type WaypointType = "pickup" | "delivery" | "stop";

export interface CreateRouteRequest {
  name: string;
  vehicleId?: string;
  driverId?: string;
  waypoints: {
    location: GeoLocation;
    address: string;
    type: WaypointType;
    notes?: string;
  }[];
}

export interface OptimizeRouteRequest {
  waypoints: {
    location: GeoLocation;
    address: string;
    type: WaypointType;
  }[];
  vehicleId?: string;
  startLocation?: GeoLocation;
}

export interface OptimizedRoute {
  waypoints: Waypoint[];
  distance: number;
  estimatedDuration: number;
  fuelEstimate?: number;
}

// ----------------------------------------------------------------------------
// Telematics Types
// ----------------------------------------------------------------------------

export interface VehicleLocation {
  vehicleId: string;
  location: GeoLocation;
  heading: number;
  speed: number;
  timestamp: string;
}

export interface TelematicsData {
  vehicleId: string;
  location: GeoLocation;
  speed: number;
  heading: number;
  odometer: number;
  fuelLevel?: number;
  engineStatus: EngineStatus;
  diagnostics?: DiagnosticCode[];
  timestamp: string;
}

export type EngineStatus = "on" | "off" | "idle";

export interface DiagnosticCode {
  code: string;
  description: string;
  severity: "info" | "warning" | "critical";
}

export interface GeoLocation {
  latitude: number;
  longitude: number;
  altitude?: number;
}

export interface LocationHistory {
  vehicleId: string;
  locations: {
    location: GeoLocation;
    timestamp: string;
  }[];
  startTime: string;
  endTime: string;
}

// ----------------------------------------------------------------------------
// Analytics Types
// ----------------------------------------------------------------------------

export interface DashboardStats {
  totalVehicles: number;
  activeVehicles: number;
  totalDrivers: number;
  activeDrivers: number;
  totalRoutes: number;
  routesInProgress: number;
  routesCompleted: number;
  totalDistance: number;
  averageFuelConsumption?: number;
  period: {
    startDate: string;
    endDate: string;
  };
}

export interface VehicleUtilization {
  vehicleId: string;
  vehicle: Vehicle;
  utilizationRate: number;
  totalDistance: number;
  totalHours: number;
  tripCount: number;
  period: {
    startDate: string;
    endDate: string;
  };
}

export interface DriverPerformance {
  driverId: string;
  driver: Driver;
  totalTrips: number;
  totalDistance: number;
  totalHours: number;
  averageSpeed: number;
  rating: number;
  period: {
    startDate: string;
    endDate: string;
  };
}

export interface FuelConsumptionReport {
  vehicleId?: string;
  totalFuelUsed: number;
  averageConsumption: number;
  costEstimate: number;
  period: {
    startDate: string;
    endDate: string;
  };
  breakdown: {
    date: string;
    fuelUsed: number;
    distance: number;
  }[];
}

export interface MaintenanceAlert {
  id: string;
  vehicleId: string;
  vehicle: Vehicle;
  type: MaintenanceType;
  severity: "low" | "medium" | "high" | "critical";
  message: string;
  dueDate?: string;
  createdAt: string;
}

export type MaintenanceType =
  | "scheduled_service"
  | "tire_rotation"
  | "oil_change"
  | "brake_inspection"
  | "insurance_renewal"
  | "registration_renewal"
  | "diagnostic_code";

// ----------------------------------------------------------------------------
// Billing Types
// ----------------------------------------------------------------------------

export interface Subscription {
  id: string;
  organizationId: string;
  tier: SubscriptionTier;
  status: SubscriptionStatus;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  stripeSubscriptionId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Invoice {
  id: string;
  organizationId: string;
  invoiceNumber: string;
  amount: number;
  currency: string;
  status: InvoiceStatus;
  dueDate: string;
  paidAt?: string;
  stripeInvoiceId?: string;
  downloadUrl?: string;
  createdAt: string;
}

export type InvoiceStatus = "draft" | "open" | "paid" | "void" | "uncollectible";

export interface CreateCheckoutSessionRequest {
  tier: SubscriptionTier;
  successUrl: string;
  cancelUrl: string;
}

export interface CheckoutSession {
  sessionId: string;
  url: string;
}

export interface BillingPortalRequest {
  returnUrl: string;
}

export interface BillingPortalSession {
  url: string;
}

// ----------------------------------------------------------------------------
// Settings Types
// ----------------------------------------------------------------------------

export interface UserPreferences {
  theme: "light" | "dark" | "system";
  language: string;
  timezone: string;
  notifications: {
    email: boolean;
    push: boolean;
    sms: boolean;
  };
  dashboard: {
    defaultView: "grid" | "list";
    refreshInterval: number;
  };
}

export interface UpdatePreferencesRequest {
  theme?: "light" | "dark" | "system";
  language?: string;
  timezone?: string;
  notifications?: {
    email?: boolean;
    push?: boolean;
    sms?: boolean;
  };
  dashboard?: {
    defaultView?: "grid" | "list";
    refreshInterval?: number;
  };
}

// ----------------------------------------------------------------------------
// Query/Filter Types
// ----------------------------------------------------------------------------

export interface PaginationParams {
  page?: number;
  pageSize?: number;
}

export interface VehicleFilters extends PaginationParams {
  status?: VehicleStatus;
  fuelType?: FuelType;
  search?: string;
}

export interface DriverFilters extends PaginationParams {
  status?: DriverStatus;
  search?: string;
}

export interface RouteFilters extends PaginationParams {
  status?: RouteStatus;
  vehicleId?: string;
  driverId?: string;
  startDate?: string;
  endDate?: string;
}

export interface AnalyticsDateRange {
  startDate: string;
  endDate: string;
}

// ----------------------------------------------------------------------------
// Compliance Types (EU 561/2006)
// ----------------------------------------------------------------------------

export interface EU561DrivingStatus {
  driverId: string;
  currentDrivingTime: number; // minutes since last break
  dailyDrivingTime: number; // minutes driven today
  weeklyDrivingTime: number; // minutes driven this week
  biWeeklyDrivingTime: number; // minutes driven in last 2 weeks
  lastBreakTime?: string; // ISO timestamp
  breakDue: boolean;
  blockDue: boolean; // driving must stop
  limits: {
    continuousDrivingLimit: number; // 270 min (4.5h)
    dailyDrivingLimit: number; // 540 min (9h)
    weeklyDrivingLimit: number; // 3360 min (56h)
    biWeeklyDrivingLimit: number; // 5400 min (90h)
  };
  warnings: ComplianceWarning[];
}

export interface ComplianceWarning {
  type: "break_required" | "daily_limit_approaching" | "weekly_limit_approaching" | "must_stop";
  severity: "info" | "warning" | "critical";
  message: string;
  remainingTime?: number; // minutes
  timestamp: string;
}

// ----------------------------------------------------------------------------
// DSGVO / GDPR Types (Art. 15 & 17)
// ----------------------------------------------------------------------------

export interface DataExportRequest {
  userId: string;
  includePersonalData: boolean;
  includeRouteHistory: boolean;
  includeTelematicsData: boolean;
  includeInvoices: boolean;
  format: "json" | "csv" | "pdf";
}

export interface DataExportResponse {
  exportId: string;
  status: "processing" | "completed" | "failed";
  downloadUrl?: string;
  expiresAt?: string; // ISO timestamp
  createdAt: string;
}

export interface AccountDeletionRequest {
  userId: string;
  confirmationCode: string;
  reason?: string;
}

export interface AccountDeletionResponse {
  status: "pending" | "completed" | "rejected";
  scheduledDeletionDate?: string; // ISO timestamp
  retentionNotice?: string; // Legal notice about 10-year invoice retention
  message: string;
}

// ----------------------------------------------------------------------------
// Cockpit / Dashboard KPI Types (Flow #4 - Tagesstart Cockpit)
// ----------------------------------------------------------------------------

export interface CockpitKPIs {
  unplannedOrders: number;
  routesReady: number;
  activeRoutes: number;
  failedDeliveries: number;
  missingPOD: number;
  blockedVehicles: number;
  driverAbsences: number;
}

export type ActionSeverity = "red" | "yellow" | "green";

export interface ActionItem {
  id: string;
  severity: ActionSeverity;
  title: string;
  description: string;
  actionType: "route" | "vehicle" | "order" | "driver" | "pod";
  targetId?: string; // ID of the affected route/vehicle/order
  timestamp: string;
}

export interface CockpitEvent {
  id: string;
  type: "route_started" | "route_completed" | "delivery_failed" | "pod_submitted" | "vehicle_blocked" | "driver_absence";
  message: string;
  timestamp: string;
  relatedEntityId?: string;
  relatedEntityType?: "route" | "vehicle" | "driver" | "order";
}

export interface CockpitData {
  kpis: CockpitKPIs;
  actions: ActionItem[];
  recentEvents: CockpitEvent[];
}
