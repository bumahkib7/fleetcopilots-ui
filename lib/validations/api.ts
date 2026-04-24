// ============================================================================
// API Validation Schemas - Runtime validation with Zod
// ============================================================================

import { z } from "zod";

// ----------------------------------------------------------------------------
// Common Schemas
// ----------------------------------------------------------------------------

export const geoLocationSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  altitude: z.number().optional(),
});

export const paginationParamsSchema = z.object({
  page: z.number().int().positive().optional(),
  pageSize: z.number().int().positive().max(100).optional(),
});

// ----------------------------------------------------------------------------
// Auth Schemas
// ----------------------------------------------------------------------------

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  rememberMe: z.boolean().optional(),
});

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
  organizationName: z.string().min(2).optional(),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
      .regex(/[a-z]/, "Password must contain at least one lowercase letter")
      .regex(/[0-9]/, "Password must contain at least one number"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "New password must be different from current password",
    path: ["newPassword"],
  });

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, "Reset token is required"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
      .regex(/[a-z]/, "Password must contain at least one lowercase letter")
      .regex(/[0-9]/, "Password must contain at least one number"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

// ----------------------------------------------------------------------------
// Vehicle Schemas
// ----------------------------------------------------------------------------

export const fuelTypeSchema = z.enum(["petrol", "diesel", "electric", "hybrid"]);
export const vehicleStatusSchema = z.enum(["active", "inactive", "maintenance", "decommissioned"]);

// Helper to preprocess NaN values to undefined for optional number fields
const optionalNumber = (schema: z.ZodNumber) => z.preprocess((val) => {
  if (typeof val === "number" && isNaN(val)) return undefined;
  return val;
}, schema.optional());

export const createVehicleSchema = z.object({
  licensePlate: z
    .string()
    .min(1, "License plate is required")
    .max(20, "License plate must not exceed 20 characters"),
  make: z.string().min(1, "Make is required").max(50, "Make must not exceed 50 characters"),
  model: z.string().min(1, "Model is required").max(50, "Model must not exceed 50 characters"),
  vehicleType: z.string().min(1, "Vehicle type is required"),
  maxWeightKg: z.number().positive("Max weight must be positive"),
  maxVolumeM3: z.number().positive("Max volume must be positive"),
  companyId: z.string().uuid("Invalid company ID"),
  year: optionalNumber(z
    .number()
    .int()
    .min(1900, "Year must be 1900 or later")
    .max(2050, "Year must be before 2050")),
  vin: z
    .string()
    .regex(/^[A-HJ-NPR-Z0-9]{17}$/, "VIN must be exactly 17 valid characters (no I, O, or Q)")
    .length(17, "VIN must be exactly 17 characters")
    .optional()
    .or(z.literal("")),
  fuelType: z.string().max(20, "Fuel type must not exceed 20 characters").optional(),
  fuelCapacity: optionalNumber(z.number().min(0, "Fuel capacity must be positive")),
  externalLengthCm: optionalNumber(z.number().min(0, "External length must be positive")),
  externalWidthCm: optionalNumber(z.number().min(0, "External width must be positive")),
  externalHeightCm: optionalNumber(z.number().min(0, "External height must be positive")),
  grossVehicleWeightKg: optionalNumber(z.number().min(0, "Gross vehicle weight must be positive")),
  payloadCapacityKg: optionalNumber(z.number().min(0, "Payload capacity must be positive")),
  axleCount: optionalNumber(z.number().int().min(1, "Axle count must be at least 1").max(10, "Axle count must not exceed 10")),
  emissionClass: z.string().max(20, "Emission class must not exceed 20 characters").optional(),
  tollClass: z.string().max(30, "Toll class must not exceed 30 characters").optional(),
  isAdrCapable: z.boolean().optional(),
  hasTailLift: z.boolean().optional(),
  hasRefrigeration: z.boolean().optional(),
  palletCapacity: optionalNumber(z.number().int().min(0, "Pallet capacity cannot be negative")),
  loadingMeters: optionalNumber(z.number().min(0, "Loading meters must be positive")),
  loadingSide: z.string().max(30, "Loading side must not exceed 30 characters").optional(),
  couplingType: z.string().max(30, "Coupling type must not exceed 30 characters").optional(),
  mileage: optionalNumber(z.number().int().min(0, "Mileage cannot be negative")),
  insuranceExpiry: z.string().optional(),
  inspectionExpiry: z.string().optional(),
  status: z.enum(["ACTIVE", "INACTIVE", "MAINTENANCE", "OUT_OF_SERVICE"]).optional(),
  isActive: z.boolean().optional(),
  depotId: z.string().uuid("Invalid depot ID").optional(),
  specialNotes: z.string().max(2000, "Special notes must not exceed 2000 characters").optional(),
  externalVehicleId: z.string().max(100, "External vehicle ID must not exceed 100 characters").optional(),
  driverNotes: z.string().max(1000, "Driver notes must not exceed 1000 characters").optional(),
});

export const updateVehicleSchema = z.object({
  licensePlate: z
    .string()
    .min(2, "Registration number must be at least 2 characters")
    .max(20, "Registration number must be at most 20 characters")
    .optional(),
  make: z.string().min(2, "Make must be at least 2 characters").optional(),
  model: z.string().min(1, "Model is required").optional(),
  year: z
    .number()
    .int()
    .min(1900, "Year must be 1900 or later")
    .max(new Date().getFullYear() + 1, "Year cannot be in the future")
    .optional(),
  vin: z
    .string()
    .length(17, "VIN must be exactly 17 characters")
    .regex(/^[A-HJ-NPR-Z0-9]{17}$/, "Invalid VIN format")
    .optional(),
  fuelType: fuelTypeSchema.optional(),
  status: vehicleStatusSchema.optional(),
  odometer: z.number().nonnegative("Odometer cannot be negative").optional(),
});

export const vehicleFiltersSchema = paginationParamsSchema.extend({
  status: vehicleStatusSchema.optional(),
  fuelType: fuelTypeSchema.optional(),
  search: z.string().optional(),
});

// ----------------------------------------------------------------------------
// Driver Schemas
// ----------------------------------------------------------------------------

export const driverStatusSchema = z.enum(["available", "on_duty", "off_duty", "inactive"]);

export const createDriverSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z
    .string()
    .regex(/^\+?[1-9]\d{1,14}$/, "Invalid phone number format")
    .min(10, "Phone number must be at least 10 characters"),
  licenseNumber: z.string().min(5, "License number must be at least 5 characters"),
  licenseExpiry: z.string().refine(
    (date) => {
      const expiryDate = new Date(date);
      const today = new Date();
      return expiryDate > today;
    },
    { message: "License expiry date must be in the future" }
  ),
});

