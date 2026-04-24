// ============================================================================
// Stammdaten (Master Data) Types - FleetCopilots
// ALIGNED WITH BACKEND DTOs - DO NOT MODIFY WITHOUT BACKEND SYNC
// ============================================================================

// ----------------------------------------------------------------------------
// Vehicle Types (Fahrzeugstammdaten)
// Backend source: VehicleDTOs.kt
// ----------------------------------------------------------------------------

/**
 * Vehicle type enum - MUST match backend VehicleType enum exactly
 */
export type VehicleType =
  | "TRUCK"
  | "VAN"
  | "CAR"
  | "MOTORCYCLE"
  | "TRICYCLE"
  | "TRAILER"
  | "SEMI_TRAILER"
  | "FLATBED"
  | "REFRIGERATED_TRUCK"
  | "TANKER"
  | "CONTAINER_CARRIER"
  | "PICKUP"
  | "CARGO_VAN"
  | "BOX_TRUCK"
  | "DUMP_TRUCK"
  | "TOW_TRUCK"
  | "CRANE_TRUCK";

export type VehicleStatus = "ACTIVE" | "INACTIVE" | "MAINTENANCE" | "OUT_OF_SERVICE";

/**
 * Vehicle specifications DTO
 * Backend: VehicleSpecificationsDTO
 */
export interface VehicleSpecificationsDTO {
  // Physical dimensions
  lengthMeters?: number;
  widthMeters?: number;
  heightMeters?: number;
  externalLengthCm?: number;
  externalWidthCm?: number;
  externalHeightCm?: number;

  // Special equipment
  hasRefrigeration?: boolean;
  hasTailLift?: boolean;
  hasCrane?: boolean;
  hasHydraulicLift?: boolean;
  hasSideLoading?: boolean;

  // Cargo capabilities
  isHazmatCertified?: boolean;
  isAdrCapable?: boolean;
  isFoodGrade?: boolean;
  hasTemperatureControl?: boolean;
  minTemperatureCelsius?: number;
  maxTemperatureCelsius?: number;

  // Security features
  hasGpsTracking?: boolean;
  hasSecurityLocks?: boolean;
  hasCargoMonitoring?: boolean;

  // Loading specifications
  loadingDockHeightCm?: number;
  numberOfCompartments?: number;
  hasSeparableCompartments?: boolean;

  // Axle and weight distribution
  frontAxleMaxKg?: number;
  rearAxleMaxKg?: number;
  grossVehicleWeightKg?: number;
  payloadCapacityKg?: number;
  axleCount?: number;

  // Fuel and environmental
  euroEmissionStandard?: string;
  emissionClass?: string;
  tollClass?: string;
  fuelEfficiencyKmPerLiter?: number;

  // Operational constraints
  requiresCdl?: boolean;
  isUrbanAccessRestricted?: boolean;
  isHighwayRestricted?: boolean;

  // Additional equipment
  hasStrapsAndTies?: boolean;
  hasCargoNets?: boolean;
  hasMovingBlankets?: boolean;
  hasDollies?: boolean;
  palletCapacity?: number;
  loadingMeters?: number;
  loadingSide?: string;
  couplingType?: string;

  // Custom fields
  additionalFeatures?: Record<string, string>;
  notes?: string;
}

/**
 * Create vehicle request DTO
 * Backend: CreateVehicleDTO
 */
export interface CreateVehicleRequest {
  // REQUIRED fields
  licensePlate: string;
  make: string;
  model: string;
  vehicleType: VehicleType;
  maxWeightKg: number;
  maxVolumeM3: number;
  companyId: string;

  // OPTIONAL fields
  year?: number;
  vin?: string;
  fuelType?: string;
  fuelCapacity?: number;
  externalLengthCm?: number;
  externalWidthCm?: number;
  externalHeightCm?: number;
  grossVehicleWeightKg?: number;
  payloadCapacityKg?: number;
  axleCount?: number;
  emissionClass?: string;
  tollClass?: string;
  isAdrCapable?: boolean;
  hasTailLift?: boolean;
  hasRefrigeration?: boolean;
  palletCapacity?: number;
  loadingMeters?: number;
  loadingSide?: string;
  couplingType?: string;
  mileage?: number;
  insuranceExpiry?: string; // ISO date
  inspectionExpiry?: string; // ISO date
  status?: string;
  isActive?: boolean;
  depotId?: string;
  specialNotes?: string;
  externalVehicleId?: string;
  driverNotes?: string;
  specifications?: VehicleSpecificationsDTO;
}

/**
 * Update vehicle request DTO
 * Backend: UpdateVehicleDTO
 */
export interface UpdateVehicleRequest {
  licensePlate?: string;
  make?: string;
  model?: string;
  year?: number;
  vin?: string;
  vehicleType?: VehicleType;
  fuelType?: string;
  fuelCapacity?: number;
  maxWeightKg?: number;
  maxVolumeM3?: number;
  externalLengthCm?: number;
  externalWidthCm?: number;
  externalHeightCm?: number;
  grossVehicleWeightKg?: number;
  payloadCapacityKg?: number;
  axleCount?: number;
  emissionClass?: string;
  tollClass?: string;
  isAdrCapable?: boolean;
  hasTailLift?: boolean;
  hasRefrigeration?: boolean;
  palletCapacity?: number;
  loadingMeters?: number;
  loadingSide?: string;
  couplingType?: string;
  mileage?: number;
  insuranceExpiry?: string; // ISO date
  inspectionExpiry?: string; // ISO date
  status?: string;
  isActive?: boolean;
  depotId?: string;
  specialNotes?: string;
  externalVehicleId?: string;
  driverNotes?: string;
  specifications?: VehicleSpecificationsDTO;
}

/**
 * Vehicle response DTO
 * Backend: VehicleResponseDTO
 */
export interface VehicleResponse {
  id: string;
  licensePlate: string;
  make: string;
  model: string;
  year?: number;
  vin?: string;
  vehicleType?: VehicleType;
  fuelType?: string;
  fuelCapacity?: number;
  maxWeightKg?: number;
  maxVolumeM3?: number;
  externalLengthCm?: number;
  externalWidthCm?: number;
  externalHeightCm?: number;
  grossVehicleWeightKg?: number;
  payloadCapacityKg?: number;
  axleCount?: number;
  emissionClass?: string;
  tollClass?: string;
  isAdrCapable: boolean;
  hasTailLift: boolean;
  hasRefrigeration: boolean;
  palletCapacity?: number;
  loadingMeters?: number;
  loadingSide?: string;
  couplingType?: string;
  mileage: number;
  insuranceExpiry?: string; // ISO date
  inspectionExpiry?: string; // ISO date
  status: string;
  isActive: boolean;
  companyId: string;
  depotId?: string;
  specialNotes?: string;
  externalVehicleId?: string;
  driverNotes?: string;
  specifications?: VehicleSpecifications;
  displayName: string;
  hasRequiredDocuments: boolean;
  requiresAttention: boolean;
  utilizationScore?: number;
}

/**
 * Legacy vehicle response with all fields
 * Backend: VehicleResponse (legacy)
 */
export interface VehicleResponseLegacy {
  id: string;
  licensePlate: string;
  make: string;
  model: string;
  year?: number;
  vin?: string;
  vehicleType?: string;
  fuelType?: string;
  fuelCapacity?: number;
  maxWeightKg?: number;
  maxVolumeM3?: number;
  externalLengthCm?: number;
  externalWidthCm?: number;
  externalHeightCm?: number;
  grossVehicleWeightKg?: number;
  payloadCapacityKg?: number;
  axleCount?: number;
  emissionClass?: string;
  tollClass?: string;
  isAdrCapable: boolean;
  hasTailLift: boolean;
  hasRefrigeration: boolean;
  palletCapacity?: number;
  loadingMeters?: number;
  loadingSide?: string;
  couplingType?: string;
  mileage: number;
  insuranceExpiry?: string;
  inspectionExpiry?: string;
  status: string;
  isActive: boolean;
  specifications?: string; // Raw JSON string
  parsedSpecifications?: VehicleSpecifications;
  displayName: string;
  hasSpecifications: boolean;
  hasWeightLimit: boolean;
  hasVolumeLimit: boolean;
  createdAt: string;
  updatedAt: string;
  currentDriverId?: string;
  currentDriverName?: string;
  isAssigned: boolean;
  activeRoutesCount: number;
  totalRoutesCount: number;
}

/**
 * Vehicle specifications model
 * Backend: VehicleSpecifications
 */
