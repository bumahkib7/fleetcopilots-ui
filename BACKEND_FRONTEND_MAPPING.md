# Backend-Frontend Controller Mapping

**Generated:** 2026-04-20
**Backend:** `/Users/kibuka/IdeaProjects/FleetGroup/fleet_copilots/`
**Frontend:** `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/`

## Summary

- **Backend Controllers:** 126 total
- **Frontend Navigation Actions:** 30+ actions across 10 business goals
- **Existing Pages:** 11 pages (cockpit, tracking, routes, auth, settings)
- **Missing Pages:** ~25+ pages to be created

---

## 1. PLANNING (Cockpit → `/dashboard/cockpit`)

### ✅ Cockpit (EXISTS)
- **Page:** `/app/[locale]/dashboard/cockpit/page.tsx`
- **Controller:** `AssignmentCockpitController` (`/api/v1/assignments/cockpit`)
- **Endpoints:**
  - `GET /cockpit` - Main cockpit view with filters
  - `GET /cockpit/kpis` - KPI summary
  - `GET /cockpit/{assignmentId}/details` - Assignment details
  - `GET /cockpit/exceptions` - Exception assignments
  - `POST /cockpit/actions` - Quick actions (dispatch, reassign, cancel)
  - `POST /cockpit/dispatch` - Bulk dispatch
- **API Client:** Needs creation at `/lib/api/cockpit.ts`

### Tours → `/dashboard/planning/tours`
- **Page:** MISSING
- **Controllers:**
  - `RouteController` (`/api/v1/routes`)
  - `RouteTemplateController` (`/api/v1/route-templates`)
  - `RouteManagementController` (`/api/v1/route-management`)
- **Endpoints:**
  - `GET /routes` - List all routes
  - `GET /routes/{id}` - Route details
  - `POST /routes` - Create route
  - `PUT /routes/{id}` - Update route
  - `DELETE /routes/{id}` - Delete route
  - `GET /routes/{id}/optimization` - Route optimization
- **API Client:** MISSING `/lib/api/planning/tours.ts`
- **Children:**
  - All Tours (`/dashboard/planning/tours`)
  - Open Tours (`/dashboard/planning/tours/open`)
  - Tour Status (`/dashboard/planning/tours/status`)

### Transport Orders (TOs) → `/dashboard/planning/tos`
- **Page:** MISSING
- **Controllers:**
  - `AssignmentController` (`/api/v1/assignments`)
  - `AssignmentWorkflowController` (`/api/v2/assignments/workflows`)
- **Endpoints:**
  - `GET /assignments` - List assignments
  - `GET /assignments/{id}` - Assignment details
  - `POST /assignments` - Create assignment
  - `PATCH /assignments/{id}/status` - Update status
- **API Client:** MISSING `/lib/api/planning/transport-orders.ts`
- **Children:**
  - All TOs (`/dashboard/planning/tos`)
  - Grouped TOs (`/dashboard/planning/tos/grouped`)

---

## 2. MASTERDATA

### Business Partners → `/dashboard/masterdata/partners`
- **Page:** MISSING
- **Controllers:**
  - `CustomerController` (`/api/v1/customers`)
  - `CarrierController` (`/api/v1/carriers`)
- **Endpoints (Customers):**
  - `GET /customers` - List customers
  - `GET /customers/{id}` - Customer details
  - `POST /customers` - Create customer (workflow)
  - `PUT /customers/{id}` - Update customer
  - `GET /customers/statistics` - Statistics
- **Endpoints (Carriers):**
  - `GET /carriers` - List carriers
  - `GET /carriers/{id}` - Carrier details
  - `POST /carriers` - Create carrier (workflow)
  - `POST /carriers/{id}/activate` - Activate carrier
  - `POST /carriers/{id}/suspend` - Suspend carrier
  - `GET /carriers/search-lanes` - Search by lane
- **API Client:** MISSING `/lib/api/masterdata/partners.ts`
- **Children:**
  - Customers (`/dashboard/masterdata/customers`)
  - Carriers (`/dashboard/masterdata/carriers`)

### Locations → `/dashboard/masterdata/locations`
- **Page:** MISSING
- **Controller:** `LocationController` (`/api/v1/locations`)
- **Endpoints:**
  - `GET /locations` - List locations
  - `GET /locations/{id}` - Location details
  - `POST /locations` - Create location
  - `PUT /locations/{id}` - Update location
  - `GET /locations/geocode` - Geocode address
- **API Client:** MISSING `/lib/api/masterdata/locations.ts`

