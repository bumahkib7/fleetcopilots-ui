# Agent Work Packages - Delivery Flow Implementation

## Overview

**Goal:** Implement complete end-to-end delivery flow from dispatcher login to POD completion, addressing all 15 critical gaps from the audit.

**Architecture Flow:**
```
┌─────────────────────┐     ┌──────────────────┐     ┌──────────────────┐
│  Authentication     │────▶│  Dashboard       │────▶│  Route List      │
│  Login & Session    │     │  KPIs & Actions  │     │  Today's Routes  │
└─────────────────────┘     └──────────────────┘     └──────────────────┘
            │                         │                        │
            ▼                         ▼                        ▼
┌─────────────────────┐     ┌──────────────────┐     ┌──────────────────┐
│  WebSocket Layer    │────▶│  GPS Tracking    │────▶│  Route Execution │
│  Real-time Events   │     │  Live Map View   │     │  Start/Progress  │
└─────────────────────┘     └──────────────────┘     └──────────────────┘
            │                         │                        │
            ▼                         ▼                        ▼
┌─────────────────────┐     ┌──────────────────┐     ┌──────────────────┐
│  POD Capture        │────▶│  Compliance      │────▶│  Data Export     │
│  Photo/Sig/Receipt  │     │  EU561 Timer     │     │  DSGVO Rights    │
└─────────────────────┘     └──────────────────┘     └──────────────────┘
```

## Critical Dependencies

**Backend Issues to Flag (from audit):**
1. ❌ EU 561 compliance hooks commented out (backend lines 667, 712)
2. ❌ POD cross-tenant leak via `/api/v1/pods/{podId}` (no company scoping)
3. ❌ S3 presigned URLs are stubs returning plain URLs
4. ❌ RouteCompletedEvent never published (affects real-time updates)
5. ⚠️ POD atomicity issue - S3 writes outside transaction boundary

## Work Package 1: Core Infrastructure & WebSocket (Agent 2 - dev-frontend)

**Responsibility:** WebSocket infrastructure, real-time event system, base API hooks
**Files:**
- `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/lib/websocket/client.ts` (new)
- `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/lib/websocket/events.ts` (new)
- `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/lib/websocket/hooks.ts` (new)
- `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/store/websocket-store.ts` (new)
- `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/types/websocket.ts` (new)

**Dependencies:** None (can start immediately)

**Success Criteria:**
- [ ] STOMP WebSocket client connects with JWT auth
- [ ] Reconnection logic with exponential backoff
- [ ] Event subscription system for `/topic/company/{companyId}/fleet`
- [ ] Type-safe event handlers for GPS, route updates, POD events
- [ ] Connection status in global store
- [ ] Automatic company-scoped subscriptions

**Estimated Time:** 2 days

## Work Package 2: Dashboard Cockpit & KPIs (Agent 3 - dev-frontend)

**Responsibility:** Main dashboard with real-time KPIs, action queue, event feed
**Files:**
- `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/app/[locale]/dashboard/page.tsx` (enhance)
- `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/components/dashboard/cockpit-kpis.tsx` (new)
- `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/components/dashboard/action-queue.tsx` (new)
- `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/components/dashboard/event-feed.tsx` (new)
- `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/hooks/use-dashboard-stats.ts` (new)

**Dependencies:** Work Package 1 (WebSocket for real-time)

**Success Criteria:**
- [ ] 7 KPIs from FLOWS.md (vehicles active, routes in progress, delays, etc.)
- [ ] Action queue sorted by urgency (delays, breakdowns, POD pending)
- [ ] Real-time event feed via WebSocket
- [ ] Click-through to detail views
- [ ] Mobile-responsive grid layout
- [ ] Auto-refresh stats every 30s with loading states

**Estimated Time:** 2 days

## Work Package 3: Route Management & Execution (Agent 4 - dev-frontend)

**Responsibility:** Route list, detail view, start/progress tracking, state management
**Files:**
- `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/app/[locale]/execution/routes/page.tsx` (new)
- `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/app/[locale]/execution/routes/[id]/page.tsx` (new)
- `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/components/routes/route-list.tsx` (new)
- `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/components/routes/route-detail.tsx` (new)
- `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/components/routes/route-timeline.tsx` (new)
- `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/lib/api/hooks/use-route-execution.ts` (new)

**Dependencies:** Work Package 1 (WebSocket events)

