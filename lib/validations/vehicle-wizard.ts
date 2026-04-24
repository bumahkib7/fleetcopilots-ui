// ============================================================================
// Vehicle Form Wizard Validation Schemas - Step-by-step validation
// ============================================================================

import { z } from "zod";

// ----------------------------------------------------------------------------
// Step 1: Basic Information
// ----------------------------------------------------------------------------

export const basicInfoSchema = z.object({
  licensePlate: z
    .string()
    .min(1, "Kennzeichen ist erforderlich")
    .max(20, "Kennzeichen darf nicht länger als 20 Zeichen sein"),
  make: z
    .string()
    .min(1, "Hersteller ist erforderlich")
    .max(50, "Hersteller darf nicht länger als 50 Zeichen sein"),
  model: z
    .string()
    .min(1, "Modell ist erforderlich")
    .max(50, "Modell darf nicht länger als 50 Zeichen sein"),
  year: z
    .number()
    .int()
    .min(1900, "Jahr muss 1900 oder später sein")
    .max(2050, "Jahr muss vor 2050 sein")
    .optional(),
  vin: z
    .string()
    .regex(
      /^[A-HJ-NPR-Z0-9]{17}$/,
      "FIN muss genau 17 gültige Zeichen enthalten (kein I, O oder Q)"
    )
    .length(17, "FIN muss genau 17 Zeichen lang sein")
    .optional()
    .or(z.literal("")),
  vehicleType: z.string().min(1, "Fahrzeugtyp ist erforderlich"),
});

// ----------------------------------------------------------------------------
// Step 2: Capacity & Specifications
// ----------------------------------------------------------------------------

export const capacitySchema = z.object({
  maxWeightKg: z
    .number()
    .positive("Maximales Gewicht muss positiv sein")
    .min(1, "Maximales Gewicht ist erforderlich"),
  maxVolumeM3: z
    .number()
    .positive("Maximales Volumen muss positiv sein")
    .min(0.1, "Maximales Volumen ist erforderlich"),
  palletCapacity: z
    .number()
    .int()
    .min(0, "Palettenkapazität kann nicht negativ sein")
    .optional(),
  loadingMeters: z
    .number()
    .min(0, "Lademeter muss positiv sein")
    .optional(),
  externalLengthCm: z
    .number()
    .min(0, "Externe Länge muss positiv sein")
    .optional(),
  externalWidthCm: z
    .number()
    .min(0, "Externe Breite muss positiv sein")
    .optional(),
  externalHeightCm: z
    .number()
    .min(0, "Externe Höhe muss positiv sein")
    .optional(),
  grossVehicleWeightKg: z
    .number()
    .min(0, "Gesamtgewicht des Fahrzeugs muss positiv sein")
    .optional(),
  payloadCapacityKg: z
    .number()
    .min(0, "Nutzlastkapazität muss positiv sein")
    .optional(),
});

// ----------------------------------------------------------------------------
// Step 3: Optional Details
// ----------------------------------------------------------------------------

export const optionalDetailsSchema = z.object({
  fuelType: z.string().max(20, "Kraftstoffart darf nicht länger als 20 Zeichen sein").optional(),
  emissionClass: z.string().max(20, "Emissionsklasse darf nicht länger als 20 Zeichen sein").optional(),
  axleCount: z
    .number()
    .int()
    .min(1, "Achsenzahl muss mindestens 1 sein")
    .max(10, "Achsenzahl darf nicht mehr als 10 sein")
    .optional(),
  isAdrCapable: z.boolean().optional(),
  hasTailLift: z.boolean().optional(),
  hasRefrigeration: z.boolean().optional(),
  loadingSide: z.string().max(30, "Ladeseite darf nicht länger als 30 Zeichen sein").optional(),
  couplingType: z.string().max(30, "Kupplungstyp darf nicht länger als 30 Zeichen sein").optional(),
  tollClass: z.string().max(30, "Mautklasse darf nicht länger als 30 Zeichen sein").optional(),
});

// ----------------------------------------------------------------------------
// Step 4: Dates & Notes
// ----------------------------------------------------------------------------

export const datesNotesSchema = z.object({
  insuranceExpiry: z.string().optional(),
  inspectionExpiry: z.string().optional(),
  mileage: z.number().int().min(0, "Kilometerstand kann nicht negativ sein").optional(),
  specialNotes: z
    .string()
    .max(2000, "Besondere Hinweise dürfen nicht länger als 2000 Zeichen sein")
    .optional(),
  driverNotes: z
    .string()
    .max(1000, "Fahrerhinweise dürfen nicht länger als 1000 Zeichen sein")
    .optional(),
  externalVehicleId: z
    .string()
    .max(100, "Externe Fahrzeug-ID darf nicht länger als 100 Zeichen sein")
    .optional(),
  depotId: z.string().uuid("Ungültige Depot-ID").optional(),
  status: z.enum(["ACTIVE", "INACTIVE", "MAINTENANCE", "OUT_OF_SERVICE"]).optional(),
  isActive: z.boolean().optional(),
});

// ----------------------------------------------------------------------------
// Complete Wizard Schema (all steps combined)
// ----------------------------------------------------------------------------

export const vehicleWizardSchema = basicInfoSchema
  .merge(capacitySchema)
  .merge(optionalDetailsSchema)
  .merge(datesNotesSchema)
  .extend({
    companyId: z.string().uuid("Ungültige Firmen-ID"),
  });

// ----------------------------------------------------------------------------
// Type Exports
// ----------------------------------------------------------------------------

export type BasicInfoInput = z.infer<typeof basicInfoSchema>;
export type CapacityInput = z.infer<typeof capacitySchema>;
export type OptionalDetailsInput = z.infer<typeof optionalDetailsSchema>;
export type DatesNotesInput = z.infer<typeof datesNotesSchema>;
export type VehicleWizardInput = z.infer<typeof vehicleWizardSchema>;