export interface VehicleSpecifications {
  lengthMeters?: number;
  widthMeters?: number;
  heightMeters?: number;
  externalLengthCm?: number;
  externalWidthCm?: number;
  externalHeightCm?: number;
  hasRefrigeration: boolean;
  hasTailLift: boolean;
  hasCrane: boolean;
  hasHydraulicLift: boolean;
  hasSideLoading: boolean;
  isHazmatCertified: boolean;
  isAdrCapable: boolean;
  isFoodGrade: boolean;
  hasTemperatureControl: boolean;
  minTemperatureCelsius?: number;
  maxTemperatureCelsius?: number;
  hasGpsTracking: boolean;
  hasSecurityLocks: boolean;
  hasCargoMonitoring: boolean;
  loadingDockHeightCm?: number;
  numberOfCompartments: number;
  hasSeparableCompartments: boolean;
  frontAxleMaxKg?: number;
  rearAxleMaxKg?: number;
  grossVehicleWeightKg?: number;
  payloadCapacityKg?: number;
  axleCount?: number;
  euroEmissionStandard?: string;
  emissionClass?: string;
  tollClass?: string;
  fuelEfficiencyKmPerLiter?: number;
  requiresCdl: boolean;
  isUrbanAccessRestricted: boolean;
  isHighwayRestricted: boolean;
  hasStrapsAndTies: boolean;
  hasCargoNets: boolean;
  hasMovingBlankets: boolean;
  hasDollies: boolean;
  palletCapacity?: number;
  loadingMeters?: number;
  loadingSide?: string;
  couplingType?: string;
  additionalFeatures?: Record<string, any>;
  notes?: string;
}

// ----------------------------------------------------------------------------
// Driver Types (Fahrerstammdaten)
// Backend source: DriverDTOs.kt
// ----------------------------------------------------------------------------

/**
 * Driver status enum - MUST match backend DriverStatus enum
 */
export type DriverStatus = "ACTIVE" | "SUSPENDED" | "INACTIVE";

/**
 * Create driver request DTO
 * Backend: CreateDriverRequest
 */
export interface CreateDriverRequest {
  firstName: string;
  lastName: string;
  email?: string | null;
  phone?: string | null;
  licenseNumber: string;
  licenseExpiry: string; // ISO date (LocalDate)
  licenseCategories?: string | string[]; // Can be string or array
  maxDrivingHoursDaily?: number; // BigDecimal, default: 9.00
  maxDrivingHoursWeekly?: number; // BigDecimal, default: 56.00
  isAvailable?: boolean; // default: true
  qualifications?: string | string[] | null; // Can be string, array, or null
  createUser?: boolean; // default: true
  userId?: string | null;
}

/**
 * Update driver request DTO
 * Backend: UpdateDriverRequest
 */
export interface UpdateDriverRequest {
  licenseNumber?: string;
  licenseExpiry?: string; // ISO date (LocalDate)
  licenseCategories?: string | string[];
  maxDrivingHoursDaily?: number;
  maxDrivingHoursWeekly?: number;
  isAvailable?: boolean;
  qualifications?: string | string[] | null;
}

/**
 * Driver response DTO
 * Backend: DriverResponse
 */
export interface DriverResponse {
  id: string;
  userId?: string | null; // User entity ID for chat/auth
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  phone?: string | null;
  licenseNumber: string;
  licenseExpiry: string; // ISO date
  licenseCategories: string;
  maxDrivingHoursDaily: number;
  maxDrivingHoursWeekly: number;
  isAvailable: boolean;
  qualifications?: string | null;
  isLicenseExpiring: boolean;
  isLicenseValid: boolean;
  fullName: string;
  status: DriverStatus;
  suspensionReason?: string | null;
  suspendedAt?: string | null; // ISO datetime
  suspendedBy?: string | null;
  suspensionExpiresAt?: string | null; // ISO datetime
  suspensionSummary?: string | null;
}

/**
 * Driver statistics DTO
 * Backend: DriverStatistics
 */
export interface DriverStatistics {
  driverId: string;
  totalRoutes: number;
  completedRoutes: number;
  completionRate: number;
  totalDistanceKm: number;
  totalDrivingHours: number;
  averageDistancePerRoute: number;
}

/**
 * Suspend driver request DTO
 * Backend: SuspendDriverRequest
 */
export interface SuspendDriverRequest {
  reason: string;
  expiresAt?: string | null; // ISO datetime
  notes?: string | null;
}

/**
 * Reactivate driver request DTO
 * Backend: ReactivateDriverRequest
 */
export interface ReactivateDriverRequest {
  notes?: string | null;
}

/**
 * Change driver status request DTO
 * Backend: ChangeDriverStatusRequest
 */
export interface ChangeDriverStatusRequest {
  newStatus: DriverStatus;
  reason?: string | null;
  expiresAt?: string | null; // ISO datetime
  notes?: string | null;
}

// ----------------------------------------------------------------------------
// Company Types (Firmenstammdaten)
// Backend source: CompanyDTOs.kt
// ----------------------------------------------------------------------------

/**
 * Subscription plan enum - MUST match backend SubscriptionPlan enum
 */
export type SubscriptionPlan = "FREE" | "BASIC" | "PROFESSIONAL" | "ENTERPRISE";

/**
 * Industry type enum - MUST match backend IndustryType enum
 */
export type IndustryType =
  | "LOGISTICS"
  | "MANUFACTURING"
  | "RETAIL"
  | "WHOLESALE"
  | "CONSTRUCTION"
  | "AGRICULTURE"
  | "HEALTHCARE"
  | "FOOD_SERVICE"
  | "OTHER";

/**
 * Address embeddable
 * Backend: Address (entity embeddable)
 */
export interface Address {
  street?: string | null;
  city?: string | null;
  state?: string | null;
  zipCode?: string | null;
  country?: string | null;
  fullAddress?: string | null;
}

/**
 * Create company request DTO
 * Backend: CompanyCreateRequest
 */
export interface CreateCompanyRequest {
  name: string;
  email: string;
  registrationNumber: string;
  subscriptionPlan: SubscriptionPlan;
  maxDrivers: number;
  maxVehicles: number;
  phone?: string | null;
  taxNumber?: string | null; // Note: backend uses "taxNumber" not "taxId"
  address?: Address | null;
  externalCompanyId?: string | null;
  primaryIndustryType?: IndustryType | null;
}

/**
 * Update company request DTO
 * Backend: CompanyUpdateRequest
 */
export interface UpdateCompanyRequest {
  name?: string;
  email?: string;
  registrationNumber?: string;
  subscriptionPlan?: SubscriptionPlan;
  maxDrivers?: number;
  maxVehicles?: number;
  phone?: string | null;
  taxNumber?: string | null;
  address?: Address | null;
  externalCompanyId?: string | null;
  primaryIndustryType?: IndustryType | null;
  isActive?: boolean;
}

/**
 * Company response DTO
 * Backend: CompanyResponse
 */
export interface CompanyResponse {
  id: string;
  name: string;
  email: string;
  registrationNumber: string;
  subscriptionPlan: SubscriptionPlan;
  maxDrivers: number;
  maxVehicles: number;
  phone?: string | null;
  taxNumber?: string | null;
  address?: Address | null;
  externalCompanyId?: string | null;
  primaryIndustryType?: IndustryType | null;
  isActive: boolean;
  createdAt: string; // ISO datetime
  updatedAt: string; // ISO datetime
}

/**
 * Company list response DTO
 * Backend: CompanyListResponse
 */
export interface CompanyListResponse {
  id: string;
  name: string;
  email: string;
  subscriptionPlan: SubscriptionPlan;
  primaryIndustryType?: IndustryType | null;
  isActive: boolean;
  createdAt: string; // ISO datetime
}

/**
 * Company statistics response DTO
 * Backend: CompanyStatsResponse
 */
export interface CompanyStatsResponse {
  id: string;
  name: string;
  subscriptionPlan: SubscriptionPlan;
  maxDrivers: number;
  maxVehicles: number;
  currentDriverCount: number;
  currentVehicleCount: number;
  utilizationPercentage: number;
  primaryIndustryType?: IndustryType | null;
  isActive: boolean;
}

// ----------------------------------------------------------------------------
// Customer Types (Kundenstammdaten)
// Backend source: CustomerDTOs.kt
// ----------------------------------------------------------------------------

/**
 * Address DTO for customers
 * Backend: AddressDTO
 */
export interface AddressDTO {
  streetAddress?: string | null;
  city?: string | null;
  state?: string | null;
  postalCode?: string | null;
  country?: string | null;
  fullAddress?: string | null;
}

/**
 * Create customer request DTO
 * Backend: CreateCustomerRequest
 */
export interface CreateCustomerRequest {
  externalId?: string | null;
  name: string;
  contactPerson?: string | null;
  email?: string | null;
  phone?: string | null;
  address?: AddressDTO | string | null; // Supports both object and string
  customerType?: string | null;
  paymentTerms?: string | null;
  notes?: string | null;
}

/**
 * Update customer request DTO
 * Backend: UpdateCustomerRequest
 */
export interface UpdateCustomerRequest {
  externalId?: string | null;
  name?: string;
  contactPerson?: string | null;
  email?: string | null;
  phone?: string | null;
  address?: AddressDTO | string | null;
  customerType?: string | null;
  paymentTerms?: string | null;
  notes?: string | null;
  isActive?: boolean;
}

/**
 * Customer response DTO
 * Backend: CustomerDTO
 */
