"use client";

import { DispatcherCockpit } from "@/components/cockpit/dispatcher-cockpit";
import { useTours, useUpdateTour } from "@/lib/api/hooks/use-tours";
import { toast } from "sonner";

// Mock routes data for Gantt chart visualization
const mockRoutes = [
  {
    id: "route-1",
    organizationId: "org1",
    name: "Berlin → Hamburg Route",
    vehicleId: "vehicle-001",
    driverId: "driver-001",
    status: "in_progress" as const,
    waypoints: [
      {
        id: "wp1",
        location: { latitude: 52.52, longitude: 13.405 },
        address: "Berlin Warehouse",
        sequence: 1,
        type: "pickup" as const,
        estimatedArrival: new Date(Date.now() + 1 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: "wp2",
        location: { latitude: 53.5511, longitude: 9.9937 },
        address: "Hamburg Port",
        sequence: 2,
        type: "delivery" as const,
        estimatedArrival: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
      },
    ],
    distance: 290000, // 290 km in meters
    estimatedDuration: 240, // 4 hours in minutes
    startedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), // Started 1 hour ago
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "route-2",
    organizationId: "org1",
    name: "Munich → Frankfurt Express",
    vehicleId: "vehicle-002",
    driverId: "driver-002",
    status: "planned" as const,
    waypoints: [
      {
        id: "wp3",
        location: { latitude: 48.1351, longitude: 11.582 },
        address: "Munich Distribution",
        sequence: 1,
        type: "pickup" as const,
        estimatedArrival: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: "wp4",
        location: { latitude: 50.1109, longitude: 8.6821 },
        address: "Frankfurt Hub",
        sequence: 2,
        type: "delivery" as const,
        estimatedArrival: new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString(),
      },
    ],
    distance: 390000, // 390 km
    estimatedDuration: 300, // 5 hours
    startedAt: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(), // Starts in 2 hours
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "route-3",
    organizationId: "org1",
    name: "Cologne → Stuttgart",
    vehicleId: "vehicle-001", // Same vehicle as route-1 (will show on same row)
    driverId: "driver-001",
    status: "planned" as const,
    waypoints: [
      {
        id: "wp5",
        location: { latitude: 50.9375, longitude: 6.9603 },
        address: "Cologne Factory",
        sequence: 1,
        type: "pickup" as const,
        estimatedArrival: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: "wp6",
        location: { latitude: 48.7758, longitude: 9.1829 },
        address: "Stuttgart Depot",
        sequence: 2,
        type: "delivery" as const,
        estimatedArrival: new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString(),
      },
    ],
    distance: 320000,
    estimatedDuration: 240,
    startedAt: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(), // Starts in 6 hours
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "route-4",
    organizationId: "org1",
    name: "Dresden → Leipzig",
    vehicleId: "vehicle-003",
    driverId: "driver-003",
    status: "completed" as const,
    waypoints: [
      {
        id: "wp7",
        location: { latitude: 51.0504, longitude: 13.7373 },
        address: "Dresden Warehouse",
        sequence: 1,
        type: "pickup" as const,
        estimatedArrival: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
        actualArrival: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: "wp8",
        location: { latitude: 51.3397, longitude: 12.3731 },
        address: "Leipzig Center",
        sequence: 2,
        type: "delivery" as const,
        estimatedArrival: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
        actualArrival: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
      },
    ],
    distance: 120000,
    estimatedDuration: 90,
    actualDuration: 95,
    startedAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    completedAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
  },
];

