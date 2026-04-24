# Action Items: Backend-Frontend Integration

**Generated:** 2026-04-20
**Project:** FleetCopilots Dispatcher UI
**Status:** Ready for Implementation

---

## 📋 Quick Summary

**Goal:** Connect all navigation business actions to their backend Spring Boot controllers.

**Current State:**
- ✅ 11 pages exist (cockpit, tracking, routes, auth, settings)
- ✅ 126 backend controllers mapped
- ❌ ~24 pages missing
- ❌ ~17 API clients missing

**Work Required:**
- Create 17 API client modules
- Create 24 page components
- Create ~20 shared components
- Add ~650 translation keys (DE + EN)
- Wire up with React Query hooks

**Timeline:** 5-6 weeks

---

## 🚀 Immediate Next Steps (Week 1)

### 1. Review Documentation (1 day)
- [ ] Read `/BACKEND_FRONTEND_MAPPING.md`
- [ ] Read `/IMPLEMENTATION_PLAN.md`
- [ ] Read `/INTEGRATION_REPORT.md`
- [ ] Review with team lead for approval

### 2. Set Up Foundation (2 days)
- [ ] Create shared component directory structure:
  ```
  /components/shared/
    ├── data-table.tsx
    ├── table-pagination.tsx
    ├── table-filters.tsx
    ├── loading-spinner.tsx
    ├── loading-skeleton.tsx
    ├── error-display.tsx
    ├── empty-state.tsx
    └── form/
        ├── form-field.tsx
        ├── form-select.tsx
        ├── form-date-picker.tsx
        └── form-textarea.tsx
  ```
- [ ] Create API type definitions at `/lib/api/types/`
- [ ] Create translation key structure at `/locales/keys.ts`

### 3. Create First API Client (1 day)
- [ ] Implement `/lib/api/planning/tours.ts` following template
- [ ] Create TypeScript interfaces matching backend DTOs
- [ ] Create React Query hooks at `/lib/hooks/planning/use-tours.ts`
- [ ] Test API calls manually

### 4. Create First Page (1 day)
- [ ] Implement `/app/[locale]/dashboard/planning/tours/page.tsx`
- [ ] Wire up to tours API client
- [ ] Add DE + EN translations
- [ ] Test in browser

---

## 📦 Phase 1: Core Operations (Weeks 2-3)

### Planning Domain
- [ ] **Tours API & Pages** (3 days)
  - API: `/lib/api/planning/tours.ts`
  - Hooks: `/lib/hooks/planning/use-tours.ts`
  - Pages:
    - `/app/[locale]/dashboard/planning/tours/page.tsx`
    - `/app/[locale]/dashboard/planning/tours/open/page.tsx`
    - `/app/[locale]/dashboard/planning/tours/status/page.tsx`
  - Components:
    - `/components/planning/tour-list.tsx`
    - `/components/planning/tour-filters.tsx`
    - `/components/planning/tour-card.tsx`
  - Translations: ~30 keys

- [ ] **Transport Orders API & Pages** (2 days)
  - API: `/lib/api/planning/transport-orders.ts`
  - Hooks: `/lib/hooks/planning/use-transport-orders.ts`
  - Pages:
    - `/app/[locale]/dashboard/planning/tos/page.tsx`
    - `/app/[locale]/dashboard/planning/tos/grouped/page.tsx`
  - Components:
    - `/components/planning/to-list.tsx`
    - `/components/planning/to-group-card.tsx`
  - Translations: ~20 keys

### Fleet Domain
- [ ] **Drivers API & Pages** (2 days)
  - API: `/lib/api/fleet/drivers.ts`
  - Hooks: `/lib/hooks/fleet/use-drivers.ts`
  - Pages:
    - `/app/[locale]/dashboard/fleet/drivers/page.tsx`
  - Components:
    - `/components/fleet/driver-list.tsx`
    - `/components/fleet/driver-form.tsx`
  - Translations: ~25 keys

- [ ] **Vehicles API & Pages** (2 days)
  - API: `/lib/api/fleet/vehicles.ts`
  - Hooks: `/lib/hooks/fleet/use-vehicles.ts`
  - Pages:
    - `/app/[locale]/dashboard/fleet/vehicles/page.tsx`
  - Components:
    - `/components/fleet/vehicle-list.tsx`
    - `/components/fleet/vehicle-form.tsx`
  - Translations: ~25 keys

