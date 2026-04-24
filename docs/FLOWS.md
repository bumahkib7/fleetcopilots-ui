# FleetCopilots User Flows — Complete Reference

**Purpose:** Define every user flow in the FleetCopilots dispatcher web cockpit and driver mobile app to ensure UX consistency, completeness, and alignment with backend workflows.

**Audience:** Frontend developers, UX designers, product managers, QA engineers.

**Last updated:** 2026-04-20

---

## Table of Contents

1. [Flow Categories](#flow-categories)
2. [Authentication & Onboarding](#authentication--onboarding)
3. [Dispatcher Core Workflows](#dispatcher-core-workflows)
4. [Driver Mobile Workflows](#driver-mobile-workflows)
5. [Real-Time Integrations](#real-time-integrations)
6. [Critical Validation Flows](#critical-validation-flows)
7. [Exception Handling](#exception-handling)
8. [DSGVO & Compliance](#dsgvo--compliance)

---

## Flow Categories

Every flow serves one of these six verbs:

| Verb | Description | User Type |
|------|-------------|-----------|
| **Plan** | Create/optimize routes and assign resources | Dispatcher |
| **Dispatch** | Release routes for execution | Dispatcher, Fleet Manager |
| **Monitor** | Track live execution and exceptions | Dispatcher, Operations Manager |
| **Fix** | Resolve disruptions and conflicts | Dispatcher, Fleet Manager |
| **Prove** | Capture and review delivery evidence | Driver, Dispatcher |
| **Export** | Generate reports and billing data | Admin, Billing |

---

## Authentication & Onboarding

### Flow 1: Dispatcher Web Login

**Entry point:** `/[locale]/auth/login`

**User journey:**
```
1. User lands on login page
2. Enters email + password
3. Backend validates credentials → issues httpOnly cookie
4. User profile stored in Zustand (name, email, id)
5. Redirect to `/[locale]/dashboard`
```

**Success criteria:**
- ✅ Cookie set with `SameSite=Strict`, `Secure=true`
- ✅ User `companyId` in JWT claims
- ✅ Privacy policy link visible (DSGVO Art. 13)

**Error states:**
- Invalid credentials → "Email or password incorrect"
- Account locked → "Account suspended. Contact support."
- Network failure → "Connection error. Try again."

**Related endpoint:** `POST /api/v1/auth/login`

**Security:** Cookie-based auth, CSRF token for state-changing requests

---

### Flow 2: Driver Mobile Login

**Entry point:** Android app `LoginScreen.kt`

**User journey:**
```
1. Driver opens app
2. Enters email + password
3. Backend validates → returns Bearer token in response body
4. Token stored in memory (InMemoryTokenStorage)
5. Navigate to Today's Routes screen
```

**Success criteria:**
- ✅ JWT contains `companyId`, `driverId`, `roles`
- ✅ Token expires after 8 hours (refreshable)

**Known limitations:**
- Token stored in memory (not persistent) → force-kill logs user out
- **TODO:** Migrate to EncryptedSharedPreferences

**Error states:**
- Wrong credentials → "Login failed"
- Driver account deactivated → "Account inactive"

**Related endpoint:** `POST /api/v1/auth/login` (mobile path uses Bearer)

---

### Flow 3: AI Excel Onboarding (The "90-Second" Flow)

**Entry point:** `/[locale]/dashboard/settings` → Data Import tab

**User journey:**
```
1. Dispatcher uploads Excel/CSV file (drag-drop or file picker)
2. AI analyzes columns → presents mapping UI
   - "Kunde" → customer.name
   - "Anschrift" → address
   - "Kennzeichen" → vehicle.licensePlate
   - "zGG" → grossWeightKg
3. User confirms or corrects mappings
4. Dry-run: Show 5 sample rows for validation
5. User clicks "Import 340 rows"
6. Backend creates customers/vehicles/drivers
7. Success message: "340 customers, 22 vehicles, 18 drivers imported"
8. Redirect to Fleet or Dashboard
```

**WOW factor:**
- Handles merged cells, German umlauts, comments in columns
- **No IT project, no 6-week onboarding**

**Success criteria:**
- ✅ Shows preview before any DB write
- ✅ User can cancel at any step
- ✅ Errors shown per-row (e.g., "Row 12: Invalid license plate")

**Error states:**
- Invalid file format → "Unsupported file. Use .xlsx or .csv"
- Missing required columns → "No 'vehicle' column detected. Please map manually."
- Network error during import → "Import failed. Safe to retry."

**Related endpoint:** `POST /api/v1/data/excel-import`

**UX notes:**
- Must feel magical, not intimidating
- Show confidence scores for AI mappings (e.g., "Kunde → customer.name (98%)")

---

## Dispatcher Core Workflows

### Flow 4: Tagesstart Cockpit (Day Start Overview)

**Entry point:** `/[locale]/dashboard` (first screen after login)

**User journey:**
```
1. Cockpit loads operational health for today
2. KPI strip shows:
   - 12 unplanned orders
   - 8 routes ready
   - 5 routes active
   - 1 failed delivery
   - 2 missing POD
   - 1 blocked vehicle
   - 1 driver absence
3. Main view: Action queue sorted by urgency
   - Red: "Vehicle B-FC-120 blocked until 14:00 — affects Tour 03"
   - Yellow: "Order #118 requires reefer — no reefer vehicle available"
   - Green: "8 routes ready to dispatch"
4. User clicks highest priority item → jumps to relevant screen
```

**Success criteria:**
- ✅ Every problem has a "Fix Now" action
- ✅ Map shows today's active routes
- ✅ Bottom event feed updates in real-time via WebSocket

**Purpose:** **Reduce 40-60% dispatcher phone time** by surfacing problems proactively

**Related endpoint:** `GET /api/v1/cockpit/today`

---

### Flow 5: Order Intake & Validation

**Entry point:** `/[locale]/dashboard/orders` → "New Order" button

**User journey:**
```
1. Dispatcher clicks "Create Order"
2. Form opens with tabs:
   - Customer & Addresses (pickup/delivery with geocoding)
   - Cargo Details (pallets, weight, LDM, ADR, reefer, tail lift)
   - Time Windows (pickup/delivery windows, service duration)
   - Special Requirements (loading side, POD required, notes)
3. Real-time validation as user types:
   - Address not geocoded → "Address invalid. Verify location."
   - ADR required but not classified → "ADR class missing"
   - Reefer temp missing → "Temperature required for reefer"
4. Right panel shows "Planning Readiness" checklist
5. Click "Save Order" → order added to unplanned queue
6. Redirect to Disposition screen with new order highlighted
```

**Success criteria:**
- ✅ All validation happens BEFORE scheduler runs
- ✅ No order enters planning with missing data

**Error states:**
- Duplicate order → "Order #XYZ already exists for this customer/date"
- Time window conflict → "Delivery window ends before pickup window"

**Related endpoint:** `POST /api/v1/orders`

---

### Flow 6: Fleet & Driver Readiness Check

**Entry point:** `/[locale]/dashboard/fleet`

**User journey:**
```
1. Fleet Manager opens Fleet screen
2. Tabs: Vehicles | Trailers | Drivers | Maintenance
3. Table shows:
   - Status (Available, Blocked, In Maintenance)
   - Vehicle type, capacity, ADR, reefer, tail lift, pallets, LDM
   - Current depot, availability date
4. Fleet Manager sees: "Truck B-FC-120 blocked until 14:00 (brake inspection)"
5. Clicks vehicle → right inspector shows:
   - Maintenance work order details
   - Upcoming availability
   - Current assignment (if any)
6. Actions:
   - Block vehicle (reason + date)
   - Unblock vehicle
   - Create maintenance work order
   - Update capability flags (ADR/reefer/tail lift)
7. Changes immediately visible to Disposition
```

**Success criteria:**
- ✅ Blocked vehicles never appear in scheduler
- ✅ Availability changes update planning capacity real-time

**Purpose:** **Prevent "impossible plan" errors** by maintaining resource truth

**Related endpoint:** `GET /api/v1/fleet/vehicles`, `PUT /api/v1/fleet/vehicles/{id}/block`

---

### Flow 7: Pre-Planning Conflict Check

**Entry point:** `/[locale]/dashboard/disposition` → "Check Readiness" button

**User journey:**
```
1. Dispatcher clicks "Check Readiness" before running scheduler
2. System scans:
   - Order requirements vs available resources
   - Driver absences vs pre-assigned routes
   - Blocked vehicles vs current assignments
3. Conflict list appears (grouped by severity):
   - 🔴 HARD BLOCKERS (must fix):
     - "No reefer vehicle available for Order #104"
     - "Order #117 requires ADR but no ADR driver available"
   - 🟡 WARNINGS (can proceed):
     - "3 orders exceed optimal 80% capacity"
4. User fixes blockers or accepts warnings
5. "Ready to Plan" badge turns green
6. Proceed to scheduler
```

**Success criteria:**
- ✅ User understands WHY scheduling would fail
- ✅ Hard blockers prevent scheduler run

**Purpose:** **Don't waste 20-40 minutes planning with bad data**

**Related endpoint:** `POST /api/v1/disposition/check-conflicts`

---

### Flow 8: Scheduler Run & Proposal Review (**THE WOW FLOW**)

**Entry point:** `/[locale]/dashboard/disposition` → "Run Optimizer" button

**User journey:**
```
1. Dispatcher clicks "Run Optimizer"
2. Modal shows progress (2-4 seconds):
   - "Grouping orders by region..."
   - "Running genetic algorithm (Gen 27/50)..."
   - "Validating capacity..."
   - "Calculating routes..."
3. Proposal screen appears:
   - Left: 8 generated route cards
   - Center: Map with color-coded routes
   - Right: Selected route inspector
   - Bottom: Decision log
4. Route card example:
   ```
   Tour 01 | HH-FC 2024
   8 stops | 142 km | 3h 12m | 87% capacity
   Driver: Thomas M.
   Warnings: None
   ```
5. Dispatcher clicks route → inspector shows:
   - Stop sequence
   - FILO loading order
   - Volume utilization: 87% (was 68%)
   - Distance saved: 29 km (171 → 142)
6. Bottom decision log:
   - "Order 104 → Tour 02 (reefer required)"
   - "Order 117 left unplanned (no ADR resource)"
   - "Vehicle B-FC-120 skipped (blocked until 14:00)"
7. Dispatcher clicks "3D Load" tab → **THE MOAT MOMENT**
```

**Success criteria:**
- ✅ Scheduler feels like AI magic, not black box
- ✅ Every decision is explained
- ✅ Unplanned orders clearly visible

**Related endpoint:** `POST /api/v1/scheduler/run`

---

### Flow 9: 3D Load Physics Viewer (**THE WOW MOMENT**)

**Entry point:** Within route detail → "3D Load" tab

**User journey (60-second "wow frame"):**
```
Frame 1 (0:00-0:07): Establish GREEN state
- 3D view: 4 euro pallets + 6 drums + 40 boxes
- Left panel: Centre of gravity (X=612, Y=118, Z=119 cm), 8,240 kg total
- Right panel: Front axle 4,020 kg, Rear 4,220 kg (both green)
- Tipping angle: 34° (green)
- Status: "Dispatch Approved"

Frame 2 (0:15-0:23): User drags 3 heavy drums to front
- System recalculates in real-time

Frame 3 (0:23-0:30): RED WARNINGS APPEAR
- Front axle: 12,180 kg (RED - exceeds 11,500 kg EU limit)
- Tipping angle: 19° (RED - below 28° safety minimum)
- Max cornering speed: 41 km/h (RED)
- Status: "Dispatch Blocked"

Frame 4: System shows resolution
- "Cannot dispatch. Choose:"
  - Re-load cargo (recommended)
  - Override with logged reason (audit trail)

Frame 5: User drags drums back → ALL GREEN
```

**WOW factors:**
- Real physics (VDI 2700, ISO 1496, EU Regulation 661/2009)
- **This is the moat: CarLo and SAP TM don't compute this**
- Dispatcher doesn't need 4 hours of TÜV math
- Prevents truck tipping → saves lives + insurance

**Success criteria:**
- ✅ Calculations update in <200ms
- ✅ Clear visual feedback (green → red transition)
- ✅ Legal citations visible in tooltips

**Related endpoint:** `POST /api/v1/routes/{id}/validate-load`

**Technical:** `LoadPhysicsEngine.kt` in backend calculates tipping angle, axle loads, critical cornering speed

---

### Flow 10: Route Dispatch Release

**Entry point:** Route detail → "Dispatch Route" button

**User journey:**
```
1. Dispatcher reviews final checklist:
   - ✅ Vehicle assigned
   - ✅ Driver assigned
   - ✅ Trailer compatible
   - ✅ All stops valid
   - ✅ POD required
   - ✅ Customer notifications ready
2. Clicks "Dispatch Route"
3. Backend updates:
   - Route status: SCHEDULED → DISPATCHED
   - Orders: ASSIGNED → IN_TRANSIT
   - Driver notification sent
   - Customer tracking activated
4. Route appears on Execution board
5. Success toast: "Tour 01 dispatched to Thomas M."
```

**Success criteria:**
- ✅ Dispatcher can't dispatch incomplete routes
- ✅ State changes are atomic (DB transaction)

**Related endpoint:** `PUT /api/v1/routes/{id}/dispatch`

---

### Flow 11: Live Execution Monitoring

**Entry point:** `/[locale]/dashboard/execution`

**User journey:**
```
1. Execution board shows active routes
2. Route cards update in real-time:
   ```
   Tour 03 | Thomas M.
   6/9 stops | +18 min delay | POD missing: 1
   ETA next stop: 14:32 (was 14:15)
   ```
3. Center: Map with vehicle positions (updates every 5s via WebSocket)
4. Right inspector (selected route):
   - Stop checklist (completed stops in green)
   - Current GPS position
   - ETA for each remaining stop
   - Delivery exceptions flagged
5. Bottom timeline: Event feed
   - "14:12 - Tour 03 arrived at Müller GmbH"
   - "14:28 - Delivery #104 completed (POD submitted)"
```

**Success criteria:**
- ✅ GPS updates without full page refresh
- ✅ Exceptions (delays, failed deliveries) highlighted
- ✅ No need to call driver for status

**Purpose:** **Reduce status-chasing calls**

**Related endpoints:**
- `GET /api/v1/execution/routes/active`
- WebSocket: `/topic/company/{companyId}/fleet`

---

### Flow 12: Disruption Handling (Vehicle Breakdown)

**Entry point:** Automatic trigger OR manual disruption injection

**User journey:**
```
1. Driver calls: "Gearbox failure, stuck on A7 near Kassel"
2. Dispatcher clicks "Report Disruption" → selects "Vehicle Breakdown"
3. System automatically (in 4 seconds):
   - Vehicle HH-FC 2024 → OUT_OF_SERVICE
   - Route → FAILED
   - Finds replacement vehicle (HH-FC 2031, 45 min away)
   - Creates new route for remaining 5 stops
   - Sends driver notification
4. Disruption card appears on Cockpit:
   ```
   CRITICAL: Tour 02 failed (vehicle breakdown)
   Replacement: HH-FC 2031 assigned
   Action: Notify customers of 45 min delay
   ```
5. Dispatcher clicks "Notify Customers" → bulk SMS sent
```

**WOW factor:** **What takes 20-40 minutes of phone calls happens in 4 seconds**

**Success criteria:**
- ✅ Replacement found automatically (if available)
- ✅ Manual intervention required if no replacement
- ✅ Audit trail captured

**Related endpoint:** `POST /api/v1/disruptions/vehicle-breakdown`

**Technical:** `DisruptionHandlerService.kt` orchestrates recovery

---

## Driver Mobile Workflows

### Flow 13: Today's Routes (Driver Home Screen)

**Entry point:** Android app home screen after login

**User journey:**
```
1. Driver sees today's routes:
   ```
   Today: 8 stops | 142 km
   Next stop: Müller GmbH, 14:30
   [Start Navigation] [View Load] [View Route]
   ```
2. Route list shows:
   - Route name, stops, distance, ETA
   - Status badge (Scheduled, In Progress, Completed)
3. Tap route → Route Detail screen
4. Zero-route edge case: Friendly message "No routes assigned today. Check back later."
```

**Success criteria:**
- ✅ Only shows routes for this driver + company
- ✅ Updates when dispatcher assigns new route
- ✅ Offline: shows last-synced routes

**Related endpoint:** `GET /api/v1/driver/routes/today`

---

### Flow 14: Start Route

**Entry point:** Route detail → "Start Route" button

**User journey:**
```
1. Driver taps "Start Route"
2. App captures GPS location
3. Backend updates:
   - Route status: SCHEDULED → IN_PROGRESS
   - Start time recorded
   - GPS coordinates stored
4. Navigation starts automatically
5. Driver sees next stop details:
   - Customer name, address
   - Delivery instructions
   - Expected arrival: 10:45
6. EU 561 compliance:
   - Driving timer starts
   - Warning at 4h 15m
   - Block at 4h 30m
```

**Success criteria:**
- ✅ Can only start SCHEDULED routes
- ✅ GPS coordinates captured for audit
- ✅ Compliance timer visible throughout

**Related endpoint:** `PUT /api/v1/driver/routes/{id}/start`

**Known gap:** EU 561 compliance hook not wired (see audit doc)

---

### Flow 15: GPS Telemetry Stream

**Entry point:** Automatic background service while route IN_PROGRESS

**User journey:**
```
1. LocationStreamingManager starts
2. GPS filtered:
   - Accuracy < 100m
   - Distance > 10m from last point
   - Every 5 seconds
3. Sent via STOMP to `/app/driver/location`
4. Dispatcher sees live position on map
5. Offline mode:
   - GPS points queued in Room DB
   - Flushed when connection restored
```

**Success criteria:**
- ✅ Battery-efficient (not every GPS point)
- ✅ No data loss if offline
- ✅ Company-scoped (dispatcher only sees own fleet)

**Related endpoint:** STOMP `/app/driver/location` → Kafka → WebSocket `/topic/company/{companyId}/fleet`

---

### Flow 16: POD Capture (Photo + Signature + Recipient)

**Entry point:** Route detail → "Complete Delivery" button

**User journey:**
```
1. Driver arrives at customer location
2. Taps "Complete Delivery" for stop
3. POD screen opens with 3 steps:

   STEP 1: Take Photo
   - Camera opens
   - Driver photographs delivered goods
   - Photo preview shown
   - [Retake] [Use Photo]

   STEP 2: Signature
   - Signature pad appears
   - Customer signs on screen
   - [Clear] [Accept Signature]

   STEP 3: Details
   - Recipient name (text input)
   - Notes (optional)
   - GPS coordinates captured automatically
   - Timestamp recorded

4. Tap "Submit POD"
5. App uploads:
   - Photo (base64 PNG) → S3
   - Signature (base64 PNG) → S3
   - Metadata → PostgreSQL
6. Backend updates:
   - Delivery status: ASSIGNED → DELIVERED
   - POD record created
7. Success: "Delivery completed. Next stop: Becker GmbH"
```

**Success criteria:**
- ✅ All 3 items required (photo, signature, recipient name)
- ✅ Works offline (queued for later upload)
- ✅ GPS + timestamp for legal proof

**Error states:**
- Photo too large (>10MB) → "Photo too large. Please reduce quality."
- Network failure → "POD queued. Will upload when online."
- Missing signature → "Signature required"

**Related endpoint:** `POST /api/v1/driver/deliveries/{id}/pod`

**Legal:** eIDAS "electronic signature" (Art. 3(10)), DSGVO Art. 6(1)(f) legitimate interest

**Known gap:** No size cap enforced, no virus scan (see audit doc)

---

### Flow 17: Complete Route

**Entry point:** Last delivery completed → "Complete Route" button appears

**User journey:**
```
1. Driver completes final delivery POD
2. App checks: All deliveries DELIVERED? ✅
3. "Complete Route" button enabled
4. Driver taps "Complete Route"
5. Backend updates:
   - Route status: IN_PROGRESS → COMPLETED
   - Route end time recorded
   - EU 561 driving time logged (TODO: currently broken)
6. Driver sees:
   - "Route completed! Great work today."
   - Summary: 8/8 stops, 142 km, 3h 28m
7. Navigate back to home screen
```

**Success criteria:**
- ✅ Can't complete with incomplete deliveries
- ✅ Driving time logged for compliance

**Related endpoint:** `PUT /api/v1/driver/routes/{id}/complete`

**Known gap:** `RouteCompletedEvent` never published → no dispatcher notification, no EU 561 logging (see audit doc finding #1 and #2)

---

## Real-Time Integrations

### Flow 18: WebSocket GPS Broadcast

**Architecture:**
```
Driver app (STOMP)
  → Backend `/app/driver/location`
  → Kafka `LOCATIONS_RAW`
  → Enrichment consumer
  → Kafka `LOCATIONS_ENRICHED`
  → Dashboard broadcast consumer
  → WebSocket `/topic/company/{companyId}/fleet`
  → Dispatcher UI (map updates)
```

**Success criteria:**
- ✅ Company-scoped (no cross-tenant leaks)
- ✅ <5 second latency
- ✅ Handles 100 concurrent drivers

**Known gap:** No server-side rate limit (see audit doc)

---

### Flow 19: Dispatcher Push Notifications

**Triggers:**
- Route completed
- Delivery failed
- Vehicle breakdown
- Driver absence
- POD submitted
- Route delayed

**Delivery channels:**
- Web: Browser notification (if permission granted)
- Mobile: Firebase Cloud Messaging (future)
- Email: Critical alerts only

**Known gap:** `RouteCompletedEvent` never published → notifications broken (see audit doc)

---

## Critical Validation Flows

### Flow 20: Route State Machine

**Valid transitions:**
```
DRAFT → PLANNED → SCHEDULED → DISPATCHED → IN_PROGRESS → COMPLETED
                                ↓                  ↓
                            CANCELLED          FAILED
```

**Validation rules:**
- Can only START a SCHEDULED route
- Can only COMPLETE a route with all deliveries DELIVERED
- FAILED routes can't transition to COMPLETED
- State changes must be audited

**Known gap:** Driver endpoint bypasses state machine validation (see audit doc finding #5)

---

### Flow 21: Company-Scoping Enforcement

**Critical queries that MUST include `companyId`:**
- `findByDriverIdAndCompanyIdAndDate` ✅
- `findByCompanyIdAndStatus` ✅
- `podRepository.findById` ❌ (CROSS-TENANT LEAK - see audit finding #4)

**Security principle:** **Every multi-tenant query MUST filter by `companyId`**

---

### Flow 22: CSRF Protection

**Implementation:**
- Cookie-based auth → requires CSRF tokens
- CSRF token extracted from:
  1. Meta tag: `<meta name="csrf-token" content="...">`
  2. Cookie: `XSRF-TOKEN`
- Injected in headers for POST/PUT/PATCH/DELETE:
  ```
  X-XSRF-TOKEN: {token}
  X-CSRF-TOKEN: {token}
  ```

**Success criteria:**
- ✅ State-changing requests fail without CSRF token
- ✅ Token rotated on login

---

## Exception Handling

### Flow 23: Failed Delivery Resolution

**Entry point:** Execution board → delivery marked FAILED

**User journey:**
```
1. Driver marks delivery as FAILED (customer unavailable)
2. Exception card appears on Cockpit:
   ```
   FAILED DELIVERY: Order #118, Müller GmbH
   Reason: Customer unavailable
   Actions:
   - Reschedule for tomorrow
   - Return to depot
   - Attempt redelivery today
   - Contact customer
   ```
3. Dispatcher selects action
4. System updates order status and notifies customer
```

**Success criteria:**
- ✅ Clear next actions
- ✅ Audit trail captured

**Related endpoint:** `POST /api/v1/orders/{id}/failed`

---

### Flow 24: Missing POD Alert

**Entry point:** Execution board → route COMPLETED but POD missing

**User journey:**
```
1. Driver completes route without POD (legacy path)
2. Alert on Cockpit: "Tour 03 completed, but 1 POD missing"
3. Dispatcher clicks → sees:
   - Delivery #104 - Müller GmbH - No POD
   - Driver: Thomas M.
   - Completed: 14:28
4. Actions:
   - Contact driver to resubmit POD
   - Mark as "Proof waived" (requires manager approval)
   - Escalate to customer service
```

**Purpose:** **Ensure POD completeness for invoicing**

**Known gap:** Legacy "mark delivered" path bypasses POD flow (see audit doc)

---

## DSGVO & Compliance

### Flow 25: Data Subject Access Request (Art. 15)

**Entry point:** Driver profile → "Download My Data"

**User journey:**
```
1. Driver taps "Download My Data"
2. System exports:
   - User profile (name, email, phone)
   - Driver record (license, assignments)
   - Audit logs (login history)
3. ZIP file downloaded
4. Confirmation email sent
```

**Success criteria:**
- ✅ Export completes within 30 days (DSGVO Art. 12(3))
- ✅ Includes ALL personal data

**Known gap:** Export missing POD submissions, GPS tracks, chat messages (see audit doc finding #15)

**Related endpoint:** `GET /api/v1/gdpr/export`

---

### Flow 26: Right to Erasure (Art. 17)

**Entry point:** Driver profile → "Delete My Account"

**User journey:**
```
1. Driver taps "Delete My Account"
2. Warning: "This will permanently delete your data. Are you sure?"
3. Tap "Yes, Delete"
4. Confirmation code sent via email (TODO: currently returned in response)
5. Driver enters code
6. Backend:
   - User anonymized: email → `deleted_{uuid}@deleted.local`
   - Driver marked TERMINATED
   - Audit log entry created
7. Confirmation: "Account deleted. You have been logged out."
```

**Success criteria:**
- ✅ Deletion completed without undue delay
- ✅ User logged out immediately

**Known gaps:**
- POD photos/signatures not erased from S3 (see audit doc)
- Confirmation code stored in-memory (lost on pod restart)

**Related endpoint:** `POST /api/v1/gdpr/request-deletion`, `DELETE /api/v1/gdpr/delete-my-account`

---

### Flow 27: EU 561/2006 Driving Time Compliance

**Purpose:** Prevent driver fatigue violations (Art. 6, 34)

**User journey:**
```
1. Driver starts route → compliance timer starts
2. Live timer visible in app:
   - "Driving time today: 3h 42m / 9h limit"
   - "Break required in: 18 minutes"
3. At 4h 15m → Warning notification
4. At 4h 30m → "Stop required. Cannot start next delivery."
5. Driver takes 45-minute break → timer resets
6. Backend creates compliance_record:
   - driver_id, date, route_id
   - daily_driving_time_minutes: 258
   - break_start, break_end
7. Audit trail available to labor inspectors (BAG)
```

**Legal requirements:**
- Daily limit: 9 hours (extendable to 10h twice/week)
- Continuous driving: 4.5 hours max
- Break after 4.5h: 45 minutes minimum
- Weekly limit: 56 hours
- Bi-weekly limit: 90 hours

**CRITICAL GAP:** Compliance service exists but never called (see audit doc finding #1) → **BLOCKING for DE pilot**

**Related endpoint:** `POST /api/v1/compliance/update-record` (currently dead code)

---

## Implementation Priority

### Phase 1: MVP (Week 1-2)
1. ✅ Authentication (web + mobile)
2. ✅ Dashboard cockpit
3. ✅ Order list + create
4. ⚠️ Fleet readiness
5. ⚠️ Dispatcher → Driver route assignment

### Phase 2: Core Workflows (Week 3-4)
6. Scheduler run + proposal review
7. 3D load physics viewer (**THE WOW**)
8. Route dispatch
9. Driver: Today's routes
10. Driver: Start route + GPS stream

### Phase 3: POD & Execution (Week 5-6)
11. Live execution monitoring
12. Driver: POD capture (photo + signature)
13. Driver: Complete route
14. POD review queue (dispatcher)

### Phase 4: Compliance & Polish (Week 7-8)
15. **FIX:** EU 561 compliance logging (BLOCKING)
16. **FIX:** RouteCompletedEvent publishing
17. **FIX:** POD cross-tenant leak
18. **FIX:** S3 presigned URLs
19. Disruption handling
20. Exception resolution flows

### Phase 5: Legal & Production (Week 9-10)
21. DSGVO data export (fix gaps)
22. DSGVO right to erasure (fix S3 deletion)
23. §147 AO invoice archival (10-year WORM)
24. Stripe invoice verification
25. Security audit + penetration testing

---

## Success Metrics

### Dispatcher Workload Reduction
- **Target:** -40% time spent on phone calls
- **Measure:** Call logs before/after pilot

### Route Optimization
- **Target:** -15% empty kilometers
- **Measure:** `optimizationMetrics.distanceSaved`

### Volume Utilization
- **Target:** +10% (68% → 75%+)
- **Measure:** `optimizationMetrics.volumeUtilization`

### Safety
- **Target:** Zero documented axle overloads
- **Measure:** 3D physics violations logged

### Compliance
- **Target:** 100% EU 561 records
- **Measure:** `compliance_record` rows match route completions

---

## Testing Checklist

Refer to the [delivery-flow-e2e-audit.md](../../../pilot-materials/engineering-plans/delivery-flow-e2e-audit.md) for the complete 25-point manual test checklist.

**Critical tests:**
1. [ ] Cross-tenant isolation (routes, PODs, GPS)
2. [ ] EU 561 compliance record creation
3. [ ] POD S3 presigned URLs
4. [ ] RouteCompletedEvent publication
5. [ ] GPS WebSocket company-scoping
6. [ ] CSRF token validation
7. [ ] Offline POD queue
8. [ ] 3D physics calculations
9. [ ] Scheduler decision transparency
10. [ ] DSGVO export completeness

---

## Related Documentation

- [Demo Script](../../../pilot-materials/demo-script.md) - 20-minute live demo
- [Wow Moment Storyboard](../../../pilot-materials/wow-moment-storyboard.md) - 3D physics frame-by-frame
- [Dispatch Console Rebuild Plan](../../../pilot-materials/product-planning/dispatch-console-rebuild-plan.md) - UX blueprint
- [Delivery Flow E2E Audit](../../../pilot-materials/engineering-plans/delivery-flow-e2e-audit.md) - Production readiness audit
- [API Integration Guide](./API_INTEGRATION.md) - Backend endpoints
- [SDLC Complete](../SDLC_COMPLETE.md) - Full toolchain

---

**This document is the single source of truth for FleetCopilots user flows. When implementing any feature, start here.**
