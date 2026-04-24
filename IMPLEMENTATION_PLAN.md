# Implementation Plan: Backend-Frontend Integration

**Status:** Phase 1 Planning Complete
**Target:** Wire all navigation actions to backend controllers

---

## Phase 1: Core Planning & Fleet (Priority 1)

### 1.1 Planning - Tours Management

**Files to Create:**

```
/lib/api/planning/
  ├── tours.ts            # Route/tour API client
  └── types.ts            # TypeScript interfaces

/app/[locale]/dashboard/planning/tours/
  ├── page.tsx            # All tours list
  ├── open/
  │   └── page.tsx        # Open tours only
  └── status/
      └── page.tsx        # Tour status overview

/components/planning/
  ├── tour-list.tsx       # Tours table component
  ├── tour-filters.tsx    # Filter sidebar
  └── tour-card.tsx       # Individual tour card

/lib/hooks/planning/
  └── use-tours.ts        # React Query hooks
```

**Backend Endpoints:**
- `GET /api/v1/routes` → List tours
- `GET /api/v1/routes/{id}` → Tour details
- `POST /api/v1/routes` → Create tour
- `PUT /api/v1/routes/{id}` → Update tour
- `DELETE /api/v1/routes/{id}` → Delete tour

**Translations Required:**
```typescript
{
  "de": {
    "planning.tours.title": "Touren",
    "planning.tours.all": "Alle Touren",
    "planning.tours.open": "Offene Touren",
    "planning.tours.status": "Tourenstatus"
  },
  "en": {
    "planning.tours.title": "Tours",
    "planning.tours.all": "All Tours",
    "planning.tours.open": "Open Tours",
    "planning.tours.status": "Tour Status"
  }
}
```

---

### 1.2 Planning - Transport Orders (TOs)

**Files to Create:**

```
/lib/api/planning/
  ├── transport-orders.ts # Assignment API client
  └── types.ts           # Reuse/extend

/app/[locale]/dashboard/planning/tos/
  ├── page.tsx           # All TOs
  └── grouped/
      └── page.tsx       # Grouped TOs

/components/planning/
  ├── to-list.tsx        # TOs table
  ├── to-group-card.tsx  # Grouped view card
  └── to-actions.tsx     # Quick actions menu
```

**Backend Endpoints:**
- `GET /api/v1/assignments` → List TOs
- `GET /api/v1/assignments/{id}` → TO details
- `POST /api/v1/assignments` → Create TO
- `PATCH /api/v1/assignments/{id}/status` → Update status

---

### 1.3 Fleet - Drivers

**Files to Create:**

```
/lib/api/fleet/
  ├── drivers.ts         # Driver API client
  └── types.ts           # Driver DTOs

/app/[locale]/dashboard/fleet/drivers/
  └── page.tsx           # Driver list

/components/fleet/
  ├── driver-list.tsx    # Drivers table
  ├── driver-form.tsx    # Create/edit form
  └── driver-card.tsx    # Driver detail card
```

**Backend Endpoints:**
- `GET /api/v1/drivers` → List drivers
- `GET /api/v1/drivers/{id}` → Driver details
- `POST /api/v1/drivers` → Create driver
- `PUT /api/v1/drivers/{id}` → Update driver

---

### 1.4 Fleet - Vehicles

**Files to Create:**

```
/lib/api/fleet/
  └── vehicles.ts        # Vehicle API client

/app/[locale]/dashboard/fleet/vehicles/
  └── page.tsx           # Vehicle list

/components/fleet/
  ├── vehicle-list.tsx   # Vehicles table
  ├── vehicle-form.tsx   # Create/edit form
  └── vehicle-card.tsx   # Vehicle detail card
```

**Backend Endpoints:**
- `GET /api/v1/vehicles` → List vehicles
- `GET /api/v1/vehicles/{id}` → Vehicle details
- `POST /api/v1/vehicles` → Create vehicle
- `PUT /api/v1/vehicles/{id}` → Update vehicle

---

## Phase 2: Masterdata & Orders (Priority 2)

### 2.1 Masterdata - Business Partners

**Files to Create:**

```
/lib/api/masterdata/
  ├── customers.ts       # Customer API client
  ├── carriers.ts        # Carrier API client
  └── types.ts           # Partner DTOs

/app/[locale]/dashboard/masterdata/
  ├── partners/
  │   └── page.tsx       # Combined view (tabs)
  ├── customers/
  │   └── page.tsx       # Customers only
  └── carriers/
      └── page.tsx       # Carriers only

/components/masterdata/
  ├── partner-tabs.tsx   # Tab switcher
  ├── customer-list.tsx  # Customers table
  └── carrier-list.tsx   # Carriers table
```

---

### 2.2 Masterdata - Locations

**Files to Create:**

```
/lib/api/masterdata/
  └── locations.ts       # Location API client

/app/[locale]/dashboard/masterdata/locations/
  └── page.tsx           # Location list

/components/masterdata/
  ├── location-list.tsx  # Locations table
  ├── location-form.tsx  # Create/edit form
  └── location-map.tsx   # Map view
```

