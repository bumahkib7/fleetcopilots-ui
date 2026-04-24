"use client";

import { useState, useCallback } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  CalendarIcon,
  ClipboardIcon,
  DocumentIcon,
  PinIcon,
  SettingsIcon,
} from "@/components/icons/fluent-color-icons";
import { LayoutColumnTwoFilled } from "@fluentui/react-icons";
import type { Route, VehicleLocation } from "@/types/api";
import type { Assignment } from "@/lib/api/types/planning";
import { TransportOrdersTable } from "./widgets/transport-orders-table";
import { TimelineGantt } from "./widgets/timeline-gantt";
import { LiveMap } from "./widgets/live-map";
import { RouteList } from "./widgets/route-list";
import { DetailsInspector } from "./widgets/details-inspector";

interface DispatcherCockpitProps {
  routes: Route[];
  orders: Assignment[];
  vehicleLocations?: VehicleLocation[];
  onRouteMove?: (routeId: string, startDate: Date, endDate: Date | null) => void;
}

type WidgetType = "timeline" | "map" | "routes" | "details";

export function DispatcherCockpit({
  routes,
  orders,
  vehicleLocations = [],
  onRouteMove,
}: DispatcherCockpitProps) {
  const [selectedRoute, setSelectedRoute] = useState<Route | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Assignment | null>(null);
  const [leftWidgetType, setLeftWidgetType] = useState<WidgetType>("timeline");
  const [rightWidgetType, setRightWidgetType] = useState<WidgetType>("map");

  const handleOrderSelect = useCallback((order: Assignment) => {
    setSelectedOrder(order);
    setSelectedRoute(null);
    // Highlight order on map if assigned to a route
    if (order.routeId) {
      const route = routes.find((r) => r.id === order.routeId);
      if (route) {
        setSelectedRoute(route);
      }
    }
  }, [routes]);

  const handleRouteSelect = useCallback((route: Route) => {
    setSelectedRoute(route);
    setSelectedOrder(null);
  }, []);

  const handleVehicleClick = useCallback((vehicleId: string) => {
    // Find route for this vehicle
    const route = routes.find((r) => r.vehicleId === vehicleId);
    if (route) {
      setSelectedRoute(route);
      setSelectedOrder(null);
    }
  }, [routes]);

  const renderWidget = (widgetType: WidgetType) => {
    switch (widgetType) {
      case "timeline":
        return (
          <TimelineGantt
            routes={routes}
            onRouteMove={onRouteMove}
            onRouteClick={handleRouteSelect}
            selectedRouteId={selectedRoute?.id}
          />
        );
      case "map":
        return (
          <LiveMap
            routes={routes}
            vehicleLocations={vehicleLocations}
            onVehicleClick={handleVehicleClick}
            onRouteClick={handleRouteSelect}
            selectedRouteId={selectedRoute?.id}
          />
        );
      case "routes":
        return (
          <RouteList
            routes={routes}
            onRouteSelect={handleRouteSelect}
            selectedRouteId={selectedRoute?.id}
          />
        );
      case "details":
        return (
          <DetailsInspector
            selectedItem={selectedRoute || selectedOrder}
            itemType={selectedRoute ? "route" : selectedOrder ? "order" : null}
          />
        );
      default:
        return null;
    }
  };

  const activeRoutes = routes.filter((r) => r.status === "in_progress").length;
  const unassignedOrders = orders.filter((o) => o.status === "unassigned").length;

  return (
    <div className="h-screen w-full flex flex-col bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card px-6 py-4 shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Dispatcher Cockpit</h1>
            <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-green-500" />
                {activeRoutes} active routes
              </span>
              <span>·</span>
              <span>{routes.length} total routes</span>
              <span>·</span>
              <span className={unassignedOrders > 0 ? "text-orange-600 font-medium" : ""}>
                {unassignedOrders} unassigned orders
              </span>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <SettingsIcon width={16} height={16} className="mr-2" />
              Settings
            </Button>
            <Button variant="outline" size="sm">
              <LayoutColumnTwoFilled className="h-4 w-4 mr-2" />
              Reset Layout
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content - T-Shape Layout */}
      <div className="flex-1 overflow-hidden p-4 flex flex-col gap-4">
        {/* Top Panel - Transport Orders Table (40% of viewport) */}
        <div className="h-[40vh] border-2 border-border rounded-lg bg-card overflow-hidden flex flex-col shadow-sm">
          <div className="px-4 py-3 border-b border-border bg-muted/30">
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <ClipboardIcon width={16} height={16} />
              Transport Orders
              <span className="text-xs font-normal text-muted-foreground">
                ({orders.length} total)
              </span>
            </h2>
          </div>
          <div className="flex-1 overflow-hidden">
            <TransportOrdersTable
              orders={orders}
              onOrderSelect={handleOrderSelect}
              selectedOrderId={selectedOrder?.id}
            />
          </div>
        </div>

        {/* Bottom Panel - Two Widget Panels Side by Side */}
        <div className="flex-1 flex gap-4">
          {/* Left Widget */}
          <div className="flex-1">
                <div className="h-full border-2 border-border rounded-lg bg-card overflow-hidden flex flex-col shadow-sm">
                  <Tabs
                    value={leftWidgetType}
                    onValueChange={(v) => setLeftWidgetType(v as WidgetType)}
                    className="flex flex-col h-full"
                  >
                    <div className="px-4 py-2 border-b border-border bg-muted/30 flex items-center justify-between">
                      <TabsList className="h-8">
                        <TabsTrigger value="timeline" className="text-xs flex items-center gap-1.5">
                          <CalendarIcon width={16} height={16} />
                          Timeline
                        </TabsTrigger>
                        <TabsTrigger value="routes" className="text-xs flex items-center gap-1.5">
                          <ClipboardIcon width={16} height={16} />
                          Routes
                        </TabsTrigger>
                        <TabsTrigger value="details" className="text-xs flex items-center gap-1.5">
                          <DocumentIcon width={16} height={16} />
                          Details
                        </TabsTrigger>
                      </TabsList>
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <TabsContent value="timeline" className="h-full m-0">
                        {renderWidget("timeline")}
                      </TabsContent>
                      <TabsContent value="routes" className="h-full m-0">
                        {renderWidget("routes")}
                      </TabsContent>
                      <TabsContent value="details" className="h-full m-0">
                        {renderWidget("details")}
                      </TabsContent>
                    </div>
                  </Tabs>
                </div>
              </div>

          {/* Right Widget */}
          <div className="flex-1">
                <div className="h-full border-2 border-border rounded-lg bg-card overflow-hidden flex flex-col shadow-sm">
                  <Tabs
                    value={rightWidgetType}
                    onValueChange={(v) => setRightWidgetType(v as WidgetType)}
                    className="flex flex-col h-full"
                  >
                    <div className="px-4 py-2 border-b border-border bg-muted/30 flex items-center justify-between">
                      <TabsList className="h-8">
                        <TabsTrigger value="map" className="text-xs flex items-center gap-1.5">
                          <PinIcon width={16} height={16} />
                          Live Map
                        </TabsTrigger>
                        <TabsTrigger value="routes" className="text-xs flex items-center gap-1.5">
                          <ClipboardIcon width={16} height={16} />
                          Routes
                        </TabsTrigger>
                        <TabsTrigger value="details" className="text-xs flex items-center gap-1.5">
                          <DocumentIcon width={16} height={16} />
                          Details
                        </TabsTrigger>
                      </TabsList>
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <TabsContent value="map" className="h-full m-0">
                        {renderWidget("map")}
                      </TabsContent>
                      <TabsContent value="routes" className="h-full m-0">
                        {renderWidget("routes")}
                      </TabsContent>
                      <TabsContent value="details" className="h-full m-0">
                        {renderWidget("details")}
                      </TabsContent>
                    </div>
                  </Tabs>
                </div>
          </div>
        </div>
      </div>
    </div>
  );
}