// Mock assignments data - TODO: Replace with real API hook
const mockAssignments = [
  {
    id: "a1",
    organizationId: "org1",
    assignmentNumber: "ORD-2024-001",
    status: "unassigned" as const,
    pickupLocation: {
      id: "loc1",
      name: "Berlin Warehouse",
      address: "Hauptstrasse 123, 10115 Berlin",
      latitude: 52.52,
      longitude: 13.405,
      contactName: "Hans Mueller",
      contactPhone: "+49 30 12345678",
    },
    deliveryLocation: {
      id: "loc2",
      name: "Munich Distribution Center",
      address: "Marienplatz 8, 80331 München",
      latitude: 48.1351,
      longitude: 11.582,
      contactName: "Anna Schmidt",
      contactPhone: "+49 89 87654321",
    },
    pickupWindow: {
      start: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
      end: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
    },
    deliveryWindow: {
      start: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
      end: new Date(Date.now() + 10 * 60 * 60 * 1000).toISOString(),
    },
    priority: "high" as const,
    shipments: [
      {
        id: "s1",
        shipmentNumber: "SHP-001",
        description: "Electronics - Laptops",
        weight: 25,
        volume: 0.5,
        quantity: 10,
        packageType: "Box",
      },
    ],
    notes: "Handle with care - fragile items",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "a2",
    organizationId: "org1",
    assignmentNumber: "ORD-2024-002",
    status: "assigned" as const,
    routeId: "route1",
    pickupLocation: {
      id: "loc3",
      name: "Hamburg Port",
      address: "Hafenstrasse 1, 20457 Hamburg",
      latitude: 53.5511,
      longitude: 9.9937,
    },
    deliveryLocation: {
      id: "loc4",
      name: "Frankfurt Logistics Hub",
      address: "Zeil 50, 60313 Frankfurt",
      latitude: 50.1109,
      longitude: 8.6821,
    },
    pickupWindow: {
      start: new Date(Date.now() + 1 * 60 * 60 * 1000).toISOString(),
      end: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(),
    },
    deliveryWindow: {
      start: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(),
      end: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
    },
    priority: "normal" as const,
    shipments: [
      {
        id: "s2",
        shipmentNumber: "SHP-002",
        description: "Automotive Parts",
        weight: 150,
        volume: 2.5,
        quantity: 50,
        packageType: "Pallet",
      },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "a3",
    organizationId: "org1",
    assignmentNumber: "ORD-2024-003",
    status: "in_progress" as const,
    routeId: "route2",
    pickupLocation: {
      id: "loc5",
      name: "Cologne Factory",
      address: "Industrieweg 25, 50667 Köln",
      latitude: 50.9375,
      longitude: 6.9603,
    },
    deliveryLocation: {
      id: "loc6",
      name: "Stuttgart Depot",
      address: "Königstrasse 10, 70173 Stuttgart",
      latitude: 48.7758,
      longitude: 9.1829,
    },
    pickupWindow: {
      start: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      end: new Date(Date.now()).toISOString(),
    },
    deliveryWindow: {
      start: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
      end: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
    },
    priority: "urgent" as const,
    shipments: [
      {
        id: "s3",
        shipmentNumber: "SHP-003",
        description: "Medical Supplies - Temperature Controlled",
        weight: 30,
        volume: 0.8,
        quantity: 15,
        packageType: "Cooled Box",
      },
    ],
    notes: "Temperature sensitive - maintain 2-8°C",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export default function CockpitPage() {
  const updateTourMutation = useUpdateTour();

  // Fetch routes from API
  const { data, isLoading } = useTours();

  // Use mock routes for demo (shows Gantt chart), fallback to API routes
  const routes = mockRoutes.length > 0 ? mockRoutes : (data?.data || []);

  const handleRouteMove = (routeId: string, startDate: Date, endDate: Date | null) => {
    // Update route schedule via API
    updateTourMutation.mutate(
      {
        id: routeId,
        data: {
          startedAt: startDate.toISOString(),
          ...(endDate && { completedAt: endDate.toISOString() }),
        },
      },
      {
        onSuccess: () => {
          toast.success("Route rescheduled successfully");
        },
        onError: () => {
          toast.error("Failed to reschedule route");
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="mt-2 text-sm text-muted-foreground">Loading cockpit...</p>
        </div>
      </div>
    );
  }

  // Mock vehicle GPS locations for live map
  const mockVehicleLocations = [
    {
      vehicleId: "vehicle-001",
      location: { latitude: 52.8, longitude: 12.5 }, // Between Berlin and Hamburg
      heading: 315,
      speed: 85,
      timestamp: new Date().toISOString(),
    },
    {
      vehicleId: "vehicle-002",
      location: { latitude: 48.5, longitude: 10.5 }, // Near Munich
      heading: 45,
      speed: 0, // Parked
      timestamp: new Date().toISOString(),
    },
    {
      vehicleId: "vehicle-003",
      location: { latitude: 51.2, longitude: 12.8 }, // Near Leipzig
      heading: 180,
      speed: 0, // Completed route
      timestamp: new Date().toISOString(),
    },
  ];

  return (
    <DispatcherCockpit
      routes={routes}
      orders={mockAssignments}
      vehicleLocations={mockVehicleLocations}
      onRouteMove={handleRouteMove}
    />
  );
}
