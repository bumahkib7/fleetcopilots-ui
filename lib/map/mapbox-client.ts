// ============================================================================
// Mapbox Client - Map utilities and helpers
// ============================================================================

import mapboxgl from "mapbox-gl";
import type { GeoLocation } from "@/types/api";

// ----------------------------------------------------------------------------
// Configuration
// ----------------------------------------------------------------------------

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || "";

if (!MAPBOX_TOKEN && typeof window !== "undefined") {
  console.warn("[Mapbox] No NEXT_PUBLIC_MAPBOX_TOKEN found in environment");
}

// Initialize Mapbox access token
if (typeof window !== "undefined" && MAPBOX_TOKEN) {
  mapboxgl.accessToken = MAPBOX_TOKEN;
}

// ----------------------------------------------------------------------------
// Map Styles
// ----------------------------------------------------------------------------

export const MapStyles = {
  STREETS: "mapbox://styles/mapbox/streets-v12",
  OUTDOORS: "mapbox://styles/mapbox/outdoors-v12",
  LIGHT: "mapbox://styles/mapbox/light-v11",
  DARK: "mapbox://styles/mapbox/dark-v11",
  SATELLITE: "mapbox://styles/mapbox/satellite-v9",
  SATELLITE_STREETS: "mapbox://styles/mapbox/satellite-streets-v12",
  NAVIGATION_DAY: "mapbox://styles/mapbox/navigation-day-v1",
  NAVIGATION_NIGHT: "mapbox://styles/mapbox/navigation-night-v1",
} as const;

export type MapStyle = (typeof MapStyles)[keyof typeof MapStyles];

// ----------------------------------------------------------------------------
// Default Configuration
// ----------------------------------------------------------------------------

export const DEFAULT_MAP_CONFIG = {
  style: MapStyles.STREETS,
  center: [13.405, 52.52] as [number, number], // Berlin, Germany
  zoom: 12,
  pitch: 0,
  bearing: 0,
} as const;

// ----------------------------------------------------------------------------
// Utilities
// ----------------------------------------------------------------------------

/**
 * Convert GeoLocation to Mapbox LngLat tuple
 */
export function geoLocationToLngLat(location: GeoLocation): [number, number] {
  return [location.longitude, location.latitude];
}

/**
 * Convert Mapbox LngLat to GeoLocation
 */
export function lngLatToGeoLocation(lngLat: mapboxgl.LngLat): GeoLocation {
  return {
    latitude: lngLat.lat,
    longitude: lngLat.lng,
  };
}

/**
 * Calculate bounds from array of locations
 */
export function calculateBounds(locations: GeoLocation[]): mapboxgl.LngLatBounds | null {
  if (locations.length === 0) return null;

  const bounds = new mapboxgl.LngLatBounds();
  locations.forEach((loc) => {
    bounds.extend(geoLocationToLngLat(loc));
  });

  return bounds;
}

/**
 * Calculate distance between two locations in kilometers
 */
export function calculateDistance(from: GeoLocation, to: GeoLocation): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(to.latitude - from.latitude);
  const dLon = toRad(to.longitude - from.longitude);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(from.latitude)) *
      Math.cos(toRad(to.latitude)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * Interpolate between two positions for smooth animation
 */
export function interpolatePosition(
  from: GeoLocation,
  to: GeoLocation,
  progress: number
): GeoLocation {
  return {
    latitude: from.latitude + (to.latitude - from.latitude) * progress,
    longitude: from.longitude + (to.longitude - from.longitude) * progress,
  };
}

/**
 * Interpolate heading for smooth rotation
 */
export function interpolateHeading(from: number, to: number, progress: number): number {
  // Handle wrap-around (e.g., 350° to 10°)
  let diff = to - from;
  if (diff > 180) diff -= 360;
  if (diff < -180) diff += 360;

  let result = from + diff * progress;
  if (result < 0) result += 360;
  if (result >= 360) result -= 360;

  return result;
}

/**
 * Create vehicle marker element
 */
export function createVehicleMarkerElement(options: {
  status: "active" | "delayed" | "failed";
  heading: number;
  label?: string;
}): HTMLDivElement {
  const el = document.createElement("div");
  el.className = "vehicle-marker";
  el.style.width = "32px";
  el.style.height = "32px";
  el.style.borderRadius = "50%";
  el.style.display = "flex";
  el.style.alignItems = "center";
  el.style.justifyContent = "center";
  el.style.cursor = "pointer";
  el.style.transition = "all 0.3s ease";
  el.style.transform = `rotate(${options.heading}deg)`;

  // Color based on status
  const colors = {
    active: "#10b981", // green
    delayed: "#f59e0b", // amber
    failed: "#ef4444", // red
  };

  el.style.backgroundColor = colors[options.status];
  el.style.border = "3px solid white";
  el.style.boxShadow = "0 2px 8px rgba(0,0,0,0.3)";

  // Add arrow icon
  el.innerHTML = `
    <svg width="16" height="16" viewBox="0 0 16 16" fill="white">
      <path d="M8 2L12 14L8 11L4 14L8 2Z"/>
    </svg>
  `;

  if (options.label) {
    const label = document.createElement("div");
    label.textContent = options.label;
    label.style.position = "absolute";
    label.style.top = "-24px";
    label.style.left = "50%";
    label.style.transform = "translateX(-50%)";
    label.style.backgroundColor = "white";
    label.style.padding = "2px 6px";
    label.style.borderRadius = "4px";
    label.style.fontSize = "12px";
    label.style.fontWeight = "bold";
    label.style.whiteSpace = "nowrap";
    label.style.boxShadow = "0 1px 4px rgba(0,0,0,0.2)";
    el.appendChild(label);
  }

  return el;
}

/**
 * Create waypoint marker element
 */
export function createWaypointMarkerElement(options: {
  type: "pickup" | "delivery" | "stop";
  sequence: number;
  completed?: boolean;
}): HTMLDivElement {
  const el = document.createElement("div");
  el.className = "waypoint-marker";
  el.style.width = "28px";
  el.style.height = "28px";
  el.style.borderRadius = "50%";
  el.style.display = "flex";
  el.style.alignItems = "center";
  el.style.justifyContent = "center";
  el.style.cursor = "pointer";
  el.style.fontSize = "14px";
  el.style.fontWeight = "bold";
  el.style.border = "2px solid white";
  el.style.boxShadow = "0 2px 6px rgba(0,0,0,0.3)";

  // Color based on type
  const colors = {
    pickup: "#3b82f6", // blue
    delivery: "#8b5cf6", // purple
    stop: "#6b7280", // gray
  };

  el.style.backgroundColor = options.completed ? "#10b981" : colors[options.type];
  el.style.color = "white";
  el.textContent = options.sequence.toString();

  return el;
}

// Export mapboxgl for direct use
export { mapboxgl };