export const updateDriverSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").optional(),
  email: z.string().email("Invalid email address").optional(),
  phone: z
    .string()
    .regex(/^\+?[1-9]\d{1,14}$/, "Invalid phone number format")
    .min(10, "Phone number must be at least 10 characters")
    .optional(),
  licenseNumber: z.string().min(5, "License number must be at least 5 characters").optional(),
  licenseExpiry: z
    .string()
    .refine(
      (date) => {
        const expiryDate = new Date(date);
        const today = new Date();
        return expiryDate > today;
      },
      { message: "License expiry date must be in the future" }
    )
    .optional(),
  status: driverStatusSchema.optional(),
});

export const driverFiltersSchema = paginationParamsSchema.extend({
  status: driverStatusSchema.optional(),
  search: z.string().optional(),
});

// ----------------------------------------------------------------------------
// Route Schemas
// ----------------------------------------------------------------------------

export const waypointTypeSchema = z.enum(["pickup", "delivery", "stop"]);
export const routeStatusSchema = z.enum(["planned", "in_progress", "completed", "cancelled"]);

export const waypointSchema = z.object({
  location: geoLocationSchema,
  address: z.string().min(5, "Address must be at least 5 characters"),
  type: waypointTypeSchema,
  notes: z.string().optional(),
});

export const createRouteSchema = z.object({
  name: z.string().min(3, "Route name must be at least 3 characters"),
  vehicleId: z.string().uuid("Invalid vehicle ID").optional(),
  driverId: z.string().uuid("Invalid driver ID").optional(),
  waypoints: z
    .array(waypointSchema)
    .min(2, "Route must have at least 2 waypoints")
    .max(50, "Route cannot have more than 50 waypoints"),
});

export const optimizeRouteSchema = z.object({
  waypoints: z
    .array(waypointSchema)
    .min(2, "Route must have at least 2 waypoints")
    .max(50, "Route cannot have more than 50 waypoints"),
  vehicleId: z.string().uuid("Invalid vehicle ID").optional(),
  startLocation: geoLocationSchema.optional(),
});

export const routeFiltersSchema = paginationParamsSchema.extend({
  status: routeStatusSchema.optional(),
  vehicleId: z.string().uuid().optional(),
  driverId: z.string().uuid().optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
});

// ----------------------------------------------------------------------------
// Analytics Schemas
// ----------------------------------------------------------------------------

export const analyticsDateRangeSchema = z.object({
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
});

// ----------------------------------------------------------------------------
// Organization Schemas
// ----------------------------------------------------------------------------

export const updateOrganizationSchema = z.object({
  name: z.string().min(2, "Organization name must be at least 2 characters").optional(),
  logo: z.string().url("Invalid logo URL").optional(),
  address: z.string().min(5, "Address must be at least 5 characters").optional(),
  phone: z
    .string()
    .regex(/^\+?[1-9]\d{1,14}$/, "Invalid phone number format")
    .optional(),
  email: z.string().email("Invalid email address").optional(),
});

