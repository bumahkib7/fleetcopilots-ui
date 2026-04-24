// ============================================================================
// Vehicle Marker - Animated vehicle position marker for map
// ============================================================================

"use client";

import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import { createVehicleMarkerElement, geoLocationToLngLat } from "@/lib/map/mapbox-client";
import type { VehiclePosition } from "@/lib/websocket/use-gps-stream";

// ----------------------------------------------------------------------------
// Props
// ----------------------------------------------------------------------------

export interface VehicleMarkerProps {
  map: mapboxgl.Map | null;
  vehicle: VehiclePosition;
  onClick?: (vehicleId: string) => void;
  showLabel?: boolean;
}

// ----------------------------------------------------------------------------
// Component
// ----------------------------------------------------------------------------

export function VehicleMarker({ map, vehicle, onClick, showLabel = true }: VehicleMarkerProps) {
  const markerRef = useRef<mapboxgl.Marker | null>(null);
  const elementRef = useRef<HTMLDivElement | null>(null);

  // Create marker
  useEffect(() => {
    if (!map) return;

    const element = createVehicleMarkerElement({
      status: vehicle.status || "active",
      heading: vehicle.heading,
      label: showLabel ? vehicle.vehicleId : "",
    });

    elementRef.current = element;

    const marker = new mapboxgl.Marker({
      element,
      anchor: "center",
    })
      .setLngLat(geoLocationToLngLat(vehicle.location))
      .addTo(map);

    // Add click handler
    if (onClick) {
      element.addEventListener("click", () => onClick(vehicle.vehicleId));
    }

    markerRef.current = marker;

    return () => {
      marker.remove();
    };
  }, [map]); // Only recreate if map changes

  // Update marker position and rotation with animation
  useEffect(() => {
    if (!markerRef.current || !elementRef.current) return;

    // Animate position change
    markerRef.current.setLngLat(geoLocationToLngLat(vehicle.location));

    // Animate heading change
    if (elementRef.current) {
      elementRef.current.style.transform = `rotate(${vehicle.heading}deg)`;
    }

    // Update status color
    const colors = {
      active: "#10b981",
      delayed: "#f59e0b",
      failed: "#ef4444",
    };
    if (elementRef.current) {
      elementRef.current.style.backgroundColor = colors[vehicle.status || "active"];
    }
  }, [vehicle.location, vehicle.heading, vehicle.status]);

  return null;
}
