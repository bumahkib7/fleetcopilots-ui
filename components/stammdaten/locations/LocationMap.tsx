// ============================================================================
// LocationMap - Mapbox map for location display and editing
// ============================================================================

"use client";

import { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import { Loader2 } from "lucide-react";
import "mapbox-gl/dist/mapbox-gl.css";
import { useTranslations } from "next-intl";

// ----------------------------------------------------------------------------
// LocationMap Component
// ----------------------------------------------------------------------------

interface LocationMapProps {
  latitude?: number;
  longitude?: number;
  address?: string;
  locationName?: string;
  onCoordinatesChange?: (lat: number, lng: number) => void;
  draggable?: boolean;
  height?: string;
  locale?: "de" | "en";
}

export function LocationMap({
  latitude,
  longitude,
  address,
  locationName,
  onCoordinatesChange,
  draggable = false,
  height = "400px",
  locale = "de",
}: LocationMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const marker = useRef<mapboxgl.Marker | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const t = useTranslations("stammdaten.locations");

  // Default center (Germany)
  const defaultCenter: [number, number] = [10.4515, 51.1657];
  const center: [number, number] =
    longitude !== undefined &&
    latitude !== undefined &&
    !isNaN(longitude) &&
    !isNaN(latitude) &&
    isFinite(longitude) &&
    isFinite(latitude)
      ? [longitude, latitude]
      : defaultCenter;

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    const mapboxToken = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;
    if (!mapboxToken) {
      console.error("Mapbox token not configured");
      return;
    }

    mapboxgl.accessToken = mapboxToken;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: center,
      zoom: longitude !== undefined && latitude !== undefined ? 14 : 6,
    });

    map.current.on("load", () => {
      setMapLoaded(true);
    });

    map.current.addControl(new mapboxgl.NavigationControl(), "top-right");

    return () => {
      marker.current?.remove();
      marker.current = null;
      map.current?.remove();
      map.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Update marker when coordinates change
  useEffect(() => {
    if (!map.current || !mapLoaded) return;
    if (
      latitude === undefined ||
      longitude === undefined ||
      isNaN(latitude) ||
      isNaN(longitude) ||
      !isFinite(latitude) ||
      !isFinite(longitude)
    ) {
      marker.current?.remove();
      marker.current = null;
      return;
    }

    // Remove old marker
    if (marker.current) {
      marker.current.remove();
    }

    // Create marker element
    const el = document.createElement("div");
    el.style.cssText = `
      width: 40px;
      height: 40px;
      background-color: #3b82f6;
      border: 3px solid white;
      border-radius: 50%;
      cursor: ${draggable ? "grab" : "pointer"};
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
    `;
    el.innerHTML = `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
      </svg>
    `;

    // Create marker
    const newMarker = new mapboxgl.Marker({
      element: el,
      draggable: draggable,
    })
      .setLngLat([longitude, latitude])
      .addTo(map.current);

    // Add popup
    const popupContent = `
      <div class="p-2">
        ${locationName ? `<div class="font-semibold">${locationName}</div>` : ""}
        ${address ? `<div class="text-sm text-gray-600">${address}</div>` : ""}
        <div class="text-xs text-gray-500 mt-1">
          ${latitude.toFixed(6)}, ${longitude.toFixed(6)}
        </div>
        ${draggable ? `<div class="text-xs text-gray-500 mt-1">${t.dragHint}</div>` : ""}
      </div>
    `;

    newMarker.setPopup(new mapboxgl.Popup({ offset: 25 }).setHTML(popupContent));

    // Handle drag events
    if (draggable && onCoordinatesChange) {
      newMarker.on("dragend", () => {
        const lngLat = newMarker.getLngLat();
        onCoordinatesChange(lngLat.lat, lngLat.lng);

        // Update popup
        const popup = newMarker.getPopup();
        if (popup) {
          popup.setHTML(
            `
          <div class="p-2">
            ${locationName ? `<div class="font-semibold">${locationName}</div>` : ""}
            ${address ? `<div class="text-sm text-gray-600">${address}</div>` : ""}
            <div class="text-xs text-gray-500 mt-1">
              ${lngLat.lat.toFixed(6)}, ${lngLat.lng.toFixed(6)}
            </div>
            <div class="text-xs text-gray-500 mt-1">${t.dragHint}</div>
          </div>
        `
          );
        }
      });
    }

    marker.current = newMarker;

    // Center map on marker
    map.current.flyTo({
      center: [longitude, latitude],
      zoom: 14,
      essential: true,
    });
  }, [latitude, longitude, mapLoaded, address, locationName, draggable, onCoordinatesChange, t]);

  return (
    <div className="relative w-full bg-muted/20 rounded-lg overflow-hidden" style={{ height }}>
      {!mapLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/50 backdrop-blur-sm z-10">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>{t.loadingMap}</span>
          </div>
        </div>
      )}
      <div ref={mapContainer} className="h-full w-full" />
    </div>
  );
}
