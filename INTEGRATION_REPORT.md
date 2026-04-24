# FleetCopilots Backend-Frontend Integration Report

**Generated:** 2026-04-20
**Status:** Planning Complete, Ready for Implementation

---

## Executive Summary

This report provides a comprehensive mapping of all business actions defined in the frontend navigation (`/lib/navigation.ts`) to their corresponding backend Spring Boot/Kotlin controllers and API endpoints.

**Key Statistics:**
- **Backend Controllers:** 126 controllers across 9 business domains
- **Frontend Navigation Actions:** 30+ actions across 10 business goals
- **Existing Pages:** 11 pages (cockpit, tracking, routes, auth, settings)
- **Pages to Create:** ~25 new pages
- **API Clients to Create:** ~15 new API client modules
- **Estimated Timeline:** 5-6 weeks for full implementation

---

## Complete Business Action → Controller → Endpoint Mapping

### 1. PLANNING (Transport Planning)

| Business Action | Page Path | Status | Backend Controller | API Base Path | Key Endpoints |
|----------------|-----------|--------|-------------------|---------------|---------------|
| **Cockpit** | `/dashboard/cockpit` | ✅ EXISTS | `AssignmentCockpitController` | `/api/v1/assignments/cockpit` | `GET /cockpit`, `GET /cockpit/kpis`, `POST /cockpit/actions`, `POST /cockpit/dispatch` |
| **Tours → All Tours** | `/dashboard/planning/tours` | ❌ MISSING | `RouteController` | `/api/v1/routes` | `GET /routes`, `GET /routes/{id}`, `POST /routes`, `PUT /routes/{id}`, `DELETE /routes/{id}` |
| **Tours → Open Tours** | `/dashboard/planning/tours/open` | ❌ MISSING | `RouteController` | `/api/v1/routes` | `GET /routes?status=OPEN` |
| **Tours → Tour Status** | `/dashboard/planning/tours/status` | ❌ MISSING | `RouteController` + `CockpitUtilizationController` | `/api/v1/routes`, `/api/v1/cockpit/routes/utilization` | `GET /routes?grouped=true`, `GET /cockpit/routes/utilization` |
| **Transport Orders → All TOs** | `/dashboard/planning/tos` | ❌ MISSING | `AssignmentController` | `/api/v1/assignments` | `GET /assignments`, `GET /assignments/{id}`, `POST /assignments`, `PATCH /assignments/{id}/status` |
| **Transport Orders → Grouped TOs** | `/dashboard/planning/tos/grouped` | ❌ MISSING | `AssignmentController` + `AssignmentWorkflowController` | `/api/v1/assignments`, `/api/v2/assignments/workflows` | `GET /assignments?grouped=true` |

**Additional Planning Controllers:**
- `RouteTemplateController` (`/api/v1/route-templates`) - Route templates for recurring tours
- `RouteManagementController` (`/api/v1/route-management`) - Route optimization & management
- `GanttVisualizationController` (`/api/v1/gantt`) - Gantt chart data for planning view
- `DynamicSchedulerController` (`/api/v1/scheduling`) - Dynamic scheduling engine
- `WorkflowSchedulerController` (`/api/v2/scheduling`) - Workflow-based scheduling
- `OnDemandSchedulingController` (`/api/v1/orders/workflow`) - On-demand order scheduling
- `LoadPlanningController` (`/api/v1/load-planning`) - Load optimization
- `LoadingSequenceController` (`/api/v1/loading`) - Loading sequence optimization
- `PlanningGroupController` (`/api/v1/planning-groups`) - Planning group management
- `AvailabilityWorkbenchController` (`/api/v1/availability`) - Resource availability workbench

---

### 2. MASTERDATA (Master Data)