export interface CustomerDTO {
  id?: string | null;
  externalId?: string | null;
  name: string;
  contactPerson?: string | null;
  email?: string | null;
  phone?: string | null;
  address?: AddressDTO | null;
  customerType?: string | null;
  paymentTerms?: string | null;
  notes?: string | null;
  isActive: boolean;
  createdAt?: string | null; // ISO datetime
  updatedAt?: string | null; // ISO datetime
  companyId?: string | null;
  routeCount: number;
}

/**
 * Customer summary DTO
 * Backend: CustomerSummaryDto
 */
export interface CustomerSummaryDto {
  id: string;
  name: string;
  contactPerson?: string | null;
  email?: string | null;
  phone?: string | null;
  customerType?: string | null;
  isActive: boolean;
  city?: string | null;
  routeCount: number;
}

/**
 * Customer detail DTO
 * Backend: CustomerDetailDto
 */
export interface CustomerDetailDto {
  id: string;
  externalId?: string | null;
  name: string;
  contactPerson?: string | null;
  email?: string | null;
  phone?: string | null;
  address?: AddressDTO | null;
  customerType?: string | null;
  paymentTerms?: string | null;
  notes?: string | null;
  isActive: boolean;
  createdAt: string; // ISO datetime
  updatedAt: string; // ISO datetime
  companyId: string;
  routeCount: number;
  lastDeliveryDate?: string | null; // ISO datetime
  totalDeliveries: number;
}

/**
 * Customer autocomplete DTO
 * Backend: CustomerAutocompleteDto
 */
export interface CustomerAutocompleteDto {
  id: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  contactPerson?: string | null;
  customerType?: string | null;
  isActive: boolean;
}

// ----------------------------------------------------------------------------
// Location Types (Standortstammdaten)
// Backend source: LocationData.kt (inline location data only)
// NOTE: No separate Location entity DTOs exist in backend
// ----------------------------------------------------------------------------

/**
 * Location type enum
 */
export type LocationType = "WAREHOUSE" | "DEPOT" | "CUSTOMER_LOCATION" | "SUPPLIER";

/**
 * Location data for inline use
 * Backend: LocationData
 */
export interface LocationData {
  name: string;
  locationType?: LocationType;
  address?: string;
  streetAddress?: string | null;
  city?: string | null;
  state?: string | null;
  postalCode?: string | null;
  country?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  contactName?: string | null;
  contactPhone?: string | null;
  contactEmail?: string | null;
  operatingHours?: Record<string, string> | null;
  accessInstructions?: string | null;
}

// ----------------------------------------------------------------------------
// Carrier Types (Subcontractors / Frachtführer)
// NOTE: No backend Carrier DTOs exist - these are frontend-only types
// ----------------------------------------------------------------------------

export type ServiceType =
  | "FULL_TRUCK_LOAD"
  | "PART_LOAD"
  | "EXPRESS"
  | "SPECIAL_TRANSPORT"
  | "REFRIGERATED"
  | "HAZMAT";

export type Qualification = "ADR" | "HACCP" | "GDP" | "ANIMAL_TRANSPORT" | "ISO_9001" | "ISO_14001";

export type CarrierStatus = "ACTIVE" | "PENDING_APPROVAL" | "SUSPENDED" | "INACTIVE";

export interface Contact {
  id?: string;
  name: string;
  role?: string;
  email: string;
  phone: string;
  isPrimary?: boolean;
}

export interface RateCard {
  perKm?: number;
  perHour?: number;
  baseRate?: number;
  currency?: string;
}

export interface Insurance {
  liabilityCoverage: number;
  expiryDate: string;
  provider?: string;
  policyNumber?: string;
}

export interface Performance {
  onTimeDeliveryPercent: number;
  damageRate: number;
  customerSatisfactionScore?: number;
  totalTrips?: number;
  totalDistance?: number;
}

export interface Carrier {
  id: string;
  companyId: string;
  carrierCode: string;
  companyName: string;
  taxId?: string;
  vatId?: string;
  address?: Address;
  contacts: Contact[];
  serviceTypes: ServiceType[];
  regions: string[];
  rateCard?: RateCard;
  insurance?: Insurance;
  qualifications: Qualification[];
  performance?: Performance;
  status: CarrierStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCarrierRequest {
  carrierCode: string;
  companyName: string;
  taxId?: string;
  vatId?: string;
  address?: Address;
  contacts?: Contact[];
  serviceTypes: ServiceType[];
  regions: string[];
  rateCard?: RateCard;
  insurance?: Insurance;
  qualifications?: Qualification[];
}

export interface UpdateCarrierRequest {
  carrierCode?: string;
  companyName?: string;
  taxId?: string;
  vatId?: string;
  address?: Address;
  contacts?: Contact[];
  serviceTypes?: ServiceType[];
  regions?: string[];
  rateCard?: RateCard;
  insurance?: Insurance;
  qualifications?: Qualification[];
  status?: CarrierStatus;
}

// ----------------------------------------------------------------------------
// Deprecated/Legacy Types - Kept for backward compatibility
// ----------------------------------------------------------------------------

/**
 * @deprecated Use VehicleResponse instead
 */
export interface Vehicle {
  id: string;
  companyId: string;
  licensePlate: string;
  vehicleType: VehicleType;
  make: string;
  model: string;
  year: number;
  vin?: string;
  status: VehicleStatus;
  createdAt: string;
  updatedAt: string;
}

/**
 * @deprecated Use DriverResponse instead
 */
export interface Driver {
  id: string;
  companyId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  licenseNumber: string;
  licenseExpiry: string;
  status: DriverStatus;
  createdAt: string;
  updatedAt: string;
}

/**
 * @deprecated Use CompanyResponse instead
 */
export interface Company {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * @deprecated Use CustomerDTO instead
 */
export interface Customer {
  id: string;
  companyId: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * @deprecated Use LocationData instead
 */
export interface Location {
  id: string;
  companyId: string;
  name: string;
  type: LocationType;
  createdAt: string;
  updatedAt: string;
}

// ----------------------------------------------------------------------------
// Trailer Types (Anhängerstammdaten)
// Backend source: TrailerDTOs.kt
// ----------------------------------------------------------------------------

/**
 * Trailer type enum - MUST match backend TrailerType enum exactly
 */
export type TrailerType =
  | "SEMI_TRAILER"
  | "FULL_TRAILER"
  | "CENTER_AXLE_TRAILER"
  | "CURTAINSIDER"
  | "BOX_TRAILER"
  | "FLATBED"
  | "REFRIGERATED"
  | "TANKER"
  | "SILO_TRAILER"
  | "LOW_LOADER"
  | "CONTAINER_CHASSIS"
  | "SWAP_BODY_TRAILER"
  | "MEGA_TRAILER"
  | "DOUBLE_DECK"
  | "WALKING_FLOOR";

export type TrailerStatus = "AVAILABLE" | "IN_USE" | "MAINTENANCE" | "OUT_OF_SERVICE";

export type CouplingType =
  | "FIFTH_WHEEL"
  | "BALL_HITCH"
  | "DRAWBAR"
  | "PINTLE_HOOK"
  | "AUTOMATIC_COUPLING";

/**
 * Trailer specifications DTO
 * Backend: TrailerSpecificationsDTO
 */
export interface TrailerSpecificationsDTO {
  // Temperature Control
  hasRefrigeration?: boolean;
  minTemperatureCelsius?: number;
  maxTemperatureCelsius?: number;
  refrigerationUnitModel?: string;
  multiTemperatureZones?: number;
  atpCertification?: string;
  atpExpiryDate?: string; // ISO date

  // Loading Equipment
  hasTailLift?: boolean;
  tailLiftCapacityKg?: number;
  hasSideLoading?: boolean;
  sideLoadingDoorsCount?: number;
  hasRearDoors?: boolean;
  rearDoorType?: "SWING" | "ROLL_UP" | "BARN";
  loadingDockHeightCm?: number;
  floorType?: "WOOD" | "STEEL" | "ALUMINUM" | "COMPOSITE";

  // Certifications
  isHazmatCertified?: boolean;
  hazmatClasses?: string[];
  isFoodGrade?: boolean;
  haccpCertified?: boolean;
  isPharmaCertified?: boolean;
  gdpCompliant?: boolean;

  // Container & Swap Body Compatibility
  containerCompatible20ft?: boolean;
  containerCompatible40ft?: boolean;
  containerCompatible45ft?: boolean;
  swapBodyEn283?: boolean;
  swapBodyEn284?: boolean;
  hasTwistLocks?: boolean;
  twistLockPositions?: number[];
  gooseneckTunnel?: boolean;

  // Coupling Specifications
  kingpinPositionMm?: number;
  kingpinHeightMm?: number;
  fifthWheelHeightMm?: number;
  drawbarEyeHeightMm?: number;

  // Axle Configuration
  axleSpacingMm?: number[];
  hasLiftingAxle?: boolean;
  hasSteeringAxle?: boolean;
  axleLoadMaxKg?: number[];
  hasAirSuspension?: boolean;

