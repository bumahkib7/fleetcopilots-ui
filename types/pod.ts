// ============================================================================
// Proof of Delivery (POD) Types
// ============================================================================

import type { GeoLocation } from "./api";

// Re-export GeoLocation for convenience
export type { GeoLocation } from "./api";

// ----------------------------------------------------------------------------
// POD Data Types
// ----------------------------------------------------------------------------

export interface PodData {
  deliveryId: string;
  photo: string; // Base64 encoded image
  signature: string; // Base64 encoded signature image
  recipientName: string;
  recipientRelation?: RecipientRelation;
  notes?: string;
  gpsLocation: GeoLocation;
  timestamp: string;
}

export type RecipientRelation =
  | "customer"
  | "authorized_person"
  | "neighbor"
  | "reception"
  | "other";

// ----------------------------------------------------------------------------
// POD Wizard State
// ----------------------------------------------------------------------------

export type PodStep = "photo" | "signature" | "recipient";

export interface PodWizardState {
  currentStep: PodStep;
  photo: string | null;
  signature: string | null;
  recipientName: string;
  recipientRelation: RecipientRelation | null;
  notes: string;
  gpsLocation: GeoLocation | null;
}

// ----------------------------------------------------------------------------
// POD Submission Types
// ----------------------------------------------------------------------------

export interface PodSubmitRequest {
  deliveryId: string;
  photo: string; // Base64
  signature: string; // Base64
  recipientName: string;
  recipientRelation?: RecipientRelation | undefined;
  notes?: string | undefined;
  latitude: number;
  longitude: number;
  timestamp: string;
}

export interface PodSubmitResponse {
  id: string;
  deliveryId: string;
  status: "submitted" | "processing" | "completed";
  photoUrl?: string;
  signatureUrl?: string;
  submittedAt: string;
}

// ----------------------------------------------------------------------------
// Offline Queue Types
// ----------------------------------------------------------------------------

export interface QueuedPod {
  id: string; // Local UUID for tracking
  data: PodSubmitRequest;
  attempts: number;
  createdAt: string;
  lastAttempt?: string | undefined;
  error?: string | undefined;
}

export interface PodQueueStats {
  pending: number;
  processing: number;
  failed: number;
  lastSync?: string | undefined;
}

// ----------------------------------------------------------------------------
// Camera/Photo Types
// ----------------------------------------------------------------------------

export interface PhotoCaptureOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number; // 0-1
  format?: "image/jpeg" | "image/png" | "image/webp";
}

export interface PhotoMetadata {
  width: number;
  height: number;
  size: number; // bytes
  timestamp: string;
}

// ----------------------------------------------------------------------------
// Signature Types
// ----------------------------------------------------------------------------

export interface SignatureOptions {
  penColor?: string;
  backgroundColor?: string;
  minWidth?: number;
  maxWidth?: number;
  throttle?: number;
}

export interface SignatureMetadata {
  width: number;
  height: number;
  pointCount: number;
  timestamp: string;
}
