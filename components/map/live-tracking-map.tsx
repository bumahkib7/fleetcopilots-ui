// ============================================================================
// Live Tracking Map - Real-time GPS tracking with vehicle markers and routes
// ============================================================================

"use client";

import { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { DEFAULT_MAP_CONFIG, MapStyles, type MapStyle } from "@/lib/map/mapbox-client";
import { useGPSStream } from "@/lib/websocket/use-gps-stream";
import { VehicleMarker } from "./vehicle-marker";
import { RouteOverlay } from "./route-overlay";
import type { Route } from "@/types/api";

// ----------------------------------------------------------------------------
// Props
// ----------------------------------------------------------------------------

export interface LiveTrackingMapProps {
  companyId: string | null;
  routes?: Route[];
  selectedVehicleId?: string | null;
  selectedRouteId?: string | null;
  onVehicleClick?: (vehicleId: string) => void;
  onWaypointClick?: (waypointId: string) => void;
  style?: MapStyle;
  className?: string;
}

// ----------------------------------------------------------------------------
// Component
// ----------------------------------------------------------------------------

export function LiveTrackingMap({
  companyId,
  routes = [],
  selectedVehicleId,
  selectedRouteId,
  onVehicleClick,
  onWaypointClick,
  style = MapStyles.STREETS,
  className = "",
}: LiveTrackingMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  // Subscribe to GPS updates
  const { vehicles, isConnected, error } = useGPSStream(companyId, !!companyId);

  // Initialize map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = new mapboxgl.Map({
      container: mapContainerRef.current,
      ...DEFAULT_MAP_CONFIG,
      style,
    });

    // Add navigation controls
    map.addControl(new mapboxgl.NavigationControl(), "top-right");

    // Add fullscreen control
    map.addControl(new mapboxgl.FullscreenControl(), "top-right");

    // Add scale control
    map.addControl(new mapboxgl.ScaleControl({ unit: "metric" }), "bottom-left");

    map.on("load", () => {
      setMapLoaded(true);
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      setMapLoaded(false);
    };
  }, []); // Only initialize once

  // Get selected route
  const selectedRoute = selectedRouteId
    ? routes.find((r) => r.id === selectedRouteId) || null
    : null;

  // Convert vehicles map to array for rendering
  const vehicleArray = Array.from(vehicles.values());

  return (
    <div className={className + ' relative w-full h-full'}>
      {/* Map container */}
      <div ref={mapContainerRef} className="absolute inset-0" />

      {/* Connection status indicator */}
      <div className="absolute top-4 left-4 z-10 bg-white dark:bg-gray-800 rounded-lg shadow-lg px-3 py-2 text-sm">
        <div className="flex items-center gap-2">
          <div
            className={'w-2 h-2 rounded-full ' + (isConnected ? 'bg-green-500' : 'bg-red-500')}
          />
          <span className="font-medium">
            {isConnected ? 'Live' : 'Verbindung unterbrochen'}
          </span>
          {vehicles.size > 0 && (
            <span className="text-gray-500 dark:text-gray-400">
              · {vehicles.size} {vehicles.size === 1 ? 'Fahrzeug' : 'Fahrzeuge'}
            </span>
          )}
        </div>
        {error && <div className="text-red-500 text-xs mt-1">{error}</div>}
      </div>

      {/* Vehicle markers */}
      {mapLoaded &&
        mapRef.current &&
        vehicleArray.map((vehicle) => (
          <VehicleMarker
            key={vehicle.vehicleId}
            map={mapRef.current}
            vehicle={vehicle}
            {...(onVehicleClick ? { onClick: onVehicleClick } : {})}
            showLabel={vehicle.vehicleId === selectedVehicleId}
          />
        ))}

      {/* Route overlay */}
      {mapLoaded && mapRef.current && selectedRoute && (
        <RouteOverlay
          map={mapRef.current}
          route={selectedRoute}
          {...(onWaypointClick ? { onWaypointClick } : {})}
          fitBounds={true}
        />
      )}

      {/* No data message */}
      {mapLoaded && vehicles.size === 0 && !error && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg px-6 py-4 text-center">
            <div className="text-gray-500 dark:text-gray-400">
              Keine aktiven Fahrzeuge gefunden
            </div>
            <div className="text-sm text-gray-400 dark:text-gray-500 mt-1">
              GPS-Updates werden angezeigt, sobald Fahrzeuge aktiv sind
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