- [ ] **Telematics API & Pages** (2 days)
  - API: `/lib/api/fleet/telematics.ts`
  - Hooks: `/lib/hooks/fleet/use-telematics.ts`
  - Pages:
    - `/app/[locale]/dashboard/telematics/page.tsx`
  - Components:
    - `/components/fleet/telematics-map.tsx`
    - `/components/fleet/telematics-list.tsx`
  - Translations: ~20 keys

---

## 📦 Phase 2: Business Data (Weeks 3-4)

### Masterdata Domain
- [ ] **Partners API & Pages** (3 days)
  - API: `/lib/api/masterdata/customers.ts`, `/lib/api/masterdata/carriers.ts`
  - Hooks: `/lib/hooks/masterdata/use-customers.ts`, `/lib/hooks/masterdata/use-carriers.ts`
  - Pages:
    - `/app/[locale]/dashboard/masterdata/partners/page.tsx`
    - `/app/[locale]/dashboard/masterdata/customers/page.tsx`
    - `/app/[locale]/dashboard/masterdata/carriers/page.tsx`
  - Components:
    - `/components/masterdata/customer-list.tsx`
    - `/components/masterdata/carrier-list.tsx`
    - `/components/masterdata/partner-tabs.tsx`
  - Translations: ~40 keys

- [ ] **Locations API & Pages** (2 days)
  - API: `/lib/api/masterdata/locations.ts`
  - Hooks: `/lib/hooks/masterdata/use-locations.ts`
  - Pages:
    - `/app/[locale]/dashboard/masterdata/locations/page.tsx`
  - Components:
    - `/components/masterdata/location-list.tsx`
    - `/components/masterdata/location-map.tsx`
  - Translations: ~20 keys

- [ ] **Equipment API & Pages** (2 days)
  - API: `/lib/api/masterdata/equipment.ts`
  - Hooks: `/lib/hooks/masterdata/use-equipment.ts`
  - Pages:
    - `/app/[locale]/dashboard/masterdata/equipment/page.tsx`
  - Components:
    - `/components/masterdata/equipment-list.tsx`
  - Translations: ~20 keys

### Orders Domain
- [ ] **Sales Orders API & Pages** (2 days)
  - API: `/lib/api/orders/sales.ts`
  - Hooks: `/lib/hooks/orders/use-sales-orders.ts`
  - Pages:
    - `/app/[locale]/dashboard/orders/sales/page.tsx`
  - Components:
    - `/components/orders/sales-order-list.tsx`
    - `/components/orders/tender-dialog.tsx`
  - Translations: ~30 keys

- [ ] **Contracts API & Pages** (2 days)
  - API: `/lib/api/orders/contracts.ts`
  - Hooks: `/lib/hooks/orders/use-contracts.ts`
  - Pages:
    - `/app/[locale]/dashboard/orders/contracts/page.tsx`
  - Components:
    - `/components/orders/contract-list.tsx`
  - Translations: ~30 keys

---

## 📦 Phase 3: Finance & Compliance (Weeks 4-5)

### Finance Domain
- [ ] **Invoicing API & Pages** (3 days)
  - API: `/lib/api/finance/invoices.ts`
  - Hooks: `/lib/hooks/finance/use-invoices.ts`
  - Pages:
    - `/app/[locale]/dashboard/billing/invoices/page.tsx`
  - Components:
    - `/components/finance/invoice-list.tsx`
    - `/components/finance/invoice-form.tsx`
    - `/components/finance/invoice-pdf.tsx`
  - Translations: ~30 keys

- [ ] **Payments API & Pages** (2 days)
  - API: `/lib/api/finance/payments.ts`
  - Hooks: `/lib/hooks/finance/use-payments.ts`
  - Pages:
    - `/app/[locale]/dashboard/billing/payments/page.tsx`
  - Components:
    - `/components/finance/payment-list.tsx`
  - Translations: ~30 keys