  // Security & Tracking
  hasGpsTracking?: boolean;
  hasTelematics?: boolean;
  hasSecuritySeals?: boolean;
  hasCargoSensors?: boolean;
  hasTemperatureLogging?: boolean;
  hasDoorSensors?: boolean;

  // Cargo Securing
  lashingRingsCount?: number;
  hasLashingRails?: boolean;
  hasCertifiedLoadBars?: boolean;
  hasAntiSlipMats?: boolean;
  cargoNetsCount?: number;

  // Operational
  maxSpeedKmh?: number;
  tareWeightKg?: number;
  requiresSpecialPermit?: boolean;
  permitType?: string;

  // Custom
  additionalFeatures?: Record<string, string>;
  notes?: string;
}

/**
 * Create trailer request DTO
 * Backend: CreateTrailerRequest
 */
export interface CreateTrailerRequest {
  // REQUIRED fields
  licensePlate: string;
  trailerType: TrailerType;
  maxWeightKg: number;

  // OPTIONAL fields
  maxVolumeM3?: number | null; // Nullable for flatbed/open trailers
  innerLengthCm?: number;
  innerWidthCm?: number;
  innerHeightCm?: number;
  couplingType?: CouplingType | null; // Auto-determined if not provided
  axleCount?: number;
  axleConfiguration?: string;
  manufacturer?: string;
  model?: string;
  yearOfManufacture?: number;
  vin?: string;
  companyId?: string;
  depotId?: string | null;
  registrationExpiry?: string | null; // ISO date
  technicalInspectionExpiry?: string | null; // ISO date
  notes?: string;
  externalTrailerId?: string;
  specifications?: TrailerSpecificationsDTO;
}

/**
 * Update trailer request DTO
 * Backend: UpdateTrailerRequest
 */
export interface UpdateTrailerRequest {
  licensePlate?: string;
  trailerType?: TrailerType;
  maxWeightKg?: number;
  maxVolumeM3?: number | null;
  innerLengthCm?: number;
  innerWidthCm?: number;
  innerHeightCm?: number;
  couplingType?: CouplingType;
  axleCount?: number;
  axleConfiguration?: string;
  manufacturer?: string;
  model?: string;
  yearOfManufacture?: number;
  depotId?: string | null;
  status?: TrailerStatus;
  isActive?: boolean;
  registrationExpiry?: string | null;
  technicalInspectionExpiry?: string | null;
  notes?: string;
  externalTrailerId?: string;
  specifications?: TrailerSpecificationsDTO;
}

/**
 * Trailer response DTO
 * Backend: TrailerResponseDTO
 */
export interface TrailerResponse {
  id: string;
  licensePlate: string;
  trailerType: TrailerType;
  trailerTypeDisplayName: string;
  trailerTypeDisplayNameDe: string;
  maxWeightKg: number;
  maxVolumeM3?: number | null;
  innerLengthCm?: number;
  innerWidthCm?: number;
  innerHeightCm?: number;
  couplingType: CouplingType;
  couplingTypeDisplayName: string;
  axleCount: number;
  axleConfiguration?: string;
  manufacturer?: string;
  model?: string;
  yearOfManufacture?: number;
  vin?: string;
  companyId: string;
  companyName?: string;
  depotId?: string;
  depotName?: string;
  status: TrailerStatus;
  isActive: boolean;
  registrationExpiry?: string; // ISO date
  technicalInspectionExpiry?: string; // ISO date
  notes?: string;
  externalTrailerId?: string;
  specifications?: TrailerSpecificationsDTO;

  // Computed fields
  loadingMetresLDM?: number;
  estimatedVolumeM3?: number;
  floorAreaM2?: number;
  eurPalletCapacity?: number;
  utilizationScore?: number;

  // Current combination (if coupled)
  currentCombination?: {
    combinationId: string;
    tractorId: string;
    tractorLicensePlate: string;
    tractorDisplayName: string;
    coupledAt: string; // ISO datetime
    coupledBy?: string;
    isActive: boolean;
  };

  // Audit fields
  createdAt: string; // ISO datetime
  updatedAt: string; // ISO datetime
  version: number;