### Equipment → `/dashboard/masterdata/equipment`
- **Page:** MISSING
- **Controllers:**
  - `VehicleController` (`/api/v1/vehicles`)
  - `TrailerController` (`/api/v1/trailers`)
  - `TractorTrailerController` (`/api/v1/combinations`)
- **Endpoints:**
  - `GET /vehicles` - List vehicles
  - `GET /vehicles/{id}` - Vehicle details
  - `GET /trailers` - List trailers
  - `GET /combinations` - Tractor-trailer combinations
- **API Client:** MISSING `/lib/api/masterdata/equipment.ts`

---

## 3. ORDERS

### Sales Orders → `/dashboard/orders/sales`
- **Page:** MISSING
- **Controllers:**
  - `ShipmentController` (`/api/v1/shipments`)
  - `DeliveryOrderController` - (exists but path unknown)
- **Endpoints:**
  - `GET /shipments` - List shipments
  - `GET /shipments/{id}` - Shipment details
  - `POST /shipments` - Create shipment (workflow)
  - `PUT /shipments/{id}` - Update shipment
  - `PATCH /shipments/{id}/status` - Update status
  - `POST /shipments/tender` - Tender to carriers
  - `POST /shipments/tenders/{id}/award` - Award tender
- **API Client:** MISSING `/lib/api/orders/sales.ts`

### Contracts → `/dashboard/orders/contracts`
- **Page:** MISSING
- **Controllers:**
  - `ContractNumberController` (`/api/v1/contracts`)
  - `ContractPatternController` - (exists)
  - `ContractOrchestrationController` (`/api/v1/contracts/{id}/orchestration`)
  - `ContractCreationController` - (exists)
- **Endpoints:**
  - `GET /contracts` - List contracts
  - `GET /contracts/{id}` - Contract details
  - `POST /contracts` - Create contract
  - `GET /contracts/{id}/orchestration` - Orchestration status
- **API Client:** MISSING `/lib/api/orders/contracts.ts`

---

## 4. FLEET

### Drivers → `/dashboard/fleet/drivers`
- **Page:** MISSING (but referenced in original task description)
- **Controller:** `DriverController` (`/api/v1/drivers`)
- **Endpoints:**
  - `GET /drivers` - List drivers
  - `GET /drivers/{id}` - Driver details
  - `POST /drivers` - Create driver
  - `PUT /drivers/{id}` - Update driver
  - `GET /driver-metrics` - Driver metrics
  - `GET /drivers/availability-patterns` - Availability patterns
- **API Client:** MISSING `/lib/api/fleet/drivers.ts`

### Vehicles → `/dashboard/fleet/vehicles`
- **Page:** MISSING (but referenced in original task description)
- **Controller:** `VehicleController` (`/api/v1/vehicles`)
- **Endpoints:**
  - `GET /vehicles` - List vehicles
  - `GET /vehicles/{id}` - Vehicle details
  - `POST /vehicles` - Create vehicle
  - `PUT /vehicles/{id}` - Update vehicle
  - `GET /vehicles/availability-patterns` - Availability patterns
- **API Client:** MISSING `/lib/api/fleet/vehicles.ts`

### Telematics → `/dashboard/telematics`
- **Page:** MISSING
- **Controllers:**
  - `TelematicsController` (`/api/v1/telematics`)
  - `DriverLocationController` (`/api/v1/telematics/drivers`)
  - `VehicleHistoryController` (`/api/v1/telematics/history`)
- **Endpoints:**
  - `GET /telematics/vehicles/{id}/live` - Live vehicle data
  - `GET /telematics/drivers/{id}/location` - Driver location
  - `GET /telematics/history` - Historical data
- **API Client:** MISSING `/lib/api/fleet/telematics.ts`

---

## 5. EXECUTION

### ✅ Live Map (EXISTS)
- **Page:** `/app/[locale]/execution/tracking/page.tsx`
- **Controller:** `RouteTrackingController` (`/api/v1/tracking`)
- **Endpoints:**
  - `GET /tracking/routes/{id}` - Route tracking data
  - `GET /tracking/vehicles` - All vehicles
- **API Client:** Partially exists, needs enhancement

### ✅ Route Progress (EXISTS)
- **Page:** `/app/[locale]/execution/routes/page.tsx`
- **Controller:** `RouteProgressController` (`/api/v1/driver/route-progress`)
- **Endpoints:**
  - `GET /driver/route-progress` - Driver's route progress
  - `POST /driver/route-progress/update` - Update progress