| Business Action | Page Path | Status | Backend Controller | API Base Path | Key Endpoints |
|----------------|-----------|--------|-------------------|---------------|---------------|
| **Business Partners → Customers** | `/dashboard/masterdata/customers` | ❌ MISSING | `CustomerController` | `/api/v1/customers` | `GET /customers`, `GET /customers/{id}`, `POST /customers`, `PUT /customers/{id}`, `GET /customers/statistics` |
| **Business Partners → Carriers** | `/dashboard/masterdata/carriers` | ❌ MISSING | `CarrierController` | `/api/v1/carriers` | `GET /carriers`, `GET /carriers/{id}`, `POST /carriers`, `POST /carriers/{id}/activate`, `POST /carriers/{id}/suspend`, `GET /carriers/search-lanes` |
| **Locations** | `/dashboard/masterdata/locations` | ❌ MISSING | `LocationController` | `/api/v1/locations` | `GET /locations`, `GET /locations/{id}`, `POST /locations`, `PUT /locations/{id}` |
| **Equipment** | `/dashboard/masterdata/equipment` | ❌ MISSING | `VehicleController`, `TrailerController`, `TractorTrailerController` | `/api/v1/vehicles`, `/api/v1/trailers`, `/api/v1/combinations` | `GET /vehicles`, `GET /trailers`, `GET /combinations` |

**Additional Masterdata Controllers:**
- `LocationGeocodeController` (`/api/v1/locations/geocode`) - Address geocoding
- `DriverController` (`/api/v1/drivers`) - Driver management (see Fleet section)
- `DriverAvailabilityPatternController` (`/api/v1/drivers/availability-patterns`) - Driver availability patterns
- `DriverAvailabilityInstanceController` (`/api/v1/drivers/availability-instances`) - Driver availability instances
- `VehicleAvailabilityPatternController` (`/api/v1/vehicles/availability-patterns`) - Vehicle availability patterns
- `VehicleAvailabilityInstanceController` (`/api/v1/vehicles/availability-instances`) - Vehicle availability instances
- `CompanyController` (`/api/v1/companies`) - Company management
- `CargoConfigurationController` (`/api/v1/companies/{companyId}/cargo-configuration`) - Cargo configuration
- `AvvController` (`/api/v1/avv`) - AVV (German logistics standard) management

---

### 3. ORDERS (Orders)

| Business Action | Page Path | Status | Backend Controller | API Base Path | Key Endpoints |
|----------------|-----------|--------|-------------------|---------------|---------------|
| **Sales Orders** | `/dashboard/orders/sales` | ❌ MISSING | `ShipmentController` | `/api/v1/shipments` | `GET /shipments`, `GET /shipments/{id}`, `POST /shipments`, `PUT /shipments/{id}`, `PATCH /shipments/{id}/status`, `POST /shipments/tender`, `POST /shipments/tenders/{id}/award` |
| **Contracts** | `/dashboard/orders/contracts` | ❌ MISSING | `ContractNumberController`, `ContractPatternController`, `ContractOrchestrationController`, `ContractCreationController` | `/api/v1/contracts`, `/api/v1/contracts/{id}/orchestration` | `GET /contracts`, `GET /contracts/{id}`, `POST /contracts`, `GET /contracts/{id}/orchestration` |

**Additional Orders Controllers:**
- `LoadTenderController` - Load tendering to carriers (integrated in ShipmentController)
- `DeliveryOrderController` - Delivery order management
- `OrderTimelineController` - Order timeline/audit trail
- `OrderWorkflowController` - Order workflow orchestration
- `DeliverySlotController` - Delivery slot management
- `CustomerWorkflowController` (`/api/v2/customers/workflows`) - Customer-specific workflows

---

### 4. FLEET (Fleet & Assets)

| Business Action | Page Path | Status | Backend Controller | API Base Path | Key Endpoints |
|----------------|-----------|--------|-------------------|---------------|---------------|
| **Vehicles** | `/dashboard/fleet/vehicles` | ❌ MISSING | `VehicleController` | `/api/v1/vehicles` | `GET /vehicles`, `GET /vehicles/{id}`, `POST /vehicles`, `PUT /vehicles/{id}`, `GET /vehicles/availability-patterns` |
| **Telematics** | `/dashboard/telematics` | ❌ MISSING | `TelematicsController`, `DriverLocationController`, `VehicleHistoryController` | `/api/v1/telematics`, `/api/v1/telematics/drivers`, `/api/v1/telematics/history` | `GET /telematics/vehicles/{id}/live`, `GET /telematics/drivers/{id}/location`, `GET /telematics/history` |