  // Status indicators
  displayName: string;
  hasValidRegistration: boolean;
  hasValidInspection: boolean;
  requiresAttention: boolean;
  isCoupled: boolean;
}

/**
 * Trailer filter request DTO
 * Backend: TrailerFilterRequest
 */
export interface TrailerFilters {
  licensePlate?: string;
  trailerTypes?: TrailerType[];
  couplingTypes?: CouplingType[];
  statuses?: TrailerStatus[];
  depotId?: string;
  minWeightCapacityKg?: number;
  maxWeightCapacityKg?: number;
  minVolumeM3?: number;
  maxVolumeM3?: number;
  hasRefrigeration?: boolean;
  isHazmatCertified?: boolean;
  isFoodGrade?: boolean;
  isAvailable?: boolean;
  isCoupled?: boolean;
  manufacturer?: string;
  yearFrom?: number;
  yearTo?: number;
  search?: string;
}

/**
 * Trailer statistics DTO
 * Backend: TrailerStatisticsDTO
 */
export interface TrailerStatistics {
  totalTrailers: number;
  activeTrailers: number;
  coupledTrailers: number;
  availableTrailers: number;
  inMaintenanceTrailers: number;
  outOfServiceTrailers: number;
  trailersByType: Record<TrailerType, number>;
  trailersByStatus: Record<TrailerStatus, number>;
  averageAge?: number;
  totalCapacityKg: number;
  totalCapacityM3: number;
  totalLoadingMetresLDM: number;
  refrigeratedTrailers: number;
  hazmatCertifiedTrailers: number;
  trailersNeedingInspection: number;
}

// Type aliases for backward compatibility
export type CustomerCreateDTO = CreateCustomerRequest;
export type CustomerUpdateDTO = UpdateCustomerRequest;

// ----------------------------------------------------------------------------
// Rate Card Types (Preiskarten / Tarifkarten)
// Backend source: RateCardDTOs.kt
// ----------------------------------------------------------------------------

/**
 * Rate card status enum - MUST match backend RateCardStatus enum
 */
export type RateCardStatus = "DRAFT" | "ACTIVE" | "EXPIRED" | "SUSPENDED";

/**
 * Calculation type enum - MUST match backend CalculationType enum
 */
export type CalculationType =
  | "FIXED"
  | "PER_KM"
  | "PER_HOUR"
  | "PER_TON"
  | "PER_PALLET"
  | "PER_M3";

/**
 * Service type enum for rate cards
 */
export type RateCardServiceType =
  | "FULL_TRUCK_LOAD"
  | "PART_LOAD"
  | "EXPRESS"
  | "SPECIAL_TRANSPORT"
  | "REFRIGERATED"
  | "HAZMAT"
  | "STANDARD";

/**
 * Create rate card line request DTO
 * Backend: CreateRateCardLineRequest
 */
export interface CreateRateCardLineRequest {
  serviceType: string;
  calculationType: string;
  vehicleType?: string | null;
  originZoneId?: string | null;
  destinationZoneId?: string | null;
  minValue?: number | null;
  baseRate: number;
  includedUnits?: number | null;
  additionalRate?: number | null;
  surchargePercentage?: number;
  fuelSurchargeApplicable?: boolean;
  tollPassThrough?: boolean;
  weekendSurcharge?: number;
  holidaySurcharge?: number;
  nightSurcharge?: number;
  conditions?: string | null;
}

/**
 * Create rate card request DTO
 * Backend: CreateRateCardRequest
 */
export interface CreateRateCardRequest {
  rateCardCode: string;
  rateCardName: string;
  description?: string | null;
  customerId?: string | null;
  effectiveFrom: string; // ISO date (LocalDate)
  effectiveTo?: string | null; // ISO date (LocalDate)
  currencyCode?: string;
  priority?: number;
  lines?: CreateRateCardLineRequest[];
}

/**
 * Update rate card request DTO
 * Backend: UpdateRateCardRequest
 */
export interface UpdateRateCardRequest {
  rateCardName?: string;
  description?: string | null;
  customerId?: string | null;
  effectiveFrom?: string; // ISO date
  effectiveTo?: string | null; // ISO date
  status?: string;
  priority?: number;
  lines?: CreateRateCardLineRequest[];
}

/**
 * Rate card line response DTO
 * Backend: RateCardLineResponse
 */
export interface RateCardLineResponse {
  id: string;
  serviceType: string;
  calculationType: string;
  vehicleType?: string | null;
  originZoneId?: string | null;
  originZoneName?: string | null;
  destinationZoneId?: string | null;
  destinationZoneName?: string | null;
  minValue?: number | null;
  baseRate: number;
  includedUnits?: number | null;
  additionalRate?: number | null;
  surchargePercentage: number;
  fuelSurchargeApplicable: boolean;
  tollPassThrough: boolean;
  weekendSurcharge: number;
  holidaySurcharge: number;
  nightSurcharge: number;
  conditions?: string | null;
}

/**
 * Rate card response DTO (list view)
 * Backend: RateCardResponse
 */
export interface RateCardResponse {
  id: string;
  rateCardCode: string;
  rateCardName: string;
  description?: string | null;
  customerId?: string | null;
  customerName?: string | null;
  effectiveFrom: string; // ISO date
  effectiveTo?: string | null; // ISO date
  status: string;
  currencyCode: string;
  priority: number;
  linesCount: number;
  createdAt: string; // ISO datetime
  createdBy?: string | null;
  updatedAt: string; // ISO datetime
  approvedAt?: string | null; // ISO datetime
  approvedBy?: string | null;
}

/**
 * Rate card detail response DTO (detail view with lines)
 * Backend: RateCardDetailResponse
 */
export interface RateCardDetailResponse {
  id: string;
  rateCardCode: string;
  rateCardName: string;
  description?: string | null;
  customerId?: string | null;
  customerName?: string | null;
  effectiveFrom: string; // ISO date
  effectiveTo?: string | null; // ISO date
  status: string;
  currencyCode: string;
  priority: number;
  lines: RateCardLineResponse[];
  createdAt: string; // ISO datetime
  createdBy?: string | null;
  updatedAt: string; // ISO datetime
  approvedAt?: string | null; // ISO datetime
  approvedBy?: string | null;
}

/**
 * Surcharge detail DTO
 * Backend: SurchargeDetail
 */
export interface SurchargeDetail {
  type: string;
  description: string;
  amount: number;
  percentage?: number | null;
}

/**
 * Price calculation request DTO
 * Backend: PriceCalculationRequest
 */
export interface PriceCalculationRequest {
  customerId?: string | null;
  serviceType: string;
  calculationType: string;
  originZoneId?: string | null;
  destinationZoneId?: string | null;
  distance?: number | null;
  duration?: number | null;
  weight?: number | null;
  volume?: number | null;
  pallets?: number | null;
  serviceDate?: string; // ISO date (default: today)
  isWeekend?: boolean;
  isHoliday?: boolean;
  isNightTime?: boolean;
  vehicleType?: string | null;
  currentFuelPrice?: number | null;
}

/**
 * Price calculation response DTO
 * Backend: PriceCalculationResponse
 */
export interface PriceCalculationResponse {
  baseAmount: number;
  surcharges: SurchargeDetail[];
  fuelSurcharge?: SurchargeDetail | null;
  totalAmount: number;
  currency: string;
  appliedRateCardId?: string | null;
  appliedRateCardCode?: string | null;
  appliedLineId?: string | null;
  calculationDetails: Record<string, unknown>;
}

/**
 * Pricing zone response DTO
 * Backend: PricingZoneResponse
 */
export interface PricingZoneResponse {
  id: string;
  zoneCode: string;
  zoneName: string;
  zoneType: string;
  postalCodes?: string[] | null;
  cities?: string[] | null;
  regions?: string[] | null;
  countryCode?: string | null;
  hasPolygon: boolean;
  createdAt: string; // ISO datetime
}

/**
 * Rate card filters for list queries
 */
export interface RateCardFilters {
  page?: number;
  pageSize?: number;
  status?: RateCardStatus;
  customerId?: string;
  search?: string;
  effectiveDate?: string; // ISO date
}

// ----------------------------------------------------------------------------
// Equipment Maintenance Types (Wartungsstammdaten)
// Backend source: EquipmentMaintenanceDTOs.kt
// ----------------------------------------------------------------------------

/**
 * Maintenance type enum - MUST match backend MaintenanceType enum exactly
 */
export type MaintenanceType =
  | "ROUTINE_SERVICE"
  | "OIL_CHANGE"
  | "TIRE_REPLACEMENT"
  | "BRAKE_SERVICE"
  | "ENGINE_REPAIR"
  | "TRANSMISSION_REPAIR"
  | "ELECTRICAL_REPAIR"
  | "BODY_REPAIR"
  | "INSPECTION"
  | "ANNUAL_INSPECTION"
  | "TUV_INSPECTION"
  | "EMISSIONS_TEST"
  | "COOLANT_SERVICE"
  | "AIR_FILTER_REPLACEMENT"
  | "BATTERY_REPLACEMENT"
  | "SUSPENSION_REPAIR"
  | "EXHAUST_REPAIR"
  | "WINDSHIELD_REPLACEMENT"
  | "PAINT_WORK"
  | "OTHER";

/**
 * Maintenance status enum - MUST match backend MaintenanceStatus enum exactly
 */
export type MaintenanceStatus =
  | "SCHEDULED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED"
  | "OVERDUE"
  | "PENDING_APPROVAL";

/**
 * Create equipment maintenance request DTO
 * Backend: CreateEquipmentMaintenanceRequest
 */
export interface CreateEquipmentMaintenanceRequest {
  vehicleId?: string | null;
  trailerId?: string | null;
  maintenanceType: MaintenanceType;
  scheduledDate: string; // ISO date
  completedDate?: string | null; // ISO date
  status?: MaintenanceStatus;
  mileageKm?: number | null;
  cost?: number | null; // BigDecimal in backend
  notes?: string | null;
  nextServiceDate?: string | null; // ISO date
  companyId: string;
}

/**
 * Update equipment maintenance request DTO
 * Backend: UpdateEquipmentMaintenanceRequest
 */
export interface UpdateEquipmentMaintenanceRequest {
  maintenanceType?: MaintenanceType;
  scheduledDate?: string; // ISO date
  completedDate?: string | null; // ISO date
  status?: MaintenanceStatus;
  mileageKm?: number | null;
  cost?: number | null;
  notes?: string | null;
  nextServiceDate?: string | null; // ISO date
}

/**
 * Equipment maintenance response DTO
 * Backend: EquipmentMaintenanceResponse
 */
export interface EquipmentMaintenanceResponse {
  id: string;
  vehicleId?: string | null;
  vehicleLicensePlate?: string | null;
  trailerId?: string | null;
  trailerLicensePlate?: string | null;
  equipmentType: string; // "VEHICLE" | "TRAILER"
  equipmentIdentifier: string;
  maintenanceType: MaintenanceType;
  maintenanceTypeDisplayName: string;
  scheduledDate: string; // ISO date
  completedDate?: string | null; // ISO date
  status: MaintenanceStatus;
  statusDisplayName: string;
  mileageKm?: number | null;
  cost?: number | null;
  notes?: string | null;
  nextServiceDate?: string | null; // ISO date
  companyId: string;
  version: number;
  createdAt: string; // ISO datetime
  createdBy?: string | null;
  updatedAt: string; // ISO datetime
  updatedBy?: string | null;
  isOverdue: boolean;
  isCompleted: boolean;
  daysSinceScheduled: number;
  daysUntilScheduled?: number | null;
}

/**
 * Maintenance statistics DTO
 * Backend: MaintenanceStatistics
 */
export interface MaintenanceStatistics {
  totalRecords: number;
  scheduledCount: number;
  inProgressCount: number;
  completedCount: number;
  cancelledCount: number;
  overdueCount: number;
  totalCost: number;
  averageCost: number;
  byMaintenanceType: Record<MaintenanceType, number>;
  byEquipmentType: Record<string, number>;
  upcomingThisMonth: number;
  completedThisMonth: number;
}

/**
 * Maintenance filter request DTO
 * Backend: MaintenanceFilterRequest
 */
export interface MaintenanceFilterRequest {
  vehicleId?: string;
  trailerId?: string;
  maintenanceTypes?: MaintenanceType[];
  statuses?: MaintenanceStatus[];
  startDate?: string; // ISO date
  endDate?: string; // ISO date
  minCost?: number;
  maxCost?: number;
  search?: string;
  page?: number;
  pageSize?: number;
}

/**
 * Equipment maintenance list response DTO
 * Backend: EquipmentMaintenanceListResponse
 */
export interface EquipmentMaintenanceListResponse {
  success: boolean;
  message: string;
  maintenanceRecords: EquipmentMaintenanceResponse[];
  totalElements: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
  statistics?: MaintenanceStatistics | null;
}

/**
 * Equipment maintenance detail response DTO
 * Backend: EquipmentMaintenanceDetailResponse
 */
export interface EquipmentMaintenanceDetailResponse {
  success: boolean;
  message: string;
  maintenanceRecord?: EquipmentMaintenanceResponse | null;
  relatedRecords?: EquipmentMaintenanceResponse[] | null;
}

/**
 * Maintenance statistics response DTO
 * Backend: MaintenanceStatisticsResponse
 */
export interface MaintenanceStatisticsResponse {
  success: boolean;
  message: string;
  statistics: MaintenanceStatistics;
}

// ----------------------------------------------------------------------------
// Operating Hours Types (Betriebszeiten)
// Backend source: OperatingHoursDTOs.kt
// ----------------------------------------------------------------------------

/**
 * Day of week enum - MUST match backend DayOfWeek enum exactly
 */
export type DayOfWeek = "MONDAY" | "TUESDAY" | "WEDNESDAY" | "THURSDAY" | "FRIDAY" | "SATURDAY" | "SUNDAY";

/**
 * Exception type enum - MUST match backend ExceptionType enum exactly
 */
export type ExceptionType = "CLOSED" | "MODIFIED_HOURS" | "HOLIDAY";

/**
 * Entity type enum - MUST match backend EntityType enum exactly
 */
export type EntityType = "LOCATION" | "CUSTOMER" | "DEPOT" | "WAREHOUSE";

/**
 * Service type enum (reuse from carriers, extend with operating hours context)
 */
export type OperatingHoursServiceType = "DELIVERY" | "PICKUP" | "BOTH";

/**
 * Daily hours DTO
 * Backend: DailyHours
 */
export interface DailyHours {
  isClosed?: boolean;
  openTime?: string | null; // LocalTime as HH:mm string
  closeTime?: string | null; // LocalTime as HH:mm string
  breakStart?: string | null; // LocalTime as HH:mm string
  breakEnd?: string | null; // LocalTime as HH:mm string
  serviceTypes?: OperatingHoursServiceType[];
  maxTrucksPerHour?: number | null;
  advanceBookingRequiredHours?: number;
  notes?: string | null;
}

/**
 * Weekly schedule DTO
 * Backend: WeeklySchedule
 */
export interface WeeklySchedule {
  monday?: DailyHours | null;
  tuesday?: DailyHours | null;
  wednesday?: DailyHours | null;
  thursday?: DailyHours | null;
  friday?: DailyHours | null;
  saturday?: DailyHours | null;
  sunday?: DailyHours | null;
}

/**
 * Create operating hours request DTO
 * Backend: CreateOperatingHoursRequest
 */
export interface CreateOperatingHoursRequest {
  entityId: string;
  entityType: EntityType;
  weeklySchedule: WeeklySchedule;
}

/**
 * Update operating hours request DTO
 * Backend: UpdateOperatingHoursRequest
 */
export interface UpdateOperatingHoursRequest {
  dayOfWeek: DayOfWeek;
  isClosed?: boolean;
  openTime?: string | null;
  closeTime?: string | null;
  breakStart?: string | null;
  breakEnd?: string | null;
  serviceTypes?: OperatingHoursServiceType[];
  maxTrucksPerHour?: number | null;
  advanceBookingRequiredHours?: number;
  notes?: string | null;
}

/**
 * Operating hours response DTO
 * Backend: OperatingHoursResponse
 */
export interface OperatingHoursResponse {
  id: string;
  entityId: string;
  entityType: EntityType;
  dayOfWeek: DayOfWeek;
  isClosed: boolean;
  openTime?: string | null;
  closeTime?: string | null;
  breakStart?: string | null;
  breakEnd?: string | null;
  serviceTypes: OperatingHoursServiceType[];
  maxTrucksPerHour?: number | null;
  advanceBookingRequiredHours: number;
  notes?: string | null;
  createdAt: string; // ISO datetime
  updatedAt: string; // ISO datetime
}

/**
 * Operating hours list response DTO
 * Backend: OperatingHoursListResponse
 */
export interface OperatingHoursListResponse {
  success: boolean;
  message: string;
  operatingHours: OperatingHoursResponse[];
}

/**
 * Create exception request DTO
 * Backend: CreateExceptionRequest
 */
export interface CreateExceptionRequest {
  entityId: string;
  entityType: EntityType;
  exceptionDate: string; // LocalDate as YYYY-MM-DD
  exceptionType: ExceptionType;
  isClosed?: boolean;
  openTime?: string | null;
  closeTime?: string | null;
  reason?: string | null;
}

/**
 * Exception response DTO
 * Backend: ExceptionResponse
 */
export interface ExceptionResponse {
  id: string;
  entityId: string;
  entityType: EntityType;
  exceptionDate: string; // LocalDate as YYYY-MM-DD
  exceptionType: ExceptionType;
  isClosed: boolean;
  openTime?: string | null;
  closeTime?: string | null;
  reason?: string | null;
  createdAt: string; // ISO datetime
}

/**
 * Check availability request DTO
 * Backend: CheckAvailabilityRequest
 */
export interface CheckAvailabilityRequest {
  entityId: string;
  entityType: EntityType;
  date: string; // LocalDate as YYYY-MM-DD
  time: string; // LocalTime as HH:mm
  serviceType?: OperatingHoursServiceType | null;
}

/**
 * Availability response DTO
 * Backend: AvailabilityResponse
 */
export interface AvailabilityResponse {
  available: boolean;
  reason?: string | null;
  nextAvailableSlot?: string | null; // LocalTime as HH:mm
  operatingHours?: OperatingHoursResponse | null;
  exception?: ExceptionResponse | null;
}

// ----------------------------------------------------------------------------
// Product Catalog Types (Produktkatalog)
// Backend source: ProductCatalogDTOs.kt
// ----------------------------------------------------------------------------

/**
 * Product status enum - MUST match backend
 */
export type ProductStatus = "ACTIVE" | "INACTIVE" | "DISCONTINUED";

/**
 * Unit of measure enum - MUST match backend
 */
export type UnitOfMeasure = "PIECE" | "BOX" | "PALLET" | "KG" | "LITER" | "M3";

/**
 * Packaging type enum - MUST match backend
 */
export type PackagingType = "EUR_PALLET" | "CHEP_PALLET" | "BOX" | "BULK" | "IBC" | "DRUM";

/**
 * Product attribute DTO
 * Backend: ProductAttributeDTO
 */
export interface ProductAttributeDTO {
  id?: string | null;
  attributeName: string;
  attributeValue: string;
  attributeType?: string | null;
}

/**
 * Product packaging DTO
 * Backend: ProductPackagingDTO
 */
export interface ProductPackagingDTO {
  id?: string | null;
  packagingLevel: string;
  packagingType: string;
  quantityPerPackage: number;
  packageWeightKg?: number | null;
  packageLengthCm?: number | null;
  packageWidthCm?: number | null;
  packageHeightCm?: number | null;
  gtin?: string | null;
  volumeM3?: number | null;
}

/**
 * Category tree response DTO
 * Backend: CategoryTreeResponse
 */
export interface CategoryTreeResponse {
  id?: string | null;
  categoryCode: string;
  categoryName: string;
  description?: string | null;
  level: number;
  sortOrder: number;
  parentId?: string | null;
  children: CategoryTreeResponse[];
}

/**
 * Category response DTO
 * Backend: CategoryResponse
 */
export interface CategoryResponse {
  id?: string | null;
  categoryCode: string;
  categoryName: string;
  description?: string | null;
  parentId?: string | null;
  parentName?: string | null;
  fullPath: string;
  level: number;
  sortOrder: number;
  hasChildren: boolean;
  createdAt?: string | null; // ISO datetime
  updatedAt?: string | null; // ISO datetime
}

/**
 * Create category request DTO
 * Backend: CreateCategoryRequest
 */
export interface CreateCategoryRequest {
  categoryCode: string;
  categoryName: string;
  description?: string | null;
  parentId?: string | null;
  sortOrder?: number;
}

/**
 * Update category request DTO
 * Backend: UpdateCategoryRequest
 */
export interface UpdateCategoryRequest {
  categoryCode?: string;
  categoryName?: string;
  description?: string | null;
  parentId?: string | null;
  sortOrder?: number;
}

/**
 * Product response DTO
 * Backend: ProductResponse
 */
export interface ProductResponse {
  id?: string | null;
  productCode: string;
  productName: string;
  description?: string | null;
  categoryId?: string | null;
  categoryName?: string | null;
  categoryPath?: string | null;
  unitOfMeasure: string;
  baseUnit?: string | null;
  unitsPerBase: number;
  weightKg?: number | null;
  volumeM3?: number | null;
  lengthCm?: number | null;
  widthCm?: number | null;
  heightCm?: number | null;
  stackable: boolean;
  maxStackHeight?: number | null;
  temperatureMin?: number | null;
  temperatureMax?: number | null;
  requiresRefrigeration: boolean;
  isHazmat: boolean;
  hazmatClass?: string | null;
  unNumber?: string | null;
  shelfLifeDays?: number | null;
  handlingInstructions?: string | null;
  hsCode?: string | null;
  countryOfOrigin?: string | null;
  manufacturer?: string | null;
  supplierId?: string | null;
  minOrderQuantity?: number | null;
  leadTimeDays?: number | null;
  status: string;
  attributes: ProductAttributeDTO[];
  packaging: ProductPackagingDTO[];
  createdAt?: string | null; // ISO datetime
  updatedAt?: string | null; // ISO datetime
  createdBy?: string | null;
  updatedBy?: string | null;
}

/**
 * Create product request DTO
 * Backend: CreateProductRequest
 */
export interface CreateProductRequest {
  productCode: string;
  productName: string;
  description?: string | null;
  categoryId?: string | null;
  unitOfMeasure?: string;
  baseUnit?: string | null;
  unitsPerBase?: number;
  weightKg?: number | null;
  volumeM3?: number | null;
  lengthCm?: number | null;
  widthCm?: number | null;
  heightCm?: number | null;
  stackable?: boolean;
  maxStackHeight?: number | null;
  temperatureMin?: number | null;
  temperatureMax?: number | null;
  requiresRefrigeration?: boolean;
  isHazmat?: boolean;
  hazmatClass?: string | null;
  unNumber?: string | null;
  shelfLifeDays?: number | null;
  handlingInstructions?: string | null;
  hsCode?: string | null;
  countryOfOrigin?: string | null;
  manufacturer?: string | null;
  supplierId?: string | null;
  minOrderQuantity?: number | null;
  leadTimeDays?: number | null;
  attributes?: ProductAttributeDTO[];
  packaging?: ProductPackagingDTO[];
}

/**
 * Update product request DTO
 * Backend: UpdateProductRequest
 */
export interface UpdateProductRequest {
  productCode?: string;
  productName?: string;
  description?: string | null;
  categoryId?: string | null;
  unitOfMeasure?: string;
  baseUnit?: string | null;
  unitsPerBase?: number;
  weightKg?: number | null;
  volumeM3?: number | null;
  lengthCm?: number | null;
  widthCm?: number | null;
  heightCm?: number | null;
  stackable?: boolean;
  maxStackHeight?: number | null;
  temperatureMin?: number | null;
  temperatureMax?: number | null;
  requiresRefrigeration?: boolean;
  isHazmat?: boolean;
  hazmatClass?: string | null;
  unNumber?: string | null;
  shelfLifeDays?: number | null;
  handlingInstructions?: string | null;
  hsCode?: string | null;
  countryOfOrigin?: string | null;
  manufacturer?: string | null;
  supplierId?: string | null;
  minOrderQuantity?: number | null;
  leadTimeDays?: number | null;
  status?: string;
  attributes?: ProductAttributeDTO[];
  packaging?: ProductPackagingDTO[];
}

/**
 * Product summary DTO
 * Backend: ProductSummaryDTO
 */
export interface ProductSummaryDTO {
  id?: string | null;
  productCode: string;
  productName: string;
  categoryName?: string | null;
  unitOfMeasure: string;
  weightKg?: number | null;
  volumeM3?: number | null;
  isHazmat: boolean;
  requiresRefrigeration: boolean;
  status: string;
}

/**
 * Product search DTO for autocomplete
 * Backend: ProductSearchDTO
 */
export interface ProductSearchDTO {
  id?: string | null;
  productCode: string;
  productName: string;
  categoryName?: string | null;
  unitOfMeasure: string;
  status: string;
}

/**
 * Product filters for list queries
 * Backend: ProductFilters
 */
export interface ProductFilters {
  search?: string | null;
  categoryId?: string | null;
  status?: string | null;
  isHazmat?: boolean | null;
  requiresRefrigeration?: boolean | null;
  temperatureControlled?: boolean | null;
  unitOfMeasure?: string | null;
  page?: number;
  pageSize?: number;
}

// ----------------------------------------------------------------------------
// Article Groups Types (Artikelgruppen)
// ----------------------------------------------------------------------------

export type ArticleGroupStatus = "ACTIVE" | "INACTIVE";

export interface ArticleGroup {
  id: string;
  groupCode: string;
  groupName: string;
  groupNameDE: string;
  description?: string | null;
  parentGroupId?: string | null;
  parentGroupName?: string | null;
  level: number;
  sortOrder: number;
  status: ArticleGroupStatus;
  companyId: string;
  createdAt: string;
  updatedAt: string;
  hasChildren: boolean;
  articleCount: number;
}

export interface CreateArticleGroupRequest {
  groupCode: string;
  groupName: string;
  groupNameDE: string;
  description?: string | null;
  parentGroupId?: string | null;
  sortOrder?: number;
}

export interface UpdateArticleGroupRequest {
  groupName?: string;
  groupNameDE?: string;
  description?: string | null;
  parentGroupId?: string | null;
  sortOrder?: number;
  status?: ArticleGroupStatus;
}

// ----------------------------------------------------------------------------
// Tour Types (Tourentypen)
// ----------------------------------------------------------------------------

export type TourTypeStatus = "ACTIVE" | "INACTIVE";
export type TourCategory = "DISTRIBUTION" | "COLLECTION" | "COMBINED" | "EXPRESS" | "SCHEDULED";

export interface TourType {
  id: string;
  typeCode: string;
  typeName: string;
  typeNameDE: string;
  description?: string | null;
  category: TourCategory;
  defaultDurationMinutes?: number | null;
  defaultDistanceKm?: number | null;
  requiresSignature: boolean;
  requiresPhoto: boolean;
  allowsPartialDelivery: boolean;
  status: TourTypeStatus;
  companyId: string;
  createdAt: string;
  updatedAt: string;
  tourCount: number;
}

export interface CreateTourTypeRequest {
  typeCode: string;
  typeName: string;
  typeNameDE: string;
  description?: string | null;
  category: TourCategory;
  defaultDurationMinutes?: number | null;
  defaultDistanceKm?: number | null;
  requiresSignature?: boolean;
  requiresPhoto?: boolean;
  allowsPartialDelivery?: boolean;
}

export interface UpdateTourTypeRequest {
  typeName?: string;
  typeNameDE?: string;
  description?: string | null;
  category?: TourCategory;
  defaultDurationMinutes?: number | null;
  defaultDistanceKm?: number | null;
  requiresSignature?: boolean;
  requiresPhoto?: boolean;
  allowsPartialDelivery?: boolean;
  status?: TourTypeStatus;
}

// ----------------------------------------------------------------------------
// Loading Lists (Ladelisten)
// ----------------------------------------------------------------------------

export type LoadingListStatus = "DRAFT" | "CONFIRMED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";

export interface LoadingListItem {
  id: string;
  productId?: string | null;
  productCode?: string | null;
  productName?: string | null;
  quantity: number;
  unitOfMeasure: string;
  weightKg?: number | null;
  volumeM3?: number | null;
  sequenceNumber: number;
  notes?: string | null;
}

export interface LoadingList {
  id: string;
  listNumber: string;
  listDate: string;
  vehicleId?: string | null;
  vehicleLicensePlate?: string | null;
  driverId?: string | null;
  driverName?: string | null;
  tourId?: string | null;
  tourReference?: string | null;
  status: LoadingListStatus;
  items: LoadingListItem[];
  totalQuantity: number;
  totalWeightKg: number;
  totalVolumeM3: number;
  loadedAt?: string | null;
  loadedBy?: string | null;
  completedAt?: string | null;
  notes?: string | null;
  companyId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateLoadingListRequest {
  listDate: string;
  vehicleId?: string | null;
  driverId?: string | null;
  tourId?: string | null;
  items: Omit<LoadingListItem, "id">[];
  notes?: string | null;
}

export interface UpdateLoadingListRequest {
  listDate?: string;
  vehicleId?: string | null;
  driverId?: string | null;
  tourId?: string | null;
  status?: LoadingListStatus;
  items?: Omit<LoadingListItem, "id">[];
  notes?: string | null;
}

// ----------------------------------------------------------------------------
// Service Types (Leistungsarten)
// ----------------------------------------------------------------------------

export type ServiceTypeStatus = "ACTIVE" | "INACTIVE";
export type ServiceCategory = "TRANSPORT" | "HANDLING" | "STORAGE" | "PACKAGING" | "SPECIAL";

export interface ServiceTypeDefinition {
  id: string;
  serviceCode: string;
  serviceName: string;
  serviceNameDE: string;
  description?: string | null;
  category: ServiceCategory;
  unitOfMeasure: string;
  defaultPrice?: number | null;
  defaultDurationMinutes?: number | null;
  requiresVehicle: boolean;
  requiresDriver: boolean;
  isBillable: boolean;
  status: ServiceTypeStatus;
  companyId: string;
  createdAt: string;
  updatedAt: string;
  usageCount: number;
}

export interface CreateServiceTypeRequest {
  serviceCode: string;
  serviceName: string;
  serviceNameDE: string;
  description?: string | null;
  category: ServiceCategory;
  unitOfMeasure: string;
  defaultPrice?: number | null;
  defaultDurationMinutes?: number | null;
  requiresVehicle?: boolean;
  requiresDriver?: boolean;
  isBillable?: boolean;
}

export interface UpdateServiceTypeRequest {
  serviceName?: string;
  serviceNameDE?: string;
  description?: string | null;
  category?: ServiceCategory;
  unitOfMeasure?: string;
  defaultPrice?: number | null;
  defaultDurationMinutes?: number | null;
  requiresVehicle?: boolean;
  requiresDriver?: boolean;
  isBillable?: boolean;
  status?: ServiceTypeStatus;
}

// ----------------------------------------------------------------------------
// Zones/Regions (Zonen/Regionen)
// ----------------------------------------------------------------------------

export type ZoneStatus = "ACTIVE" | "INACTIVE";
export type ZoneType = "DELIVERY" | "PRICING" | "SERVICE" | "RESTRICTION";

export interface Zone {
  id: string;
  zoneCode: string;
  zoneName: string;
  zoneNameDE: string;
  description?: string | null;
  zoneType: ZoneType;
  parentZoneId?: string | null;
  parentZoneName?: string | null;
  postalCodes: string[];
  cities: string[];
  regions: string[];
  countryCode?: string | null;
  polygon?: string | null;
  centerLatitude?: number | null;
  centerLongitude?: number | null;
  radiusKm?: number | null;
  status: ZoneStatus;
  companyId: string;
  createdAt: string;
  updatedAt: string;
  deliveryCount: number;
}

export interface CreateZoneRequest {
  zoneCode: string;
  zoneName: string;
  zoneNameDE: string;
  description?: string | null;
  zoneType: ZoneType;
  parentZoneId?: string | null;
  postalCodes?: string[];
  cities?: string[];
  regions?: string[];
  countryCode?: string | null;
  polygon?: string | null;
  centerLatitude?: number | null;
  centerLongitude?: number | null;
  radiusKm?: number | null;
}

export interface UpdateZoneRequest {
  zoneName?: string;
  zoneNameDE?: string;
  description?: string | null;
  zoneType?: ZoneType;
  parentZoneId?: string | null;
  postalCodes?: string[];
  cities?: string[];
  regions?: string[];
  countryCode?: string | null;
  polygon?: string | null;
  centerLatitude?: number | null;
  centerLongitude?: number | null;
  radiusKm?: number | null;
  status?: ZoneStatus;
}

// ----------------------------------------------------------------------------
// Contact Persons (Ansprechpartner)
// ----------------------------------------------------------------------------

export type ContactPersonStatus = "ACTIVE" | "INACTIVE";
export type ContactRole = "PRIMARY" | "SECONDARY" | "ACCOUNTING" | "TECHNICAL" | "LOGISTICS";

export interface ContactPerson {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  role: ContactRole;
  department?: string | null;
  email?: string | null;
  phone?: string | null;
  mobile?: string | null;
  fax?: string | null;
  position?: string | null;
  isPrimary: boolean;
  customerId?: string | null;
  customerName?: string | null;
  companyId: string;
  status: ContactPersonStatus;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateContactPersonRequest {
  firstName: string;
  lastName: string;
  role: ContactRole;
  department?: string | null;
  email?: string | null;
  phone?: string | null;
  mobile?: string | null;
  fax?: string | null;
  position?: string | null;
  isPrimary?: boolean;
  customerId?: string | null;
  notes?: string | null;
}

export interface UpdateContactPersonRequest {
  firstName?: string;
  lastName?: string;
  role?: ContactRole;
  department?: string | null;
  email?: string | null;
  phone?: string | null;
  mobile?: string | null;
  fax?: string | null;
  position?: string | null;
  isPrimary?: boolean;
  status?: ContactPersonStatus;
  notes?: string | null;
}

// ----------------------------------------------------------------------------
// Price Lists (Preislisten) - Extended from RateCards
// ----------------------------------------------------------------------------

export type PriceListStatus = "DRAFT" | "ACTIVE" | "EXPIRED" | "ARCHIVED";

export interface PriceListEntry {
  id: string;
  productId?: string | null;
  productCode?: string | null;
  productName?: string | null;
  serviceTypeId?: string | null;
  serviceTypeName?: string | null;
  unitPrice: number;
  minQuantity?: number | null;
  maxQuantity?: number | null;
  discountPercentage: number;
  notes?: string | null;
}

export interface PriceList {
  id: string;
  priceListCode: string;
  priceListName: string;
  description?: string | null;
  customerId?: string | null;
  customerName?: string | null;
  validFrom: string;
  validTo?: string | null;
  currencyCode: string;
  status: PriceListStatus;
  entries: PriceListEntry[];
  companyId: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: string | null;
  approvedAt?: string | null;
  approvedBy?: string | null;
}

export interface CreatePriceListRequest {
  priceListCode: string;
  priceListName: string;
  description?: string | null;
  customerId?: string | null;
  validFrom: string;
  validTo?: string | null;
  currencyCode?: string;
  entries?: Omit<PriceListEntry, "id">[];
}

export interface UpdatePriceListRequest {
  priceListName?: string;
  description?: string | null;
  customerId?: string | null;
  validFrom?: string;
  validTo?: string | null;
  status?: PriceListStatus;
  entries?: Omit<PriceListEntry, "id">[];
}

// ----------------------------------------------------------------------------
// Vehicle Type Definitions (Fahrzeugtypen)
// ----------------------------------------------------------------------------

export type VehicleTypeDefinitionStatus = "ACTIVE" | "INACTIVE";

export interface VehicleTypeDefinition {
  id: string;
  typeCode: string;
  typeName: string;
  typeNameDE: string;
  description?: string | null;
  category: string;
  defaultMaxWeightKg?: number | null;
  defaultMaxVolumeM3?: number | null;
  defaultPalletCapacity?: number | null;
  requiredLicenseClass?: string | null;
  defaultFuelType?: string | null;
  status: VehicleTypeDefinitionStatus;
  companyId: string;
  createdAt: string;
  updatedAt: string;
  vehicleCount: number;
}

export interface CreateVehicleTypeDefinitionRequest {
  typeCode: string;
  typeName: string;
  typeNameDE: string;
  description?: string | null;
  category: string;
  defaultMaxWeightKg?: number | null;
  defaultMaxVolumeM3?: number | null;
  defaultPalletCapacity?: number | null;
  requiredLicenseClass?: string | null;
  defaultFuelType?: string | null;
}

export interface UpdateVehicleTypeDefinitionRequest {
  typeName?: string;
  typeNameDE?: string;
  description?: string | null;
  category?: string;
  defaultMaxWeightKg?: number | null;
  defaultMaxVolumeM3?: number | null;
  defaultPalletCapacity?: number | null;
  requiredLicenseClass?: string | null;
  defaultFuelType?: string | null;
  status?: VehicleTypeDefinitionStatus;
}

// ----------------------------------------------------------------------------
// Depots/Warehouses (Depots/Lager)
// ----------------------------------------------------------------------------

export type DepotStatus = "ACTIVE" | "INACTIVE" | "MAINTENANCE";
export type DepotType = "DEPOT" | "WAREHOUSE" | "DISTRIBUTION_CENTER" | "CROSS_DOCK";

export interface DepotOperatingHours {
  dayOfWeek: DayOfWeek;
  openTime?: string | null;
  closeTime?: string | null;
  isClosed: boolean;
}

export interface Depot {
  id: string;
  depotCode: string;
  depotName: string;
  depotType: DepotType;
  address?: Address | null;
  contactName?: string | null;
  contactPhone?: string | null;
  contactEmail?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  capacity?: number | null;
  capacityUnit?: string | null;
  operatingHours: DepotOperatingHours[];
  status: DepotStatus;
  companyId: string;
  createdAt: string;
  updatedAt: string;
  vehicleCount: number;
  activeRouteCount: number;
}

export interface CreateDepotRequest {
  depotCode: string;
  depotName: string;
  depotType: DepotType;
  address?: Address | null;
  contactName?: string | null;
  contactPhone?: string | null;
  contactEmail?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  capacity?: number | null;
  capacityUnit?: string | null;
  operatingHours?: DepotOperatingHours[];
}

export interface UpdateDepotRequest {
  depotName?: string;
  depotType?: DepotType;
  address?: Address | null;
  contactName?: string | null;
  contactPhone?: string | null;
  contactEmail?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  capacity?: number | null;
  capacityUnit?: string | null;
  operatingHours?: DepotOperatingHours[];
  status?: DepotStatus;
}

// ----------------------------------------------------------------------------
// Cost Centers (Kostenstellen)
// ----------------------------------------------------------------------------

export type CostCenterStatus = "ACTIVE" | "INACTIVE" | "CLOSED";
export type CostCenterType = "OPERATIONAL" | "ADMINISTRATIVE" | "OVERHEAD" | "PROJECT";

export interface CostCenter {
  id: string;
  costCenterCode: string;
  costCenterName: string;
  description?: string | null;
  costCenterType: CostCenterType;
  parentCostCenterId?: string | null;
  parentCostCenterName?: string | null;
  managerId?: string | null;
  managerName?: string | null;
  budget?: number | null;
  budgetPeriod?: string | null;
  currencyCode: string;
  status: CostCenterStatus;
  companyId: string;
  createdAt: string;
  updatedAt: string;
  expenseCount: number;
  currentSpend: number;
}

export interface CreateCostCenterRequest {
  costCenterCode: string;
  costCenterName: string;
  description?: string | null;
  costCenterType: CostCenterType;
  parentCostCenterId?: string | null;
  managerId?: string | null;
  budget?: number | null;
  budgetPeriod?: string | null;
  currencyCode?: string;
}

export interface UpdateCostCenterRequest {
  costCenterName?: string;
  description?: string | null;
  costCenterType?: CostCenterType;
  parentCostCenterId?: string | null;
  managerId?: string | null;
  budget?: number | null;
  budgetPeriod?: string | null;
  status?: CostCenterStatus;
}