---

### 2.3 Orders - Sales Orders

**Files to Create:**

```
/lib/api/orders/
  ├── shipments.ts       # Shipment API client
  └── types.ts           # Order DTOs

/app/[locale]/dashboard/orders/sales/
  └── page.tsx           # Sales orders list

/components/orders/
  ├── sales-order-list.tsx   # Orders table
  ├── tender-dialog.tsx      # Tender to carriers
  └── shipment-form.tsx      # Create/edit form
```

---

## Phase 3: Finance & Compliance (Priority 3)

### 3.1 Finance - Invoicing

**Files to Create:**

```
/lib/api/finance/
  ├── invoices.ts        # Invoice API client
  ├── templates.ts       # Template API client
  └── types.ts           # Finance DTOs

/app/[locale]/dashboard/billing/invoices/
  └── page.tsx           # Invoice list

/components/finance/
  ├── invoice-list.tsx   # Invoices table
  ├── invoice-form.tsx   # Create form
  └── invoice-pdf.tsx    # PDF preview
```

---

### 3.2 Compliance - Maintenance

**Files to Create:**

```
/lib/api/compliance/
  ├── maintenance.ts     # Work order API client
  └── types.ts           # Compliance DTOs

/app/[locale]/dashboard/maintenance/work-orders/
  └── page.tsx           # Work orders list

/components/compliance/
  ├── work-order-list.tsx    # Work orders table
  ├── work-order-form.tsx    # Create form
  └── maintenance-schedule.tsx # Schedule view
```

---

## Phase 4: Analytics, Warehouse, Admin (Priority 4)

### 4.1 Analytics - Performance KPIs

**Files to Create:**

```
/lib/api/analytics/
  ├── kpis.ts            # KPI API client
  └── types.ts           # Analytics DTOs

/app/[locale]/dashboard/analytics/performance/
  └── page.tsx           # KPI dashboard

/components/analytics/
  ├── kpi-card.tsx       # Individual KPI
  ├── performance-chart.tsx # Charts
  └── metrics-grid.tsx   # Grid layout
```

---

## Shared Components to Create

### 1. Data Tables
```typescript
// /components/shared/data-table.tsx
// Reusable table with sorting, filtering, pagination
// Based on TanStack Table (already in project)
```

### 2. Forms
```typescript
// /components/shared/form/
//   ├── form-field.tsx
//   ├── form-select.tsx
//   ├── form-date-picker.tsx
//   └── form-textarea.tsx
// Based on React Hook Form + Zod validation
```

### 3. Loading States
```typescript
// /components/shared/loading-spinner.tsx
// /components/shared/loading-skeleton.tsx
```

### 4. Error Handling
```typescript
// /components/shared/error-display.tsx
// /components/shared/error-boundary.tsx
```

---

## API Client Base Template

```typescript
// /lib/api/<domain>/<resource>.ts
import { apiClient } from "@/lib/api/client";
import type { ApiResponse } from "@/types/api";

export interface Resource {
  id: string;
  name: string;
  // ... backend DTO fields
}

export interface CreateResourceRequest {
  name: string;
  // ... backend DTO fields
}

export interface ListResourceParams {
  page?: number;
  size?: number;
  search?: string;
  sortBy?: string;
  sortDir?: "asc" | "desc";
}

export const resourceApi = {
  list: async (params?: ListResourceParams) => {
    const queryParams = new URLSearchParams();
    if (params?.page !== undefined) queryParams.set("page", params.page.toString());
    if (params?.size !== undefined) queryParams.set("size", params.size.toString());
    if (params?.search) queryParams.set("search", params.search);
    if (params?.sortBy) queryParams.set("sortBy", params.sortBy);
    if (params?.sortDir) queryParams.set("sortDir", params.sortDir);

    return apiClient.get<{
      success: boolean;
      message: string;
      items: Resource[];
      totalElements: number;
      totalPages: number;
      currentPage: number;
      pageSize: number;
    }>(`/api/v1/resources?${queryParams.toString()}`);
  },

  getById: async (id: string) => {
    return apiClient.get<{
      success: boolean;
      message: string;
      item: Resource;
    }>(`/api/v1/resources/${id}`);
  },

  create: async (data: CreateResourceRequest) => {
    return apiClient.post<{
      success: boolean;
      message: string;
      item: Resource;
    }>("/api/v1/resources", data);
  },

  update: async (id: string, data: Partial<Resource>) => {
    return apiClient.put<{
      success: boolean;
      message: string;
      item: Resource;
    }>(`/api/v1/resources/${id}`, data);
  },

  delete: async (id: string) => {
    return apiClient.delete<{
      success: boolean;
      message: string;
    }>(`/api/v1/resources/${id}`);
  },
};
```

---

## React Query Hook Template