**Success Criteria:**
- [ ] Route list with filters (status, driver, vehicle, date)
- [ ] Route detail with waypoints, timeline, progress
- [ ] Start Route button with GPS capture
- [ ] State transitions (PLANNED → IN_PROGRESS → COMPLETED)
- [ ] Real-time progress updates via WebSocket
- [ ] Delivery status badges per waypoint

**Estimated Time:** 2 days

## Work Package 4: GPS Tracking & Live Map (Agent 5 - dev-frontend)

**Responsibility:** Real-time GPS map, vehicle tracking, arrival detection UI
**Files:**
- `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/app/[locale]/execution/tracking/page.tsx` (new)
- `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/components/map/live-tracking-map.tsx` (new)
- `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/components/map/vehicle-marker.tsx` (new)
- `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/components/map/route-overlay.tsx` (new)
- `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/lib/map/mapbox-client.ts` (new)
- `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/hooks/use-gps-stream.ts` (new)

**Dependencies:** Work Package 1 (WebSocket GPS stream)

**Success Criteria:**
- [ ] Mapbox/Leaflet integration with vector tiles
- [ ] Real-time vehicle positions from WebSocket
- [ ] Route polyline overlay with waypoints
- [ ] Vehicle info popup (speed, heading, driver)
- [ ] Geofence visualization for stops
- [ ] Smooth position interpolation (no jumping)

**Estimated Time:** 2 days

## Work Package 5: POD Flow & Offline Queue (Agent 6 - dev-frontend)

**Responsibility:** Complete POD capture flow with photo, signature, recipient
**Files:**
- `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/app/[locale]/execution/pod/[deliveryId]/page.tsx` (new)
- `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/components/pod/pod-wizard.tsx` (new)
- `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/components/pod/photo-capture.tsx` (new)
- `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/components/pod/signature-pad.tsx` (new)
- `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/components/pod/recipient-form.tsx` (new)
- `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/lib/api/hooks/use-pod.ts` (new)
- `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/lib/offline/pod-queue.ts` (new)
- `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/types/pod.ts` (new)

**Dependencies:** Work Package 3 (route/delivery context)

**Success Criteria:**
- [ ] 3-step wizard (photo → signature → recipient details)
- [ ] Camera/file upload for photo with compression
- [ ] Canvas signature pad with touch support
- [ ] Recipient name/relation dropdown
- [ ] Offline queue with IndexedDB persistence
- [ ] Retry logic with exponential backoff
- [ ] Base64 encoding for submission
- [ ] Success/failure notifications

**Estimated Time:** 3 days

## Work Package 6: Compliance & DSGVO UI (Agent 7 - dev-frontend)

**Responsibility:** EU 561 timer display, DSGVO export/delete screens, compliance warnings
**Files:**
- `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/app/[locale]/compliance/eu561/page.tsx` (new)
- `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/app/[locale]/settings/privacy/page.tsx` (new)
- `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/components/compliance/driving-timer.tsx` (new)
- `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/components/compliance/break-warning.tsx` (new)
- `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/components/privacy/data-export.tsx` (new)
- `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/components/privacy/account-deletion.tsx` (new)
- `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/lib/api/hooks/use-compliance.ts` (new)
- `/Users/kibuka/IdeaProjects/FleetGroup/fleetcopilots-ui/lib/api/hooks/use-gdpr.ts` (new)

**Dependencies:** Work Package 3 (route timing data)

**Success Criteria:**
- [ ] EU 561 driving time countdown timer
- [ ] Break warnings at 4.5h continuous driving
- [ ] Daily/weekly driving summaries
- [ ] GDPR data export button with JSON download
- [ ] Account deletion 2-step flow
- [ ] Confirmation dialog with consequences
- [ ] Privacy policy link in footer

**Estimated Time:** 2 days

## Work Package 7: Legal & Security Review (Agent 8 - legal-counsel)

**Responsibility:** Review implementation for legal compliance, security audit
**Files to Review:**
- All POD-related components (cross-tenant isolation)
- WebSocket subscription logic (company scoping)
- Data export/deletion flows (DSGVO compliance)
- EU 561 timer implementation (accuracy)
- Authentication flows (token handling)
- Offline queue (data persistence)

**Dependencies:** Work Packages 1-6 complete

**Success Criteria:**
- [ ] Document POD cross-tenant leak mitigation
- [ ] Verify WebSocket subscriptions are company-scoped
- [ ] Confirm DSGVO export includes all PII
- [ ] Validate EU 561 calculations match regulations
- [ ] Security review of token storage
- [ ] Privacy policy links present
- [ ] Legal disclaimer for POD signatures