**Note:** Navigation shows "Drivers" action, but no matching page path. Drivers are managed via `DriverController` (`/api/v1/drivers`).

**Additional Fleet Controllers:**
- `FleetDashboardController` (`/api/v1/dashboard/fleet`) - Fleet dashboard metrics
- `SubscriptionController` (`/api/v1/subscription`) - Fleet subscriptions
- `TruckSubscriptionController` (`/api/v1/subscriptions`) - Truck-specific subscriptions
- `VehicleRebalancingController` (`/api/v1/routes/rebalancing`) - Vehicle rebalancing optimization
- `TelematicsStompController` - Real-time telematics via STOMP/WebSocket
- `FuelTransactionController` (`/api/v1/fuel-transactions`) - Fuel transaction tracking

---

### 5. EXECUTION (Execution)

| Business Action | Page Path | Status | Backend Controller | API Base Path | Key Endpoints |
|----------------|-----------|--------|-------------------|---------------|---------------|
| **Live Map** | `/execution/map` | ❌ MISSING (nav path differs from existing) | `RouteTrackingController` | `/api/v1/tracking` | `GET /tracking/routes/{id}`, `GET /tracking/vehicles` |
| **Route Progress** | `/execution/routes` | ✅ EXISTS | `RouteProgressController`, `RouteProgressDispatchController` | `/api/v1/driver/route-progress`, `/api/v1/dispatch/route-progress` | `GET /driver/route-progress`, `POST /driver/route-progress/update`, `GET /dispatch/route-progress` |
| **POD (implied)** | `/execution/pod` | ⚠️ PARTIAL | `ProofOfDeliveryController` | `/api/v1/proof-of-delivery` | `GET /proof-of-delivery/{id}`, `POST /proof-of-delivery`, `POST /proof-of-delivery/{id}/signature` |

**Additional Execution Controllers:**
- `DriverAppController` (`/api/v1/driver`) - Driver mobile app endpoints
- `DriverLocationController` (`/api/v1/telematics/drivers`) - Real-time driver location
- `GeofenceController` (`/api/v1/geofences`) - Geofence management
- `EmergencyController` (`/api/v1/admin/emergency`) - Emergency management
- `EmergencyAlertController` (`/api/v1/emergency-alerts`) - Emergency alerts
- `SecureChatController` (`/api/v1/secure-chat`) - Secure driver-dispatcher chat

**Note:** Existing page is `/app/[locale]/execution/tracking/page.tsx` but nav shows `/execution/map`. There's also `/app/[locale]/execution/routes/page.tsx` matching the nav.

---

### 6. FINANCE (Finance)

| Business Action | Page Path | Status | Backend Controller | API Base Path | Key Endpoints |
|----------------|-----------|--------|-------------------|---------------|---------------|
| **Invoicing** | `/dashboard/billing/invoices` | ❌ MISSING | `InvoiceController`, `InvoiceTemplateController`, `InvoiceActivityController` | `/api/v1/invoices`, `/api/v1/invoice-templates` | `GET /invoices`, `GET /invoices/{id}`, `POST /invoices`, `GET /invoice-templates`, `GET /invoices/{id}/pdf` |
| **Payments** | `/dashboard/billing/payments` | ❌ MISSING | `PaymentController`, `PaymentAnalyticsController`, `StripeController` | `/api/v1/payments`, `/api/v1/stripe` | `GET /payments`, `GET /payments/{id}`, `POST /payments`, `GET /payments/analytics` |

**Additional Finance Controllers:**
- `DocumentController` (`/api/v1/documents`) - Financial document management
- `DatevController` (`/api/v1/datev`) - DATEV export for German accounting
- `RouteCostController` (`/api/v1/companies/{companyId}/routes/costs`) - Route cost calculation
- `InvoiceDraftStompController` - Real-time invoice draft updates via WebSocket
- `TemplatePreviewStompController` - Real-time template preview via WebSocket

---

### 7. COMPLIANCE (Maintenance)

