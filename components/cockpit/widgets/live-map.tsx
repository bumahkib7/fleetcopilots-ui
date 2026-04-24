"use client";

import { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import type { Route, VehicleLocation } from "@/types/api";
import { Loader2 } from "lucide-react";
import "mapbox-gl/dist/mapbox-gl.css";

interface LiveMapProps {
  routes: Route[];
  vehicleLocations?: VehicleLocation[];
  onVehicleClick?: (vehicleId: string) => void;
  onRouteClick?: (route: Route) => void;
  selectedRouteId?: string | undefined;
}

export function LiveMap({
  routes,
  vehicleLocations = [],
  onVehicleClick,
  onRouteClick,
  selectedRouteId,
}: LiveMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const markersRef = useRef<Map<string, mapboxgl.Marker>>(new Map());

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
      center: [10.4515, 51.1657], // Germany center
      zoom: 6,
    });

    map.current.on("load", () => {
      setMapLoaded(true);
    });

    map.current.addControl(new mapboxgl.NavigationControl(), "top-right");

    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, []);

  // Update vehicle markers
  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    // Clear old markers
    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current.clear();

    // Add vehicle markers
    vehicleLocations.forEach((vehicle) => {
      const el = document.createElement("div");
      el.className = "vehicle-marker";
      el.style.cssText = `
        width: 32px;
        height: 32px;
        background-color: #3b82f6;
        border: 2px solid white;
        border-radius: 50%;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 2px 4px rgba(0,0,0,0.2);
      `;
      el.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="white">
        <path d="M18 18.5a1.5 1.5 0 01-1.5-1.5 1.5 1.5 0 011.5-1.5 1.5 1.5 0 011.5 1.5 1.5 1.5 0 01-1.5 1.5m1.5-9l1.96 2.5H17V9.5M6 18.5a1.5 1.5 0 01-1.5-1.5 1.5 1.5 0 011.5-1.5 1.5 1.5 0 011.5 1.5 1.5 1.5 0 01-1.5 1.5M20 8h-3V4H3c-1.11 0-2 .89-2 2v11h2a3 3 0 003 3 3 3 0 003-3h6a3 3 0 003 3 3 3 0 003-3h2v-5l-3-4z"/>
      </svg>`;

      el.addEventListener("click", () => {
        onVehicleClick?.(vehicle.vehicleId);
      });

      const marker = new mapboxgl.Marker(el)
        .setLngLat([vehicle.location.longitude, vehicle.location.latitude])
        .setPopup(
          new mapboxgl.Popup({ offset: 25 }).setHTML(
            `<div class="p-2">
              <div class="font-semibold">Vehicle ${vehicle.vehicleId.slice(0, 8)}</div>
              <div class="text-sm text-gray-600">Speed: ${vehicle.speed} km/h</div>
              <div class="text-sm text-gray-600">Heading: ${vehicle.heading}°</div>
            </div>`
          )
        )
        .addTo(map.current!);

      markersRef.current.set(vehicle.vehicleId, marker);
    });
  }, [vehicleLocations, mapLoaded, onVehicleClick]);

  // Draw route paths
  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    // Remove existing route layers
    if (map.current.getLayer("routes")) {
      map.current.removeLayer("routes");
    }
    if (map.current.getSource("routes")) {
      map.current.removeSource("routes");
    }

    // Add route lines
    const features = routes
      .filter((route) => route.waypoints.length >= 2)
      .map((route) => ({
        type: "Feature" as const,
        properties: {
          routeId: route.id,
          status: route.status,
          name: route.name,
        },
        geometry: {
          type: "LineString" as const,
          coordinates: route.waypoints.map((wp) => [
            wp.location.longitude,
            wp.location.latitude,
          ]),
        },
      }));

    if (features.length > 0) {
      map.current.addSource("routes", {
        type: "geojson",
        data: {
          type: "FeatureCollection",
          features,
        },
      });

      map.current.addLayer({
        id: "routes",
        type: "line",
        source: "routes",
        paint: {
          "line-color": [
            "match",
            ["get", "status"],
            "planned",
            "#3b82f6",
            "in_progress",
            "#eab308",
            "completed",
            "#22c55e",
            "cancelled",
            "#ef4444",
            "#6b7280",
          ],
          "line-width": 3,
          "line-opacity": 0.8,
        },
      });

      // Add click handler for routes
      map.current.on("click", "routes", (e) => {
        if (e.features && e.features[0]) {
          const routeId = e.features[0].properties?.routeId;
          const route = routes.find((r) => r.id === routeId);
          if (route) {
            onRouteClick?.(route);
          }
        }
      });

      // Change cursor on hover
      map.current.on("mouseenter", "routes", () => {
        if (map.current) {
          map.current.getCanvas().style.cursor = "pointer";
        }
      });
      map.current.on("mouseleave", "routes", () => {
        if (map.current) {
          map.current.getCanvas().style.cursor = "";
        }
      });

      // Fit map to show all routes
      if (features.length > 0) {
        const bounds = new mapboxgl.LngLatBounds();
        routes.forEach((route) => {
          route.waypoints.forEach((wp) => {
            bounds.extend([wp.location.longitude, wp.location.latitude]);
          });
        });
        map.current.fitBounds(bounds, { padding: 50 });
      }
    }
  }, [routes, mapLoaded, onRouteClick]);

  // Highlight selected route
  useEffect(() => {
    if (!map.current || !mapLoaded || !selectedRouteId) return;

    const selectedRoute = routes.find((r) => r.id === selectedRouteId);
    if (selectedRoute && selectedRoute.waypoints.length >= 2) {
      const bounds = new mapboxgl.LngLatBounds();
      selectedRoute.waypoints.forEach((wp) => {
        bounds.extend([wp.location.longitude, wp.location.latitude]);
      });
      map.current.fitBounds(bounds, { padding: 100 });
    }
  }, [selectedRouteId, routes, mapLoaded]);

  return (
    <div className="relative h-full w-full bg-muted/20">
      {!mapLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/50 backdrop-blur-sm z-10">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Loading map...</span>
          </div>
        </div>
      )}
      <div ref={mapContainer} className="h-full w-full rounded" />
    </div>
  );
}