// ----------------------------------------------------------------------------
// User Preferences Schemas
// ----------------------------------------------------------------------------

export const userPreferencesSchema = z.object({
  theme: z.enum(["light", "dark", "system"]).optional(),
  language: z.string().min(2).max(5).optional(),
  timezone: z.string().optional(),
  notifications: z
    .object({
      email: z.boolean().optional(),
      push: z.boolean().optional(),
      sms: z.boolean().optional(),
    })
    .optional(),
  dashboard: z
    .object({
      defaultView: z.enum(["grid", "list"]).optional(),
      refreshInterval: z.number().int().positive().optional(),
    })
    .optional(),
});

// ----------------------------------------------------------------------------
// Type Inference Exports
// ----------------------------------------------------------------------------

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type CreateVehicleInput = z.infer<typeof createVehicleSchema>;
export type UpdateVehicleInput = z.infer<typeof updateVehicleSchema>;
export type VehicleFiltersInput = z.infer<typeof vehicleFiltersSchema>;
export type CreateDriverInput = z.infer<typeof createDriverSchema>;
export type UpdateDriverInput = z.infer<typeof updateDriverSchema>;
export type DriverFiltersInput = z.infer<typeof driverFiltersSchema>;
export type CreateRouteInput = z.infer<typeof createRouteSchema>;
export type OptimizeRouteInput = z.infer<typeof optimizeRouteSchema>;
export type RouteFiltersInput = z.infer<typeof routeFiltersSchema>;
export type AnalyticsDateRangeInput = z.infer<typeof analyticsDateRangeSchema>;
export type UpdateOrganizationInput = z.infer<typeof updateOrganizationSchema>;
export type UserPreferencesInput = z.infer<typeof userPreferencesSchema>;

// ----------------------------------------------------------------------------
// Trailer Schemas
// ----------------------------------------------------------------------------

export const trailerTypeSchema = z.enum([
  "SEMI_TRAILER",
  "FULL_TRAILER",
  "CENTER_AXLE_TRAILER",
  "CURTAINSIDER",
  "BOX_TRAILER",
  "FLATBED",
  "REFRIGERATED",
  "TANKER",
  "SILO_TRAILER",
  "LOW_LOADER",
  "CONTAINER_CHASSIS",
  "SWAP_BODY_TRAILER",
  "MEGA_TRAILER",
  "DOUBLE_DECK",
  "WALKING_FLOOR",
]);

export const trailerStatusSchema = z.enum(["AVAILABLE", "IN_USE", "MAINTENANCE", "OUT_OF_SERVICE"]);

export const couplingTypeSchema = z.enum([
  "FIFTH_WHEEL",
  "BALL_HITCH",
  "DRAWBAR",
  "PINTLE_HOOK",
  "AUTOMATIC_COUPLING",
]);