| Business Action | Page Path | Status | Backend Controller | API Base Path | Key Endpoints |
|----------------|-----------|--------|-------------------|---------------|---------------|
| **Work Orders** | `/dashboard/maintenance/work-orders` | ❌ MISSING | `WorkOrderController`, `MaintenanceController` | `/api/v1/maintenance/work-orders`, `/api/v1/maintenance` | `GET /maintenance/work-orders`, `GET /maintenance/work-orders/{id}`, `POST /maintenance/work-orders` |
| **Compliance** | `/dashboard/compliance` | ❌ MISSING | `ComplianceController`, `InspectionController`, `HosController`, `DriverDocumentController` | `/api/compliance`, `/api/v1/inspections`, `/api/v1/hos`, `/api/v1/driver/documents` | `GET /compliance/overview`, `GET /inspections`, `GET /hos/{driverId}`, `GET /driver/documents` |

**Additional Compliance Controllers:**
- `MaintenanceReportController` (`/api/v1/maintenance/reports`) - Maintenance reports
- `PartsController` (`/api/v1/maintenance/parts`) - Parts inventory
- `VendorController` (`/api/v1/maintenance/vendors`) - Maintenance vendors
- `BudgetController` (`/api/v1/maintenance/budgets`) - Maintenance budgets
- `DriverMaintenanceController` (`/api/v1/driver/maintenance`) - Driver-specific maintenance

---

### 8. ANALYTICS (Statistics)

| Business Action | Page Path | Status | Backend Controller | API Base Path | Key Endpoints |
|----------------|-----------|--------|-------------------|---------------|---------------|
| **Performance** | `/dashboard/analytics/performance` | ❌ MISSING | `AnalyticsController`, `RouteUtilizationController`, `DriverMetricsController` | `/api/analytics`, `/api/v1/routes/utilization`, `/api/v1/driver-metrics` | `GET /analytics/kpis`, `GET /routes/utilization`, `GET /driver-metrics` |

**Additional Analytics Controllers:**
- `AuditController` (`/api/v1/audit`) - Audit trail/logs
- `RouteDecisionTimelineController` (`/api/v1/routes/{routeId}/decisions`) - Route decision timeline
- `SuperAdminReportsController` (`/api/v1/super-admin/reports`) - Admin-level reports

**Note:** Navigation only shows "Performance" action. No separate "Reports" or "KPIs" pages defined.

---

### 9. WAREHOUSE (Warehouse)

| Business Action | Page Path | Status | Backend Controller | API Base Path | Key Endpoints |
|----------------|-----------|--------|-------------------|---------------|---------------|
| **Inventory** | `/dashboard/warehouse/inventory` | ❌ MISSING | `CargoItemController`, `CargoSyncController`, `LoadingSequenceController` | `/api/v1/cargo-items`, `/api/v1/cargo`, `/api/v1/loading` | `GET /cargo-items`, `GET /cargo-items/{id}`, `GET /loading` |

**Additional Warehouse Controllers:**
- `BeverageCargoManagementController` (`/api/v1/companies/{companyId}/cargo/beverage`) - Beverage-specific cargo
- `CargoConfigurationController` (`/api/v1/companies/{companyId}/cargo-configuration`) - Cargo configuration

---

### 10. ADMIN (Administration)

| Business Action | Page Path | Status | Backend Controller | API Base Path | Key Endpoints |
|----------------|-----------|--------|-------------------|---------------|---------------|
| **Users** | `/dashboard/settings/users` | ❌ MISSING | `InternalUserManagementController`, `AuthController` | `/api/v1/internal/users`, `/api/v1/internal/auth` | `GET /internal/users`, `GET /internal/users/{id}`, `POST /internal/users`, `PUT /internal/users/{id}`, `DELETE /internal/users/{id}` |
| **Organization** | `/dashboard/settings/organization` | ❌ MISSING | `CompanyController`, `CompanySettingsController` | `/api/v1/companies`, `/api/v1/company-settings` | `GET /companies/{id}`, `PUT /companies/{id}`, `GET /company-settings`, `PUT /company-settings` |

