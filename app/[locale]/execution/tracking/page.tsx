// ============================================================================
// Execution Tracking Page - Live GPS tracking and route monitoring
// ============================================================================

"use client";

import { useState } from "react";
import { LiveTrackingMap } from "@/components/map/live-tracking-map";
import type { Route } from "@/types/api";

// ----------------------------------------------------------------------------
// Mock Data (remove when backend integration is complete)
// ----------------------------------------------------------------------------

const MOCK_ROUTES: Route[] = [
  {
    id: "route-demo-1",
    organizationId: "org-1",
    name: "Berlin Nord - Lieferungen",
    vehicleId: "vehicle-demo-1",
    driverId: "driver-demo-1",
    status: "in_progress",
    waypoints: [
      {
        id: "wp-1",
        location: { latitude: 52.52, longitude: 13.405 },
        address: "Unter den Linden 77, 10117 Berlin",
        sequence: 1,
        type: "pickup",
        estimatedArrival: new Date(Date.now() + 3600000).toISOString(),
      },
      {
        id: "wp-2",
        location: { latitude: 52.51, longitude: 13.395 },
        address: "Friedrichstraße 200, 10117 Berlin",
        sequence: 2,
        type: "delivery",
        estimatedArrival: new Date(Date.now() + 7200000).toISOString(),
      },
      {
        id: "wp-3",
        location: { latitude: 52.53, longitude: 13.415 },
        address: "Alexanderplatz 1, 10178 Berlin",
        sequence: 3,
        type: "delivery",
        estimatedArrival: new Date(Date.now() + 10800000).toISOString(),
      },
    ],
    distance: 15.5,
    estimatedDuration: 3600,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

// ----------------------------------------------------------------------------
// Page Component
// ----------------------------------------------------------------------------

export default function ExecutionTrackingPage() {
  // TODO: Get company ID from auth context
  const companyId = "demo-company-1";

  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(
    MOCK_ROUTES[0]?.id || null
  );
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);

  const handleVehicleClick = (vehicleId: string) => {
    setSelectedVehicleId(vehicleId);
    console.log("Vehicle clicked:", vehicleId);
  };

  const handleWaypointClick = (waypointId: string) => {
    console.log("Waypoint clicked:", waypointId);
  };

  return (
    <div className="flex h-screen flex-col bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="flex h-16 items-center justify-between border-b bg-white px-6 dark:border-gray-800 dark:bg-gray-950">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Live Tracking
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Echtzeit-Verfolgung Ihrer Flotte
          </p>
        </div>

        {/* Route selector */}
        <div className="flex items-center gap-4">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Route:
          </label>
          <select
            value={selectedRouteId || ""}
            onChange={(e) => setSelectedRouteId(e.target.value || null)}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
          >
            <option value="">Alle Routen</option>
            {MOCK_ROUTES.map((route) => (
              <option key={route.id} value={route.id}>
                {route.name}
              </option>
            ))}
          </select>
        </div>
      </header>

      {/* Main content - Map */}
      <main className="flex-1">
        <LiveTrackingMap
          companyId={companyId}
          routes={MOCK_ROUTES}
          selectedRouteId={selectedRouteId}
          selectedVehicleId={selectedVehicleId}
          onVehicleClick={handleVehicleClick}
          onWaypointClick={handleWaypointClick}
          className="h-full w-full"
        />
      </main>

      {/* Vehicle info sidebar (optional - can be expanded) */}
      {selectedVehicleId && (
        <aside className="absolute bottom-4 right-4 z-10 w-80 rounded-lg bg-white p-4 shadow-lg dark:bg-gray-800">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-semibold text-gray-900 dark:text-gray-100">
              Fahrzeuginformationen
            </h3>
            <button
              onClick={() => setSelectedVehicleId(null)}
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            >
              ✕
            </button>
          </div>
          <div className="space-y-2 text-sm">
            <div>
              <span className="font-medium text-gray-700 dark:text-gray-300">
                Fahrzeug ID:
              </span>{" "}
              <span className="text-gray-600 dark:text-gray-400">{selectedVehicleId}</span>
            </div>
            <div className="text-gray-500 dark:text-gray-400">
              Weitere Details werden geladen...
            </div>
          </div>
        </aside>
      )}
    </div>
  );
}