export const createTrailerSchema = z.object({
  // REQUIRED fields
  licensePlate: z
    .string()
    .min(1, "License plate is required")
    .max(20, "License plate must not exceed 20 characters"),
  trailerType: trailerTypeSchema,
  maxWeightKg: z
    .number()
    .min(100, "Max weight must be at least 100 kg")
    .max(50000, "Max weight must not exceed 50,000 kg"),

  // OPTIONAL fields
  maxVolumeM3: z
    .number()
    .min(0, "Max volume must be positive")
    .max(200, "Max volume must not exceed 200 m³")
    .optional()
    .nullable(),
  innerLengthCm: z
    .number()
    .int()
    .min(100, "Inner length must be at least 100 cm")
    .max(2000, "Inner length must not exceed 2000 cm")
    .optional(),
  innerWidthCm: z
    .number()
    .int()
    .min(100, "Inner width must be at least 100 cm")
    .max(300, "Inner width must not exceed 300 cm")
    .optional(),
  innerHeightCm: z
    .number()
    .int()
    .min(100, "Inner height must be at least 100 cm")
    .max(400, "Inner height must not exceed 400 cm")
    .optional(),
  couplingType: couplingTypeSchema.optional().nullable(),
  axleCount: z
    .number()
    .int()
    .min(1, "Axle count must be at least 1")
    .max(5, "Axle count must not exceed 5")
    .optional(),
  axleConfiguration: z.string().max(50, "Axle configuration must not exceed 50 characters").optional(),
  manufacturer: z.string().max(50, "Manufacturer must not exceed 50 characters").optional(),
  model: z.string().max(50, "Model must not exceed 50 characters").optional(),
  yearOfManufacture: z
    .number()
    .int()
    .min(1980, "Year must be 1980 or later")
    .max(new Date().getFullYear() + 1, "Year cannot be in the future")
    .optional(),
  vin: z
    .string()
    .regex(/^[A-HJ-NPR-Z0-9]{17}$/, "VIN must be exactly 17 valid characters (no I, O, or Q)")
    .length(17, "VIN must be exactly 17 characters")
    .optional()
    .or(z.literal("")),
  companyId: z.string().uuid("Invalid company ID").optional(),
  depotId: z.string().uuid("Invalid depot ID").optional().nullable(),
  registrationExpiry: z.string().optional().nullable(),
  technicalInspectionExpiry: z.string().optional().nullable(),
  notes: z.string().max(2000, "Notes must not exceed 2000 characters").optional(),
  externalTrailerId: z.string().max(100, "External trailer ID must not exceed 100 characters").optional(),

  // Specifications (nested object)
  specifications: z
    .object({
      // Temperature Control
      hasRefrigeration: z.boolean().optional(),
      minTemperatureCelsius: z.number().min(-50).max(30).optional(),
      maxTemperatureCelsius: z.number().min(-30).max(50).optional(),
      refrigerationUnitModel: z.string().max(50).optional(),
      multiTemperatureZones: z.number().int().min(1).max(5).optional(),
      atpCertification: z.string().max(20).optional(),
      atpExpiryDate: z.string().optional(),

      // Loading Equipment
      hasTailLift: z.boolean().optional(),
      tailLiftCapacityKg: z.number().min(0).max(3000).optional(),
      hasSideLoading: z.boolean().optional(),
      sideLoadingDoorsCount: z.number().int().min(0).max(10).optional(),
      hasRearDoors: z.boolean().optional(),
      rearDoorType: z.enum(["SWING", "ROLL_UP", "BARN"]).optional(),
      loadingDockHeightCm: z.number().int().min(0).max(200).optional(),
      floorType: z.enum(["WOOD", "STEEL", "ALUMINUM", "COMPOSITE"]).optional(),

      // Certifications
      isHazmatCertified: z.boolean().optional(),
      hazmatClasses: z.array(z.string()).optional(),
      isFoodGrade: z.boolean().optional(),
      haccpCertified: z.boolean().optional(),
      isPharmaCertified: z.boolean().optional(),
      gdpCompliant: z.boolean().optional(),

      // Security & Tracking
      hasGpsTracking: z.boolean().optional(),
      hasTelematics: z.boolean().optional(),
      hasSecuritySeals: z.boolean().optional(),
      hasCargoSensors: z.boolean().optional(),
      hasTemperatureLogging: z.boolean().optional(),
      hasDoorSensors: z.boolean().optional(),

      // Cargo Securing
      lashingRingsCount: z.number().int().min(0).max(100).optional(),
      hasLashingRails: z.boolean().optional(),
      hasCertifiedLoadBars: z.boolean().optional(),
      hasAntiSlipMats: z.boolean().optional(),
      cargoNetsCount: z.number().int().min(0).max(20).optional(),

      // Operational
      maxSpeedKmh: z.number().int().min(0).max(200).optional(),
      tareWeightKg: z.number().min(0).max(20000).optional(),
      requiresSpecialPermit: z.boolean().optional(),
      permitType: z.string().max(50).optional(),

      // Custom
      additionalFeatures: z.record(z.string()).optional(),
      notes: z.string().max(1000).optional(),
    })
    .optional(),
});

export const updateTrailerSchema = createTrailerSchema
  .partial()
  .extend({
    status: trailerStatusSchema.optional(),
    isActive: z.boolean().optional(),
  });

export const trailerFiltersSchema = paginationParamsSchema.extend({
  licensePlate: z.string().optional(),
  trailerTypes: z.array(trailerTypeSchema).optional(),
  couplingTypes: z.array(couplingTypeSchema).optional(),
  statuses: z.array(trailerStatusSchema).optional(),
  depotId: z.string().uuid().optional(),
  minWeightCapacityKg: z.number().optional(),
  maxWeightCapacityKg: z.number().optional(),
  minVolumeM3: z.number().optional(),
  maxVolumeM3: z.number().optional(),
  hasRefrigeration: z.boolean().optional(),
  isHazmatCertified: z.boolean().optional(),
  isFoodGrade: z.boolean().optional(),
  isAvailable: z.boolean().optional(),
  isCoupled: z.boolean().optional(),
  manufacturer: z.string().optional(),
  yearFrom: z.number().int().optional(),
  yearTo: z.number().int().optional(),
  search: z.string().optional(),
});

export type CreateTrailerInput = z.infer<typeof createTrailerSchema>;
export type UpdateTrailerInput = z.infer<typeof updateTrailerSchema>;
export type TrailerFiltersInput = z.infer<typeof trailerFiltersSchema>;