### Compliance Domain
- [ ] **Maintenance API & Pages** (3 days)
  - API: `/lib/api/compliance/maintenance.ts`
  - Hooks: `/lib/hooks/compliance/use-maintenance.ts`
  - Pages:
    - `/app/[locale]/dashboard/maintenance/work-orders/page.tsx`
  - Components:
    - `/components/compliance/work-order-list.tsx`
    - `/components/compliance/work-order-form.tsx`
  - Translations: ~35 keys

- [ ] **Compliance API & Pages** (2 days)
  - API: `/lib/api/compliance/compliance.ts`
  - Hooks: `/lib/hooks/compliance/use-compliance.ts`
  - Pages:
    - `/app/[locale]/dashboard/compliance/page.tsx`
  - Components:
    - `/components/compliance/compliance-overview.tsx`
  - Translations: ~35 keys

---

## 📦 Phase 4: Analytics & Admin (Weeks 5-6)

### Analytics Domain
- [ ] **Performance KPIs API & Pages** (2 days)
  - API: `/lib/api/analytics/kpis.ts`
  - Hooks: `/lib/hooks/analytics/use-kpis.ts`
  - Pages:
    - `/app/[locale]/dashboard/analytics/performance/page.tsx`
  - Components:
    - `/components/analytics/kpi-card.tsx`
    - `/components/analytics/performance-chart.tsx`
  - Translations: ~40 keys

### Warehouse Domain
- [ ] **Inventory API & Pages** (2 days)
  - API: `/lib/api/warehouse/inventory.ts`
  - Hooks: `/lib/hooks/warehouse/use-inventory.ts`
  - Pages:
    - `/app/[locale]/dashboard/warehouse/inventory/page.tsx`
  - Components:
    - `/components/warehouse/inventory-list.tsx`
  - Translations: ~30 keys

### Admin Domain
- [ ] **Users API & Pages** (2 days)
  - API: `/lib/api/admin/users.ts`
  - Hooks: `/lib/hooks/admin/use-users.ts`
  - Pages:
    - `/app/[locale]/dashboard/settings/users/page.tsx`
  - Components:
    - `/components/admin/user-list.tsx`
    - `/components/admin/user-form.tsx`
  - Translations: ~25 keys

- [ ] **Companies API & Pages** (2 days)
  - API: `/lib/api/admin/companies.ts`
  - Hooks: `/lib/hooks/admin/use-companies.ts`
  - Pages:
    - `/app/[locale]/dashboard/settings/organization/page.tsx`
  - Components:
    - `/components/admin/company-settings.tsx`
  - Translations: ~25 keys

---

## 📦 Phase 5: Polish & Testing (Week 6)

### Testing
- [ ] **End-to-End Testing** (2 days)
  - Test all navigation flows
  - Test all CRUD operations
  - Test error handling
  - Test loading states

### Type-Checking
- [ ] **TypeScript Verification** (1 day)
  - Run `pnpm tsc --noEmit` on all new files
  - Ensure no new errors in cockpit-critical files
  - Fix any type issues

### Build Verification
- [ ] **Production Build** (1 day)
  - Run `pnpm build`
  - Verify all routes work
  - Check bundle size
  - Test in production mode

### Translation Audit
- [ ] **Translation Completeness** (1 day)
  - Verify all strings have DE + EN
  - Check Sie-form in German
  - Test language switching

### Documentation
- [ ] **Update Documentation** (1 day)
  - Update README if needed
  - Document any API changes
  - Document component usage

---

## ✅ Definition of Done (Per Feature)

For each API client + page combination:

1. **API Client:**
   - [ ] All CRUD operations implemented
   - [ ] TypeScript interfaces match backend DTOs
   - [ ] Proper error handling
   - [ ] Uses existing `apiClient` from `/lib/api/client.ts`

2. **React Query Hooks:**
   - [ ] `useList` hook with filters/pagination
   - [ ] `useGetById` hook
   - [ ] `useCreate` mutation
   - [ ] `useUpdate` mutation
   - [ ] `useDelete` mutation
   - [ ] Proper cache invalidation

3. **Page Component:**
   - [ ] Uses hooks for data fetching
   - [ ] Loading state shown
   - [ ] Error state handled
   - [ ] Empty state shown when no data
   - [ ] Proper TypeScript types

