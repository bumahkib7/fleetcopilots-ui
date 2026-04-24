"use client";

import type { Route } from "@/types/api";
import type { Assignment } from "@/lib/api/types/planning";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  MapPin,
  Clock,
  Truck,
  User,
  Package,
  Calendar,
  Phone,
  AlertCircle,
} from "lucide-react";
import { format } from "date-fns";

interface DetailsInspectorProps {
  selectedItem: Route | Assignment | null;
  itemType: "route" | "order" | null;
}

export function DetailsInspector({ selectedItem, itemType }: DetailsInspectorProps) {
  if (!selectedItem || !itemType) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
        <AlertCircle className="h-12 w-12 mb-4 opacity-20" />
        <p className="text-sm">Select a route or order to view details</p>
      </div>
    );
  }

  if (itemType === "route") {
    const route = selectedItem as Route;
    return (
      <div className="h-full overflow-auto">
        <div className="p-4 space-y-4">
          {/* Header */}
          <div>
            <h3 className="text-lg font-semibold">{route.name}</h3>
            <p className="text-sm text-muted-foreground">Route Details</p>
          </div>

          <Separator />

          {/* Status */}
          <div>
            <label className="text-xs font-medium text-muted-foreground">Status</label>
            <div className="mt-1">
              <Badge
                variant="outline"
                className={
                  route.status === "completed"
                    ? "bg-green-100 text-green-800"
                    : route.status === "in_progress"
                      ? "bg-yellow-100 text-yellow-800"
                      : route.status === "planned"
                        ? "bg-blue-100 text-blue-800"
                        : "bg-red-100 text-red-800"
                }
              >
                {route.status.replace("_", " ")}
              </Badge>
            </div>
          </div>

          {/* Vehicle & Driver */}
          <div className="grid grid-cols-2 gap-4">
            {route.vehicleId && (
              <div>
                <label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                  <Truck className="h-3 w-3" />
                  Vehicle
                </label>
                <p className="mt-1 text-sm">{route.vehicleId.slice(0, 16)}</p>
              </div>
            )}
            {route.driverId && (
              <div>
                <label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                  <User className="h-3 w-3" />
                  Driver
                </label>
                <p className="mt-1 text-sm">{route.driverId.slice(0, 16)}</p>
              </div>
            )}
          </div>

          <Separator />

          {/* Route Metrics */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Distance</label>
              <p className="mt-1 text-sm font-semibold">{(route.distance / 1000).toFixed(1)} km</p>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Duration</label>
              <p className="mt-1 text-sm font-semibold">
                {Math.floor(route.estimatedDuration / 60)}h {route.estimatedDuration % 60}m
              </p>
            </div>
          </div>

          {/* Times */}
          {route.startedAt && (
            <div>
              <label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                Started
              </label>
              <p className="mt-1 text-sm">{format(new Date(route.startedAt), "PPp")}</p>
            </div>
          )}
          {route.completedAt && (
            <div>
              <label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                Completed
              </label>
              <p className="mt-1 text-sm">{format(new Date(route.completedAt), "PPp")}</p>
            </div>
          )}

          <Separator />

          {/* Waypoints */}
          <div>
            <label className="text-xs font-medium text-muted-foreground flex items-center gap-1 mb-3">
              <MapPin className="h-3 w-3" />
              Stops ({route.waypoints.length})
            </label>
            <div className="space-y-2">
              {route.waypoints.map((waypoint, idx) => (
                <div
                  key={waypoint.id}
                  className="p-2 rounded border border-border bg-muted/20 text-sm"
                >
                  <div className="flex items-start gap-2">
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-semibold">
                      {idx + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">{waypoint.address}</div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                        <Badge variant="secondary" className="text-xs">
                          {waypoint.type}
                        </Badge>
                        {waypoint.estimatedArrival && (
                          <span>{format(new Date(waypoint.estimatedArrival), "HH:mm")}</span>
                        )}
                      </div>
                      {waypoint.notes && (
                        <p className="text-xs text-muted-foreground mt-1 italic">{waypoint.notes}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Order details
  const order = selectedItem as Assignment;
  return (
    <div className="h-full overflow-auto">
      <div className="p-4 space-y-4">
        {/* Header */}
        <div>
          <h3 className="text-lg font-semibold">{order.assignmentNumber}</h3>
          <p className="text-sm text-muted-foreground">Order Details</p>
        </div>

        <Separator />

        {/* Status & Priority */}
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className={
              order.status === "completed"
                ? "bg-green-100 text-green-800"
                : order.status === "in_progress"
                  ? "bg-yellow-100 text-yellow-800"
                  : order.status === "assigned"
                    ? "bg-blue-100 text-blue-800"
                    : "bg-gray-100 text-gray-800"
            }
          >
            {order.status.replace("_", " ")}
          </Badge>
          <Badge
            className={
              order.priority === "urgent"
                ? "bg-red-100 text-red-700"
                : order.priority === "high"
                  ? "bg-orange-100 text-orange-700"
                  : "bg-blue-100 text-blue-700"
            }
          >
            {order.priority}
          </Badge>
        </div>

        <Separator />

        {/* Locations */}
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
              <MapPin className="h-3 w-3 text-green-600" />
              Pickup Location
            </label>
            <div className="mt-1 text-sm">
              <p className="font-medium">{order.pickupLocation.name}</p>
              <p className="text-muted-foreground">{order.pickupLocation.address}</p>
              {order.pickupLocation.contactName && (
                <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                  <User className="h-3 w-3" />
                  {order.pickupLocation.contactName}
                  {order.pickupLocation.contactPhone && (
                    <span className="flex items-center gap-1">
                      <Phone className="h-3 w-3" />
                      {order.pickupLocation.contactPhone}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
              <MapPin className="h-3 w-3 text-red-600" />
              Delivery Location
            </label>
            <div className="mt-1 text-sm">
              <p className="font-medium">{order.deliveryLocation.name}</p>
              <p className="text-muted-foreground">{order.deliveryLocation.address}</p>
              {order.deliveryLocation.contactName && (
                <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                  <User className="h-3 w-3" />
                  {order.deliveryLocation.contactName}
                  {order.deliveryLocation.contactPhone && (
                    <span className="flex items-center gap-1">
                      <Phone className="h-3 w-3" />
                      {order.deliveryLocation.contactPhone}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <Separator />

        {/* Time Windows */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
              <Clock className="h-3 w-3" />
              Pickup Window
            </label>
            <p className="mt-1 text-sm">
              {format(new Date(order.pickupWindow.start), "MMM dd, HH:mm")} -{" "}
              {format(new Date(order.pickupWindow.end), "HH:mm")}
            </p>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
              <Clock className="h-3 w-3" />
              Delivery Window
            </label>
            <p className="mt-1 text-sm">
              {format(new Date(order.deliveryWindow.start), "MMM dd, HH:mm")} -{" "}
              {format(new Date(order.deliveryWindow.end), "HH:mm")}
            </p>
          </div>
        </div>

        <Separator />

        {/* Shipments */}
        <div>
          <label className="text-xs font-medium text-muted-foreground flex items-center gap-1 mb-2">
            <Package className="h-3 w-3" />
            Shipments ({order.shipments.length})
          </label>
          <div className="space-y-2">
            {order.shipments.map((shipment) => (
              <div key={shipment.id} className="p-2 rounded border border-border bg-muted/20">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{shipment.shipmentNumber}</p>
                    <p className="text-xs text-muted-foreground truncate">{shipment.description}</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 mt-2 text-xs">
                  <div>
                    <span className="text-muted-foreground">Qty:</span>{" "}
                    <span className="font-medium">{shipment.quantity}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Weight:</span>{" "}
                    <span className="font-medium">{shipment.weight}kg</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Vol:</span>{" "}
                    <span className="font-medium">{shipment.volume}m³</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Notes */}
        {order.notes && (
          <>
            <Separator />
            <div>
              <label className="text-xs font-medium text-muted-foreground">Notes</label>
              <p className="mt-1 text-sm italic text-muted-foreground">{order.notes}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
