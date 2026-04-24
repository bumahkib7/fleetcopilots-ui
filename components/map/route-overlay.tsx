// ============================================================================
// Route Overlay - Display planned route with waypoints on map
// ============================================================================

"use client";

import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import {
  geoLocationToLngLat,
  createWaypointMarkerElement,
  calculateBounds,
} from "@/lib/map/mapbox-client";
import type { Route } from "@/types/api";

// ----------------------------------------------------------------------------
// Props
// ----------------------------------------------------------------------------

export interface RouteOverlayProps {
  map: mapboxgl.Map | null;
  route: Route | null;
  onWaypointClick?: (waypointId: string) => void;
  fitBounds?: boolean;
}

// ----------------------------------------------------------------------------
// Component
// ----------------------------------------------------------------------------

export function RouteOverlay({ map, route, onWaypointClick, fitBounds = true }: RouteOverlayProps) {
  const markersRef = useRef<mapboxgl.Marker[]>([]);
  const sourceIdRef = useRef<string>('route-' + Date.now());
  const layerIdRef = useRef<string>('route-layer-' + Date.now());

  // Add route line and waypoint markers
  useEffect(() => {
    if (!map || !route) return;

    const sourceId = sourceIdRef.current;
    const layerId = layerIdRef.current;

    // Create GeoJSON for route line
    const coordinates = route.waypoints
      .sort((a, b) => a.sequence - b.sequence)
      .map((wp) => geoLocationToLngLat(wp.location));

    // Add source
    if (!map.getSource(sourceId)) {
      map.addSource(sourceId, {
        type: "geojson",
        data: {
          type: "Feature",
          properties: {},
          geometry: {
            type: "LineString",
            coordinates,
          },
        },
      });
    }

    // Add layer
    if (!map.getLayer(layerId)) {
      map.addLayer({
        id: layerId,
        type: "line",
        source: sourceId,
        layout: {
          "line-join": "round",
          "line-cap": "round",
        },
        paint: {
          "line-color": "#3b82f6",
          "line-width": 4,
          "line-opacity": 0.8,
        },
      });
    }

    // Add waypoint markers
    const markers = route.waypoints.map((waypoint) => {
      const element = createWaypointMarkerElement({
        type: waypoint.type,
        sequence: waypoint.sequence,
        completed: !!waypoint.actualArrival,
      });

      const marker = new mapboxgl.Marker({
        element,
        anchor: "center",
      })
        .setLngLat(geoLocationToLngLat(waypoint.location))
        .addTo(map);

      // Add click handler
      if (onWaypointClick) {
        element.addEventListener("click", () => onWaypointClick(waypoint.id));
      }

      // Add popup with waypoint details
      const arrivalTime = waypoint.estimatedArrival 
        ? new Date(waypoint.estimatedArrival).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })
        : "";
      const actualTime = waypoint.actualArrival
        ? new Date(waypoint.actualArrival).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })
        : "";

      const popup = new mapboxgl.Popup({ offset: 25 }).setHTML(
        '<div style="padding: 8px;">' +
        '<div style="font-weight: bold; margin-bottom: 4px;">' +
        waypoint.type.charAt(0).toUpperCase() + waypoint.type.slice(1) + ' #' + waypoint.sequence +
        '</div>' +
        '<div style="font-size: 12px; color: #6b7280;">' + waypoint.address + '</div>' +
        (waypoint.notes ? '<div style="font-size: 11px; margin-top: 4px; font-style: italic;">' + waypoint.notes + '</div>' : '') +
        (arrivalTime ? '<div style="font-size: 11px; margin-top: 4px; color: #3b82f6;">ETA: ' + arrivalTime + '</div>' : '') +
        (actualTime ? '<div style="font-size: 11px; margin-top: 2px; color: #10b981;">✓ Arrived: ' + actualTime + '</div>' : '') +
        '</div>'
      );

      marker.setPopup(popup);

      return marker;
    });

    markersRef.current = markers;

    // Fit bounds to show entire route
    if (fitBounds && route.waypoints.length > 0) {
      const bounds = calculateBounds(route.waypoints.map((wp) => wp.location));
      if (bounds) {
        map.fitBounds(bounds, {
          padding: { top: 50, bottom: 50, left: 50, right: 50 },
          maxZoom: 14,
        });
      }
    }

    return () => {
      // Remove markers
      markers.forEach((marker) => marker.remove());
      markersRef.current = [];

      // Remove layer and source
      if (map.getLayer(layerId)) {
        map.removeLayer(layerId);
      }
      if (map.getSource(sourceId)) {
        map.removeSource(sourceId);
      }
    };
  }, [map, route, onWaypointClick, fitBounds]);

  return null;
}