4. **UI Components:**
   - [ ] Reuses shared components where possible
   - [ ] Follows existing design patterns
   - [ ] Responsive on mobile

5. **Translations:**
   - [ ] All strings extracted to translation keys
   - [ ] German (DE) translation provided (Sie-form)
   - [ ] English (EN) translation provided

6. **Testing:**
   - [ ] Manual test in browser
   - [ ] `pnpm tsc --noEmit` passes
   - [ ] No console errors
   - [ ] Navigation works correctly

---

## 📊 Progress Tracking

Update this checklist as you complete items:

**Week 1: Foundation**
- [ ] Documentation reviewed
- [ ] Shared components created
- [ ] First API client created
- [ ] First page created

**Week 2-3: Phase 1 (Core Operations)**
- [ ] Planning - Tours (3 pages)
- [ ] Planning - TOs (2 pages)
- [ ] Fleet - Drivers (1 page)
- [ ] Fleet - Vehicles (1 page)
- [ ] Fleet - Telematics (1 page)

**Week 3-4: Phase 2 (Business Data)**
- [ ] Masterdata - Partners (3 pages)
- [ ] Masterdata - Locations (1 page)
- [ ] Masterdata - Equipment (1 page)
- [ ] Orders - Sales (1 page)
- [ ] Orders - Contracts (1 page)

**Week 4-5: Phase 3 (Finance & Compliance)**
- [ ] Finance - Invoicing (1 page)
- [ ] Finance - Payments (1 page)
- [ ] Compliance - Maintenance (1 page)
- [ ] Compliance - Compliance (1 page)

**Week 5-6: Phase 4 (Analytics & Admin)**
- [ ] Analytics - Performance (1 page)
- [ ] Warehouse - Inventory (1 page)
- [ ] Admin - Users (1 page)
- [ ] Admin - Companies (1 page)

**Week 6: Polish & Testing**
- [ ] End-to-end testing
- [ ] Type-checking
- [ ] Build verification
- [ ] Translation audit
- [ ] Documentation update

---

## 🔧 Commands Reference

```bash
# Type-check new files
pnpm tsc --noEmit

# Build production bundle
pnpm build

# Run dev server
pnpm dev

# Install dependencies (if needed)
pnpm install

# Check for unused dependencies
pnpm dlx depcheck
```

---

## 📚 Key Files Reference

**Documentation:**
- `/BACKEND_FRONTEND_MAPPING.md` - Complete controller → page mapping
- `/IMPLEMENTATION_PLAN.md` - Detailed templates and patterns
- `/INTEGRATION_REPORT.md` - Comprehensive integration report
- `/ACTION_ITEMS.md` - This file

**Existing Code to Reference:**
- `/app/[locale]/dashboard/cockpit/page.tsx` - Page pattern
- `/lib/api/client.ts` - API client base
- `/components/cockpit/dispatcher-cockpit.tsx` - Complex component pattern
- `/lib/context/LocalizationContext.tsx` - Translation usage
- `/lib/api/hooks/use-routes.ts` - React Query hook pattern

**Backend:**
- Backend controllers: `/Users/kibuka/IdeaProjects/FleetGroup/fleet_copilots/fleet-web/src/main/kotlin/com/fleet_copilots/de/controller/`

---

## 🚨 Important Reminders

1. **DO NOT** remove `ignoreBuildErrors: true` from `next.config.ts`
2. **DO NOT** introduce new TS errors in cockpit-critical files
3. **ALWAYS** use Sie-form for German translations
4. **ALWAYS** provide both DE + EN for every string
5. **ALWAYS** test with `pnpm tsc --noEmit` before committing
6. **ALWAYS** use existing `apiClient` from `/lib/api/client.ts`
7. **ALWAYS** follow Next.js 16 App Router patterns

---

## 📞 Questions or Blockers?

If you encounter:
- **Missing backend endpoint:** Check with backend team
- **TypeScript errors:** Review existing patterns in cockpit files
- **Translation questions:** Use Sie-form, follow existing keys
- **Component questions:** Reuse from shared components first

---

**Ready to Start?** Begin with Week 1 - Foundation!