**Additional Admin Controllers (Super Admin):**
- `SuperAdminController` (`/api/v1/super-admin`) - Super admin dashboard
- `SuperAdminMonitoringController` (`/api/v1/super-admin/monitoring`) - System monitoring
- `SuperAdminLogStreamController` (`/api/v1/super-admin/logs`) - Log streaming
- `SuperAdminAuditController` (`/api/v1/super-admin/audit`) - Audit logs
- `SuperAdminTeamController` (`/api/v1/super-admin/team`) - Team management
- `SuperAdminInvoiceController` (`/api/v1/super-admin/invoices`) - Invoice management
- `SuperAdminVehicleController` (`/api/v1/super-admin/vehicles`) - Vehicle management
- `SuperAdminAnnouncementController` (`/api/v1/super-admin/announcements`) - System announcements
- `SuperAdminSupportTicketController` (`/api/v1/super-admin/support`) - Support tickets
- `SuperAdminInternalTicketController` (`/api/v1/super-admin/internal-tickets`) - Internal tickets
- `SuperAdminReportsController` (`/api/v1/super-admin/reports`) - Admin reports
- `MfaController` - Multi-factor authentication
- `GdprController` - GDPR compliance
- `NotificationController` (`/api/v1/notifications`) - User notifications
- `FilterMonitoringController` (`/api/v1/admin/filter-monitoring`) - Filter monitoring

---

## System Controllers (Not in Navigation)

These controllers support system-level functionality but aren't directly mapped to user-facing nav actions:

| Controller | API Base Path | Purpose |
|-----------|---------------|---------|
| `HealthController` | `/api/v1/health` | Health checks |
| `ConnectionPoolHealthController` | `/api/v1/admin/health` | Connection pool health |
| `FaviconController` | `/favicon.ico` | Favicon serving |
| `WeatherController` | `/api/weather` | Weather data integration |
| `FileImportController` | `/api/v1/import` | File import functionality |
| `CacheManagementController` | `/api/v1/cache` | Cache management |
| `EventReschedulingController` | `/api/v1/reschedule-events` | Event rescheduling |
| `CustomerPortalController` | `/api/v1/customer-portal` | Customer portal endpoints |
| `CustomerInvitationController` | `/api/v1/customers/invitations` | Customer invitations |
| `PublicLeadsController` | `/api/v1/public/leads` | Public lead capture |
| `WebsiteLeadAdminController` | `/api/v1/super-admin/leads` | Website lead management |

---

## Missing API Clients to Create

Based on the mapping, these API client modules need to be created:

1. **Planning:**
   - `/lib/api/planning/tours.ts` - Routes/tours management
   - `/lib/api/planning/transport-orders.ts` - Transport orders/assignments

2. **Masterdata:**
   - `/lib/api/masterdata/partners.ts` - Customers & carriers
   - `/lib/api/masterdata/locations.ts` - Locations
   - `/lib/api/masterdata/equipment.ts` - Vehicles, trailers, combinations

3. **Orders:**
   - `/lib/api/orders/sales.ts` - Shipments/sales orders
   - `/lib/api/orders/contracts.ts` - Contracts

4. **Fleet:**
   - `/lib/api/fleet/drivers.ts` - Driver management
   - `/lib/api/fleet/vehicles.ts` - Vehicle management
   - `/lib/api/fleet/telematics.ts` - Telematics data

5. **Finance:**
   - `/lib/api/finance/invoices.ts` - Invoicing
   - `/lib/api/finance/payments.ts` - Payments

6. **Compliance:**
   - `/lib/api/compliance/maintenance.ts` - Work orders & maintenance
   - `/lib/api/compliance/compliance.ts` - Compliance & inspections

7. **Analytics:**
   - `/lib/api/analytics/kpis.ts` - KPIs & performance metrics

8. **Warehouse:**
   - `/lib/api/warehouse/inventory.ts` - Cargo & inventory

9. **Admin:**
   - `/lib/api/admin/users.ts` - User management
   - `/lib/api/admin/companies.ts` - Company management

**Total:** ~17 new API client modules

---

## Missing Pages to Create

Based on the mapping, these pages need to be created:

1. **Planning:** (5 pages)
   - `/app/[locale]/dashboard/planning/tours/page.tsx`
   - `/app/[locale]/dashboard/planning/tours/open/page.tsx`
   - `/app/[locale]/dashboard/planning/tours/status/page.tsx`
   - `/app/[locale]/dashboard/planning/tos/page.tsx`
   - `/app/[locale]/dashboard/planning/tos/grouped/page.tsx`

2. **Masterdata:** (5 pages)
   - `/app/[locale]/dashboard/masterdata/partners/page.tsx`
   - `/app/[locale]/dashboard/masterdata/customers/page.tsx`
   - `/app/[locale]/dashboard/masterdata/carriers/page.tsx`
   - `/app/[locale]/dashboard/masterdata/locations/page.tsx`
   - `/app/[locale]/dashboard/masterdata/equipment/page.tsx`

3. **Orders:** (2 pages)
   - `/app/[locale]/dashboard/orders/sales/page.tsx`
   - `/app/[locale]/dashboard/orders/contracts/page.tsx`

4. **Fleet:** (3 pages)
   - `/app/[locale]/dashboard/fleet/drivers/page.tsx`
   - `/app/[locale]/dashboard/fleet/vehicles/page.tsx`
   - `/app/[locale]/dashboard/telematics/page.tsx`

5. **Execution:** (1 page - fix nav path)
   - Existing `/execution/tracking` should map to nav's `/execution/map` OR update nav

6. **Finance:** (2 pages)
   - `/app/[locale]/dashboard/billing/invoices/page.tsx`
   - `/app/[locale]/dashboard/billing/payments/page.tsx`

7. **Compliance:** (2 pages)
   - `/app/[locale]/dashboard/maintenance/work-orders/page.tsx`
   - `/app/[locale]/dashboard/compliance/page.tsx`

8. **Analytics:** (1 page)
   - `/app/[locale]/dashboard/analytics/performance/page.tsx`

9. **Warehouse:** (1 page)
   - `/app/[locale]/dashboard/warehouse/inventory/page.tsx`

10. **Admin:** (2 pages)
    - `/app/[locale]/dashboard/settings/users/page.tsx`
    - `/app/[locale]/dashboard/settings/organization/page.tsx`

**Total:** ~24 new pages

---

## Shared Components Needed

To support the new pages, these shared components should be created:

1. **Data Tables:**
   - `/components/shared/data-table.tsx` - Generic sortable/filterable table
   - `/components/shared/table-pagination.tsx` - Pagination controls
   - `/components/shared/table-filters.tsx` - Filter sidebar

2. **Forms:**
   - `/components/shared/form/form-field.tsx` - Generic form field wrapper
   - `/components/shared/form/form-select.tsx` - Select dropdown
   - `/components/shared/form/form-date-picker.tsx` - Date picker
   - `/components/shared/form/form-textarea.tsx` - Textarea
   - `/components/shared/form/form-checkbox.tsx` - Checkbox
   - `/components/shared/form/form-radio-group.tsx` - Radio group

3. **Loading States:**
   - `/components/shared/loading-spinner.tsx` - Spinner for full-page loads
   - `/components/shared/loading-skeleton.tsx` - Skeleton for tables/cards
   - `/components/shared/loading-dots.tsx` - Inline loading indicator

4. **Error Handling:**
   - `/components/shared/error-display.tsx` - Error message display
   - `/components/shared/error-boundary.tsx` - Error boundary wrapper
   - `/components/shared/empty-state.tsx` - Empty state (no data)

5. **Dialogs/Modals:**
   - `/components/shared/confirm-dialog.tsx` - Confirmation dialog
   - `/components/shared/form-dialog.tsx` - Form in dialog
   - `/components/shared/detail-drawer.tsx` - Detail view drawer

6. **Status Indicators:**
   - `/components/shared/status-badge.tsx` - Color-coded status badges
   - `/components/shared/priority-badge.tsx` - Priority indicators

---

## Translation Keys Needed

Approximate translation keys required (per language):