- **API Client:** Exists at `/lib/api/hooks/use-routes.ts`

### Proof of Delivery (POD) → `/execution/pod`
- **Page:** Partial (`/app/[locale]/execution/pod/[deliveryId]/page.tsx`)
- **Controller:** `ProofOfDeliveryController` (`/api/v1/proof-of-delivery`)
- **Endpoints:**
  - `GET /proof-of-delivery/{id}` - Get POD
  - `POST /proof-of-delivery` - Create POD
  - `POST /proof-of-delivery/{id}/signature` - Upload signature
- **API Client:** MISSING `/lib/api/execution/pod.ts`

---

## 6. FINANCE

### Invoicing → `/dashboard/finance/invoicing`
- **Page:** MISSING (nav shows `/dashboard/billing/invoices`)
- **Controllers:**
  - `InvoiceController` (`/api/v1/invoices`)
  - `InvoiceTemplateController` (`/api/v1/invoice-templates`)
  - `InvoiceActivityController` (`/api/v1/invoice-activities`)
- **Endpoints:**
  - `GET /invoices` - List invoices
  - `GET /invoices/{id}` - Invoice details
  - `POST /invoices` - Create invoice
  - `GET /invoice-templates` - List templates
  - `GET /invoices/{id}/pdf` - Generate PDF
- **API Client:** MISSING `/lib/api/finance/invoices.ts`

### Payments → `/dashboard/finance/payments`
- **Page:** MISSING (nav shows `/dashboard/billing/payments`)
- **Controllers:**
  - `PaymentController` (`/api/v1/payments`)
  - `PaymentAnalyticsController` (`/api/v1/payments/analytics`)
  - `StripeController` (`/api/v1/stripe`)
- **Endpoints:**
  - `GET /payments` - List payments
  - `GET /payments/{id}` - Payment details
  - `POST /payments` - Create payment
  - `GET /payments/analytics` - Payment analytics
- **API Client:** MISSING `/lib/api/finance/payments.ts`

---

## 7. COMPLIANCE

### Maintenance → `/dashboard/compliance/maintenance`
- **Page:** MISSING (nav shows `/dashboard/maintenance/work-orders`)
- **Controllers:**
  - `WorkOrderController` (`/api/v1/maintenance/work-orders`)
  - `MaintenanceController` (`/api/v1/maintenance`)
  - `MaintenanceReportController` (`/api/v1/maintenance/reports`)
  - `PartsController` (`/api/v1/maintenance/parts`)
  - `VendorController` (`/api/v1/maintenance/vendors`)
  - `BudgetController` (`/api/v1/maintenance/budgets`)
- **Endpoints:**
  - `GET /maintenance/work-orders` - List work orders
  - `GET /maintenance/work-orders/{id}` - Work order details
  - `POST /maintenance/work-orders` - Create work order
  - `GET /maintenance/reports` - Reports
  - `GET /maintenance/parts` - Parts inventory
- **API Client:** MISSING `/lib/api/compliance/maintenance.ts`

### Compliance → `/dashboard/compliance`
- **Page:** MISSING
- **Controllers:**
  - `ComplianceController` (`/api/compliance`)
  - `InspectionController` (`/api/v1/inspections`)
  - `HosController` (`/api/v1/hos`)
  - `DriverDocumentController` (`/api/v1/driver/documents`)
- **Endpoints:**
  - `GET /compliance/overview` - Compliance overview
  - `GET /inspections` - List inspections
  - `GET /hos/{driverId}` - Hours of service
  - `GET /driver/documents` - Driver documents
- **API Client:** MISSING `/lib/api/compliance/compliance.ts`

---

## 8. ANALYTICS

### Reports → `/dashboard/analytics/reports`
- **Page:** MISSING
- **Controllers:**
  - `AnalyticsController` (`/api/analytics`)
  - `SuperAdminReportsController` (`/api/v1/super-admin/reports`)
- **Endpoints:**
  - `GET /analytics/reports` - Available reports
  - `GET /analytics/reports/{id}` - Generate report
- **API Client:** MISSING `/lib/api/analytics/reports.ts`

### Performance (KPIs) → `/dashboard/analytics/performance`
- **Page:** MISSING (nav shows this path)
- **Controllers:**
  - `AnalyticsController` (`/api/analytics`)
  - `RouteUtilizationController` (`/api/v1/routes/utilization`)
  - `DriverMetricsController` (`/api/v1/driver-metrics`)
- **Endpoints:**
  - `GET /analytics/kpis` - Key performance indicators
  - `GET /routes/utilization` - Route utilization
  - `GET /driver-metrics` - Driver performance