**Estimated Time:** 1 day

## Integration Points

**Agent Handoffs:**
1. Agent 2 creates WebSocket infrastructure → All other agents import and use
2. Agent 2 creates base types → Agents 3-6 extend for their domains
3. Agent 3 creates dashboard stats hook → Agent 4 reuses for route stats
4. Agent 4 creates route context → Agent 5 uses for POD delivery context
5. Agent 5 creates GPS hooks → Agent 4 uses for route tracking
6. All agents → Agent 8 reviews for legal/security compliance

**Shared Components:**
- `/lib/websocket/client.ts` - Single WebSocket instance (Agent 2)
- `/store/websocket-store.ts` - Global connection state (Agent 2)
- `/types/api.ts` - Extended with POD, compliance types (Agents 5, 6)
- `/lib/api/client.ts` - Base API client (existing)

## Testing Strategy

**Unit Tests (each agent):**
- WebSocket reconnection logic
- POD offline queue persistence
- EU 561 time calculations
- State machine transitions

**Integration Tests:**
- Full delivery flow (login → route → POD → complete)
- WebSocket event propagation
- Offline → online sync
- Cross-tenant isolation

**E2E Tests (Agent 7 validates):**
- Complete delivery with POD
- EU 561 timer accuracy
- DSGVO export completeness
- Real-time GPS updates

## Deployment Checklist

**Pre-Launch:**
- [ ] Backend EU 561 hooks uncommented and tested
- [ ] POD cross-tenant leak patched
- [ ] S3 presigned URL implementation deployed
- [ ] RouteCompletedEvent publishing enabled
- [ ] WebSocket server scaled for pilot load

**Environment Variables:**
```env
NEXT_PUBLIC_WS_URL=wss://api.fleetcopilots.de/ws
NEXT_PUBLIC_API_URL=https://api.fleetcopilots.de/api/v1
NEXT_PUBLIC_MAPBOX_TOKEN=pk.xxx
NEXT_PUBLIC_COMPANY_ID=xxx (for pilot)
```

**Feature Flags:**
```typescript
{
  enableWebSocket: true,
  enablePOD: true,
  enableEU561: true,
  enableOfflineMode: true,
  enableDSGVO: true
}
```

## Timeline

**Sprint 1 (Days 1-5):**
- Day 1-2: WebSocket infrastructure (Agent 2)
- Day 2-3: Dashboard cockpit (Agent 3)
- Day 3-4: Route management (Agent 4)
- Day 4-5: GPS tracking (Agent 5)

**Sprint 2 (Days 6-10):**
- Day 6-7: POD flow (Agent 6)
- Day 8-9: Compliance UI (Agent 7)
- Day 10: Legal review & integration (Agent 8)

**Buffer (Days 11-12):**
- Integration testing
- Bug fixes
- Performance optimization

## Risk Mitigation

**High Risks:**
1. **WebSocket scaling** → Use connection pooling, implement graceful degradation to polling
2. **POD offline sync conflicts** → Implement conflict resolution with server timestamp priority
3. **EU 561 accuracy** → Add server-side validation, log all calculations for audit
4. **Cross-tenant leaks** → Add middleware to enforce company scoping on all endpoints

**Medium Risks:**
1. **S3 presigned URL delays** → Cache URLs for 1 hour, pre-generate in background
2. **Map performance** → Implement clustering for >50 vehicles, use WebGL renderer
3. **Signature pad on mobile** → Test on various devices, provide fallback text input

## Success Metrics

**Technical:**
- WebSocket connection reliability >99%
- POD submission success rate >95%
- Page load time <2s
- GPS update latency <5s

**Business:**
- Complete delivery flow in <3 minutes
- Zero cross-tenant data leaks
- EU 561 compliance 100%
- DSGVO requests processed <30 days

## Out of Scope

**Explicitly NOT implementing:**
1. Invoice generation (backend scope-cut per audit)
2. VAT calculations (Stripe handles)
3. PDF archival (§147 AO - backend responsibility)
4. Qualified eIDAS signatures (simple electronic sufficient)
5. Digital tachograph integration (not for <3.5t vehicles)
6. Multi-language beyond DE/EN
7. Native mobile apps (web-responsive only)
8. Offline route optimization (online only)
9. Voice commands
10. AR navigation

---

**Note:** This plan addresses all 15 steps from the audit document and ensures no overlap between agents. Each agent has clear ownership of specific components with defined interfaces for integration.