- **Planning:** ~50 keys (tours, TOs, filters, actions)
- **Masterdata:** ~80 keys (customers, carriers, locations, equipment)
- **Orders:** ~60 keys (sales orders, contracts, tendering)
- **Fleet:** ~70 keys (drivers, vehicles, telematics)
- **Execution:** ~40 keys (tracking, progress, POD)
- **Finance:** ~60 keys (invoices, payments, templates)
- **Compliance:** ~70 keys (maintenance, inspections, HOS, documents)
- **Analytics:** ~40 keys (KPIs, reports, charts)
- **Warehouse:** ~30 keys (inventory, cargo, loading)
- **Admin:** ~50 keys (users, companies, settings)
- **Shared/Common:** ~100 keys (tables, forms, errors, actions)

**Total Estimated:** ~650 translation keys (DE + EN)

---

## Implementation Timeline

### Phase 1: Foundation (Week 1)
- ✅ Mapping documentation complete
- ✅ Implementation plan complete
- Create shared components (tables, forms, loading, errors)
- Set up base API client types
- Create translation key structure

### Phase 2: Core Operations (Weeks 2-3)
- **Planning:** Tours, Transport Orders (5 pages, 2 API clients)
- **Fleet:** Drivers, Vehicles (3 pages, 2 API clients)
- **Execution:** POD enhancement (1 page fix, 1 API client)

### Phase 3: Business Data (Weeks 3-4)
- **Masterdata:** Partners, Locations, Equipment (5 pages, 3 API clients)
- **Orders:** Sales Orders, Contracts (2 pages, 2 API clients)

### Phase 4: Finance & Compliance (Weeks 4-5)
- **Finance:** Invoicing, Payments (2 pages, 2 API clients)
- **Compliance:** Maintenance, Documents (2 pages, 2 API clients)

### Phase 5: Analytics & Admin (Weeks 5-6)
- **Analytics:** Performance KPIs (1 page, 1 API client)
- **Warehouse:** Inventory (1 page, 1 API client)
- **Admin:** Users, Companies (2 pages, 2 API clients)

### Phase 6: Polish & Testing (Week 6)
- End-to-end testing
- Translation completeness
- Type-checking all new code
- Build verification
- Performance optimization
- Documentation updates

**Total Timeline:** 6 weeks (can be parallelized with multiple developers)

---

## Risk Assessment

### Low Risk:
- ✅ Backend API is fully documented with Swagger
- ✅ Controllers follow consistent patterns
- ✅ Existing authentication via httpOnly cookies
- ✅ Existing API client infrastructure

### Medium Risk:
- ⚠️ 362 pre-existing TS errors (must not remove `ignoreBuildErrors: true`)
- ⚠️ Large scope (24 pages + 17 API clients)
- ⚠️ Translation completeness (650+ keys)

### High Risk:
- None identified

### Mitigations:
1. Create pages incrementally, one domain at a time
2. Reuse shared components across domains
3. Use backend DTOs as TypeScript interface source
4. Keep cockpit-critical files type-clean
5. Test each page immediately after creation

---

## Dependencies & Prerequisites

### Already Available:
- ✅ `@tanstack/react-query` - Data fetching
- ✅ `@tanstack/react-table` - Table management
- ✅ `react-hook-form` - Form handling
- ✅ `zod` - Schema validation
- ✅ `@fluentui/react-icons` - Icons
- ✅ Custom `LocalizationContext` for DE/EN
- ✅ `apiClient` with cookie-based auth

### To Verify:
- Date picker library (exists in project?)
- Chart library for analytics (exists?)
- PDF viewer for invoices (exists?)

---

## Success Criteria

1. ✅ All 30+ navigation actions route to functional pages
2. ✅ All pages call correct backend controllers
3. ✅ All API responses properly typed (TypeScript)
4. ✅ All UI strings have DE + EN translations (Sie-form)
5. ✅ `pnpm tsc --noEmit` passes for all new files
6. ✅ `pnpm build` succeeds
7. ✅ No new TypeScript errors in cockpit-critical files
8. ✅ No regressions in existing pages (cockpit, tracking, routes)

---

## Next Steps

1. **Week 1 - Foundation:**
   - Create shared components directory
   - Set up API client type definitions
   - Create translation key structure file
   - Review and approve with team

2. **Week 2 - Start Phase 2:**
   - Begin with Planning domain (tours & TOs)
   - Create first API clients and pages
   - Establish patterns for other developers