- **API Client:** MISSING `/lib/api/analytics/kpis.ts`

---

## 9. WAREHOUSE

### Inventory → `/dashboard/warehouse/inventory`
- **Page:** MISSING
- **Controllers:**
  - `CargoItemController` (`/api/v1/cargo-items`)
  - `CargoSyncController` (`/api/v1/cargo`)
  - `CargoConfigurationController` (`/api/v1/companies/{companyId}/cargo-configuration`)
  - `LoadingSequenceController` (`/api/v1/loading`)
- **Endpoints:**
  - `GET /cargo-items` - List cargo items
  - `GET /cargo-items/{id}` - Item details
  - `GET /loading` - Loading sequences
- **API Client:** MISSING `/lib/api/warehouse/inventory.ts`

---

## 10. ADMIN

### Users → `/dashboard/admin/users`
- **Page:** MISSING (nav shows `/dashboard/settings/users`)
- **Controller:** `InternalUserManagementController` (`/api/v1/internal/users`)
- **Endpoints:**
  - `GET /internal/users` - List users
  - `GET /internal/users/{id}` - User details
  - `POST /internal/users` - Create user
  - `PUT /internal/users/{id}` - Update user
  - `DELETE /internal/users/{id}` - Delete user
- **API Client:** MISSING `/lib/api/admin/users.ts`

### Organization → `/dashboard/admin/companies`
- **Page:** MISSING (nav shows `/dashboard/settings/organization`)
- **Controllers:**
  - `CompanyController` (`/api/v1/companies`)
  - `CompanySettingsController` (`/api/v1/company-settings`)
- **Endpoints:**
  - `GET /companies/{id}` - Company details
  - `PUT /companies/{id}` - Update company
  - `GET /company-settings` - Get settings
  - `PUT /company-settings` - Update settings
- **API Client:** MISSING `/lib/api/admin/companies.ts`

---

## Implementation Priority

### Phase 1: Core Operations (Week 1-2)
1. **Planning:** Tours, Transport Orders
2. **Fleet:** Drivers, Vehicles
3. **Execution:** POD enhancement

### Phase 2: Business Data (Week 2-3)
4. **Masterdata:** Partners, Locations, Equipment
5. **Orders:** Sales Orders, Contracts

### Phase 3: Finance & Compliance (Week 3-4)
6. **Finance:** Invoicing, Payments
7. **Compliance:** Maintenance, Documents

### Phase 4: Analytics & Admin (Week 4-5)
8. **Analytics:** Reports, KPIs
9. **Warehouse:** Inventory
10. **Admin:** Users, Companies

---

## API Client Pattern

Each API client should follow this structure:

```typescript
// /lib/api/<domain>/<resource>.ts
import { apiClient } from "@/lib/api/client";
import type { ApiResponse } from "@/types/api";

// TypeScript interfaces matching backend DTOs
export interface ResourceDTO { /* ... */ }
export interface CreateResourceRequest { /* ... */ }

// API functions
export const resourceApi = {
  list: (params?: ListParams) =>
    apiClient.get<ResourceDTO[]>("/api/v1/resource", { params }),

  getById: (id: string) =>
    apiClient.get<ResourceDTO>(`/api/v1/resource/${id}`),

  create: (data: CreateResourceRequest) =>
    apiClient.post<ResourceDTO>("/api/v1/resource", data),

  update: (id: string, data: Partial<ResourceDTO>) =>
    apiClient.put<ResourceDTO>(`/api/v1/resource/${id}`, data),

  delete: (id: string) =>
    apiClient.delete<void>(`/api/v1/resource/${id}`),
};
```

## Page Pattern

Each page should follow the cockpit pattern:

```typescript
// /app/[locale]/dashboard/<domain>/<resource>/page.tsx
"use client";

import { useResourceList } from "@/lib/api/hooks/use-<resource>";
import { ResourceTable } from "@/components/<domain>/<resource>-table";

export default function ResourcePage() {
  const { data, isLoading, error } = useResourceList();

  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorDisplay error={error} />;

  return <ResourceTable data={data} />;
}
```

---

## Next Steps

1. ✅ Create this mapping document
2. Create API client scaffolds for all domains
3. Create page scaffolds following Next.js 16 App Router
4. Implement TypeScript types matching backend DTOs
5. Create React Query hooks for data fetching
6. Build UI components for each business action
7. Wire up German/English translations
8. Test end-to-end flows

**Total Estimated Work:** ~4-5 weeks for full implementation