```typescript
// /lib/hooks/<domain>/use-<resource>.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { resourceApi } from "@/lib/api/<domain>/<resource>";

export const useResourceList = (params?: ListResourceParams) => {
  return useQuery({
    queryKey: ["resources", params],
    queryFn: () => resourceApi.list(params),
  });
};

export const useResource = (id: string) => {
  return useQuery({
    queryKey: ["resource", id],
    queryFn: () => resourceApi.getById(id),
    enabled: !!id,
  });
};

export const useCreateResource = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: resourceApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["resources"] });
    },
  });
};

export const useUpdateResource = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Resource> }) =>
      resourceApi.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["resources"] });
      queryClient.invalidateQueries({ queryKey: ["resource", id] });
    },
  });
};

export const useDeleteResource = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: resourceApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["resources"] });
    },
  });
};
```

---

## Page Component Template

```typescript
// /app/[locale]/dashboard/<domain>/<resource>/page.tsx
"use client";

import { useState } from "react";
import { useResourceList } from "@/lib/hooks/<domain>/use-<resource>";
import { ResourceTable } from "@/components/<domain>/<resource>-table";
import { ResourceFilters } from "@/components/<domain>/<resource>-filters";
import { CreateResourceDialog } from "@/components/<domain>/create-<resource>-dialog";
import { Button } from "@/components/ui/button";
import { useLocalization } from "@/lib/context/LocalizationContext";

export default function ResourcePage() {
  const { t } = useLocalization();
  const [filters, setFilters] = useState({});
  const { data, isLoading, error } = useResourceList(filters);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="mt-2 text-sm text-muted-foreground">
            {t("<domain>.<resource>.loading")}
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center text-destructive">
          <p>{t("common.error")}</p>
          <p className="text-sm">{error.message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b px-6 py-4">
        <h1 className="text-2xl font-semibold">
          {t("<domain>.<resource>.title")}
        </h1>
        <CreateResourceDialog>
          <Button>{t("<domain>.<resource>.create")}</Button>
        </CreateResourceDialog>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <ResourceFilters filters={filters} onChange={setFilters} />
        <ResourceTable data={data?.items || []} />
      </div>
    </div>
  );
}
```

---

## Execution Plan

### Week 1: Foundation
- [x] Create mapping document
- [x] Create implementation plan
- [ ] Set up base API client types
- [ ] Create shared components (data-table, forms, loading, errors)
- [ ] Set up translation keys structure

### Week 2: Phase 1 - Planning & Fleet
- [ ] Implement tours API client + hooks + pages
- [ ] Implement transport orders API client + hooks + pages
- [ ] Implement drivers API client + hooks + pages
- [ ] Implement vehicles API client + hooks + pages

### Week 3: Phase 2 - Masterdata & Orders
- [ ] Implement partners (customers + carriers) API + pages
- [ ] Implement locations API + pages
- [ ] Implement equipment API + pages
- [ ] Implement sales orders API + pages
- [ ] Implement contracts API + pages

### Week 4: Phase 3 - Finance & Compliance
- [ ] Implement invoicing API + pages
- [ ] Implement payments API + pages
- [ ] Implement maintenance API + pages
- [ ] Implement compliance API + pages

### Week 5: Phase 4 - Analytics, Warehouse, Admin
- [ ] Implement analytics/reports API + pages
- [ ] Implement warehouse inventory API + pages
- [ ] Implement admin users API + pages
- [ ] Implement admin companies API + pages

### Week 6: Polish & Testing
- [ ] End-to-end testing of all flows
- [ ] Translation completeness check
- [ ] Type-check all new code
- [ ] Build verification
- [ ] Performance optimization

---

## Success Criteria

1. ✅ All navigation actions route to functional pages
2. ✅ All pages call correct backend controllers
3. ✅ All API responses properly typed
4. ✅ All UI strings have DE + EN translations
5. ✅ `pnpm tsc --noEmit` passes for new files
6. ✅ `pnpm build` succeeds
7. ✅ No new TS errors introduced

---

## Dependencies

**Already in Project:**
- `@tanstack/react-query` - Data fetching
- `@tanstack/react-table` - Tables
- `react-hook-form` - Forms
- `zod` - Validation
- `@fluentui/react-icons` - Icons

**To Confirm:**
- Date picker library (existing?)
- Chart library for analytics (existing?)
- PDF viewer for invoices (existing?)

---

## Notes

- **Cockpit-critical files** (`CockpitErrorBoundary.tsx`, `TransportationCockpit.tsx`, `PlanningGantt.tsx`, `VehicleLoad3D.tsx`) must stay type-clean
- 362 pre-existing TS errors in ~50 files are behind `ignoreBuildErrors: true` - do not remove this flag
- Always use Sie-form for German translations
- All new API clients use existing `/lib/api/client.ts` (cookie-based auth)
- Follow Next.js 16 App Router patterns (existing pages as reference)

---

**Next Action:** Start with Phase 1, creating tours API client and pages.