3. **Parallel Development:**
   - Multiple developers can work on different domains simultaneously
   - Each domain is independent (Planning, Masterdata, Orders, etc.)
   - Share and reuse common components

---

## Appendix: Backend Controller Organization

### By Domain:

**Planning Controllers (12):**
`AssignmentCockpitController`, `AssignmentController`, `AssignmentWorkflowController`, `RouteController`, `RouteTemplateController`, `RouteManagementController`, `GanttVisualizationController`, `DynamicSchedulerController`, `WorkflowSchedulerController`, `OnDemandSchedulingController`, `LoadPlanningController`, `LoadingSequenceController`, `PlanningGroupController`, `AvailabilityWorkbenchController`, `CockpitUtilizationController`, `WorkflowController`, `ManualWorkflowController`, `ScheduleController`

**Masterdata Controllers (11):**
`CustomerController`, `CarrierController`, `LocationController`, `LocationGeocodeController`, `VehicleController`, `TrailerController`, `TractorTrailerController`, `DriverController`, `CompanyController`, `CargoConfigurationController`, `AvvController`, `DriverAvailabilityPatternController`, `DriverAvailabilityInstanceController`, `VehicleAvailabilityPatternController`, `VehicleAvailabilityInstanceController`

**Orders Controllers (8):**
`ShipmentController`, `ContractNumberController`, `ContractPatternController`, `ContractOrchestrationController`, `ContractCreationController`, `LoadTenderController`, `DeliveryOrderController`, `OrderTimelineController`, `OrderWorkflowController`, `DeliverySlotController`, `CustomerWorkflowController`

**Fleet Controllers (7):**
`FleetDashboardController`, `SubscriptionController`, `TruckSubscriptionController`, `VehicleRebalancingController`, `TelematicsController`, `DriverLocationController`, `VehicleHistoryController`, `TelematicsStompController`, `FuelTransactionController`

**Execution Controllers (9):**
`RouteTrackingController`, `RouteProgressController`, `RouteProgressDispatchController`, `ProofOfDeliveryController`, `DriverAppController`, `GeofenceController`, `EmergencyController`, `EmergencyAlertController`, `SecureChatController`

**Finance Controllers (9):**
`InvoiceController`, `InvoiceTemplateController`, `InvoiceActivityController`, `PaymentController`, `PaymentAnalyticsController`, `StripeController`, `DocumentController`, `DatevController`, `RouteCostController`, `InvoiceDraftStompController`, `TemplatePreviewStompController`

**Compliance Controllers (9):**
`ComplianceController`, `WorkOrderController`, `MaintenanceController`, `MaintenanceReportController`, `PartsController`, `VendorController`, `BudgetController`, `InspectionController`, `HosController`, `DriverDocumentController`, `DriverMaintenanceController`

**Analytics Controllers (5):**
`AnalyticsController`, `AuditController`, `RouteUtilizationController`, `DriverMetricsController`, `RouteDecisionTimelineController`, `SuperAdminReportsController`

**Warehouse Controllers (4):**
`CargoItemController`, `CargoSyncController`, `LoadingSequenceController`, `BeverageCargoManagementController`

**Admin Controllers (19):**
`InternalUserManagementController`, `AuthController`, `InternalAuthController`, `CompanyController`, `CompanySettingsController`, `SuperAdminController`, `SuperAdminMonitoringController`, `SuperAdminLogStreamController`, `SuperAdminAuditController`, `SuperAdminTeamController`, `SuperAdminInvoiceController`, `SuperAdminVehicleController`, `SuperAdminAnnouncementController`, `SuperAdminSupportTicketController`, `SuperAdminInternalTicketController`, `SuperAdminReportsController`, `MfaController`, `GdprController`, `NotificationController`, `FilterMonitoringController`

**System Controllers (9):**
`HealthController`, `ConnectionPoolHealthController`, `FaviconController`, `WeatherController`, `FileImportController`, `CacheManagementController`, `EventReschedulingController`, `CustomerPortalController`, `CustomerInvitationController`, `PublicLeadsController`, `WebsiteLeadAdminController`

---

**Report End**
