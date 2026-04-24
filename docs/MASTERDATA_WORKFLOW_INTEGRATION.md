# FleetCopilots Masterdata Workflow Integration Guide

## Executive Summary

This document provides a comprehensive view of how masterdata entities integrate into FleetCopilots' four primary operational workflows: Planning, Execution, Finance, and Compliance. Each masterdata entity serves as a critical building block that enables fleet operations to function efficiently.

## Current Implementation Status
- **Coverage**: ~15% of required masterdata entities implemented
- **Critical Gaps**: Article Groups, Service Types, Tour Types, Loading Lists, Zones, Cost Centers
- **Available Entities**: Basic Vehicles, Drivers, Customers, Locations, Rate Cards, Equipment Maintenance, Operating Hours

---

## 1. PLANNING WORKFLOW

### Entity Relationships in Trip Planning

```mermaid
graph TB
    subgraph "Masterdata Layer"
        C[Customers]
        L[Locations/Depots]
        V[Vehicles]
        D[Drivers]
        TT[Tour Types]
        Z[Zones]
        RC[Rate Cards]
        PL[Price Lists]
        OH[Operating Hours]
    end
    
    subgraph "Planning Operations"
        TO[Transport Order]
        RP[Route Planning]
        VA[Vehicle Assignment]
        DA[Driver Assignment]
        PC[Price Calculation]
        TS[Time Slot Management]
    end
    
    C --> TO
    L --> TO
    TT --> TO
    TO --> RP
    V --> VA
    D --> DA
    Z --> RP
    RC --> PC
    PL --> PC
    OH --> TS
    VA --> RP
    DA --> RP
    PC --> TO
    TS --> RP
```

### How Entities Connect

#### **Customers → Transport Orders**
- Customer masterdata provides:
  - Delivery addresses (multiple locations per customer)
  - Contact persons for each location
  - Payment terms affecting invoicing
  - Special handling requirements
  - Operating hours for deliveries

#### **Locations/Depots → Route Planning**
- Location masterdata defines:
  - Geographic coordinates for route optimization
  - Loading dock specifications (height, number of ramps)
  - Access restrictions (vehicle size limitations)
  - Warehouse operating hours
  - Cross-docking capabilities

#### **Vehicles → Capacity Planning**
- Vehicle specifications determine:
  - Maximum payload (kg) for load optimization
  - Volume capacity (m³) for space planning
  - Equipment constraints (refrigeration, tail lift)
  - ADR certification for hazmat transport
  - Toll class for route cost calculation

#### **Tour Types → Standardized Routes**
- Tour types enable:
  - Pre-defined route templates (milk runs, hub-and-spoke)
  - Standard stop sequences
  - Service level definitions (express, standard)
  - Default time windows

#### **Rate Cards & Price Lists → Trip Pricing**
```typescript
// Price calculation flow
interface PriceCalculation {
  // Input from masterdata
  customer: CustomerDTO;           // Customer-specific rates
  rateCard: RateCardResponse;      // Base pricing rules
  serviceType: ServiceTypeDefinition; // Service classification
  zone: Zone;                       // Zone-based pricing
  vehicle: VehicleResponse;         // Vehicle cost factors
  
  // Output
  baseRate: number;
  surcharges: SurchargeDetail[];
  totalPrice: number;
}
```

### API Call Sequence for Trip Planning

```mermaid
sequenceDiagram
    participant UI as Planning UI
    participant API as Fleet API
    participant MD as Masterdata Service
    participant OPT as Optimization Engine
    
    UI->>API: Create Transport Order
    API->>MD: Get Customer Details
    MD-->>API: Customer + Locations
    API->>MD: Check Operating Hours
    MD-->>API: Available Time Slots
    API->>MD: Get Available Vehicles
    MD-->>API: Vehicle List + Specs
    API->>MD: Get Available Drivers
    MD-->>API: Driver List + Qualifications
    API->>OPT: Optimize Route
    OPT->>MD: Get Zone Data
    MD-->>OPT: Zone Distances
    OPT-->>API: Optimized Route
    API->>MD: Calculate Price
    MD-->>API: Total Cost
    API-->>UI: Complete Transport Order
```

---

## 2. EXECUTION WORKFLOW

### Entity Relationships in Route Execution

```mermaid
graph TB
    subgraph "Masterdata"
        DR[Drivers]
        VH[Vehicles]
        TR[Trailers]
        ST[Service Types]
        LL[Loading Lists]
        PD[Products]
        WH[Warehouses]
    end
    
    subgraph "Execution Operations"
        RS[Route Start]
        LC[Load Check]
        GP[GPS Tracking]
        SD[Stop Delivery]
        POD[Proof of Delivery]
        RT[Route Complete]
    end
    
    DR --> RS
    VH --> RS
    TR --> RS
    LL --> LC
    PD --> LC
    ST --> SD
    WH --> LC
    RS --> GP
    LC --> SD
    SD --> POD
    POD --> RT
```

### How Entities Connect

#### **Driver Masterdata → Route Execution**
- Driver profile provides:
  - License validations (C, CE, ADR)
  - Working time restrictions (max daily/weekly hours)
  - Language capabilities for international routes
  - Special qualifications (forklift, crane operation)

#### **Vehicle + Trailer → Load Configuration**
```typescript
interface LoadConfiguration {
  vehicle: {
    maxWeightKg: number;
    maxVolumeM3: number;
    palletCapacity: number;
    hasRefrigeration: boolean;
    temperatureRange?: {
      min: number;
      max: number;
    };
  };
  trailer?: {
    additionalWeightKg: number;
    additionalVolumeM3: number;
    couplingType: CouplingType;
  };
  totalCapacity: {
    weightKg: number;
    volumeM3: number;
    pallets: number;
  };
}
```

#### **Service Types → Billable Activities**
- Each stop can have multiple service types:
  - Standard delivery
  - Pallet exchange
  - Waiting time
  - Loading/unloading assistance
  - Temperature-controlled transport
  - Each service type has its own pricing

#### **Loading Lists → Cargo Management**
- Loading lists track:
  - Product quantities per stop
  - Loading sequence (LIFO/FIFO)
  - Special handling instructions
  - Weight distribution requirements
  - Dangerous goods segregation

### Real-time Execution Data Flow

```mermaid
graph LR
    subgraph "Mobile App"
        MA[Driver App]
    end
    
    subgraph "Backend"
        WS[WebSocket]
        EX[Execution Service]
    end
    
    subgraph "Masterdata"
        DRV[Driver Status]
        VEH[Vehicle Location]
        SRV[Service Completion]
    end
    
    MA -->|GPS Update| WS
    WS --> EX
    EX --> VEH
    MA -->|Service Complete| EX
    EX --> SRV
    MA -->|Break Start| EX
    EX --> DRV
```

---

## 3. FINANCE WORKFLOW

### Entity Relationships in Financial Operations

```mermaid
graph TB
    subgraph "Masterdata"
        RC[Rate Cards]
        PL[Price Lists]
        CC[Cost Centers]
        AG[Article Groups]
        ST[Service Types]
        CU[Customers]
        ZN[Zones]
    end
    
    subgraph "Financial Operations"
        IV[Invoice Generation]
        CS[Cost Allocation]
        RV[Revenue Recognition]
        PR[Profitability Analysis]
        TX[Tax Calculation]
    end
    
    RC --> IV
    PL --> IV
    CC --> CS
    AG --> RV
    ST --> IV
    CU --> IV
    ZN --> TX
    IV --> PR
    CS --> PR
    RV --> PR
```

### How Entities Connect

#### **Rate Cards → Invoice Generation**
The rate card system determines pricing based on multiple factors:

```typescript
interface InvoiceGeneration {
  // Base calculation from rate card
  baseCalculation: {
    rateCard: RateCardDetailResponse;
    calculationType: CalculationType; // FIXED, PER_KM, PER_HOUR, etc.
    serviceType: string;
    quantity: number;
  };
  
  // Surcharges from masterdata
  surcharges: {
    fuelSurcharge: number;        // Current fuel price adjustment
    tollCharges: number;           // From vehicle toll class
    weekendSurcharge: number;      // From rate card rules
    nightSurcharge: number;        // From service time
    hazmatSurcharge?: number;      // From product classification
  };
  
  // Customer-specific adjustments
  customerAdjustments: {
    priceList?: PriceList;         // Override rates
    discountPercentage: number;    // Volume discount
    paymentTerms: string;          // Net 30, etc.
  };
}
```

#### **Cost Centers → Profitability Tracking**
- Each route/tour assigned to cost centers for:
  - Department allocation (logistics, warehouse, admin)
  - Project tracking (special customer projects)
  - Vehicle operating costs
  - Driver labor costs
  - Overhead allocation

#### **Article Groups → Revenue Categorization**
```typescript
interface RevenueAnalysis {
  byArticleGroup: {
    'TRANSPORT_SERVICES': {
      revenue: number;
      margin: number;
      volume: number;
    };
    'HANDLING_SERVICES': {
      revenue: number;
      margin: number;
      volume: number;
    };
    'STORAGE_SERVICES': {
      revenue: number;
      margin: number;
      volume: number;
    };
  };
}
```

### Invoice Generation Flow

```mermaid
sequenceDiagram
    participant RT as Route Complete
    participant FS as Finance Service
    participant MD as Masterdata
    participant ERP as ERP System
    
    RT->>FS: Trigger Invoice
    FS->>MD: Get Customer Data
    MD-->>FS: Customer + Payment Terms
    FS->>MD: Get Rate Card
    MD-->>FS: Applicable Rates
    FS->>MD: Get Service Types
    MD-->>FS: Billable Services
    FS->>MD: Calculate Surcharges
    MD-->>FS: Total Surcharges
    FS->>FS: Generate Invoice
    FS->>ERP: Post to Accounting
    ERP-->>FS: Invoice Number
    FS-->>RT: Invoice Created
```

---

## 4. COMPLIANCE WORKFLOW

### Entity Relationships in Compliance Management

```mermaid
graph TB
    subgraph "Masterdata"
        EM[Equipment Maintenance]
        DL[Driver Licenses]
        VI[Vehicle Inspections]
        OH[Operating Hours]
        CP[Contact Persons]
        IN[Insurance]
        CT[Certificates]
    end
    
    subgraph "Compliance Operations"
        DR[Driving Time Rules]
        MI[Maintenance Scheduling]
        DC[Document Control]
        AU[Audit Trail]
        AL[Alerts & Notifications]
    end
    
    DL --> DR
    OH --> DR
    EM --> MI
    VI --> MI
    CP --> DC
    IN --> DC
    CT --> DC
    DR --> AU
    MI --> AU
    DC --> AU
    AU --> AL
```

### How Entities Connect

#### **Equipment Maintenance → Vehicle Compliance**
```typescript
interface ComplianceCheck {
  vehicle: {
    id: string;
    nextInspection: Date;          // TÜV/MOT
    insuranceExpiry: Date;
    maintenanceSchedule: {
      oilChange: { due: Date; mileage: number };
      brakeService: { due: Date; status: string };
      tireReplacement: { due: Date; treadDepth: number };
    };
  };
  
  compliance: {
    isRoadworthy: boolean;
    daysUntilInspection: number;
    overdueMaintenances: MaintenanceRecord[];
    complianceScore: number; // 0-100
  };
}
```

#### **Operating Hours → Legal Driving Limits**
- Enforces EU driving time regulations:
  - Max 9 hours daily driving (can extend to 10 hours twice per week)
  - Max 56 hours weekly driving
  - Min 45 minutes break after 4.5 hours
  - Min 11 hours daily rest (can reduce to 9 hours three times per week)

#### **Contact Persons → Certification Management**
- Track certifications per role:
  - Dangerous goods safety advisor (DGSA)
  - Transport manager CPC (Certificate of Professional Competence)
  - GDP responsible person (pharma)
  - Security advisor (high-value goods)

### Compliance Monitoring Dashboard

```typescript
interface ComplianceDashboard {
  vehicles: {
    total: number;
    compliant: number;
    attentionRequired: number;
    inspectionsDue30Days: VehicleResponse[];
  };
  
  drivers: {
    total: number;
    licensesExpiring30Days: DriverResponse[];
    hoursViolations: Array<{
      driver: DriverResponse;
      violation: string;
      date: Date;
    }>;
  };
  
  certificates: {
    adrExpiring: number;
    gdpExpiring: number;
    isoExpiring: number;
  };
  
  maintenance: {
    overdueCount: number;
    scheduledThisWeek: number;
    totalCostMTD: number;
  };
}
```

---

## Database Foreign Key Relationships

```mermaid
erDiagram
    COMPANY ||--o{ VEHICLE : owns
    COMPANY ||--o{ DRIVER : employs
    COMPANY ||--o{ CUSTOMER : serves
    COMPANY ||--o{ RATE_CARD : defines
    
    VEHICLE ||--o{ ROUTE : assigned_to
    VEHICLE ||--o{ MAINTENANCE : requires
    VEHICLE }o--|| DEPOT : based_at
    VEHICLE }o--o| TRAILER : coupled_with
    
    DRIVER ||--o{ ROUTE : operates
    DRIVER }o--|| USER : linked_to
    
    CUSTOMER ||--o{ LOCATION : has
    CUSTOMER ||--o{ TRANSPORT_ORDER : places
    CUSTOMER }o--o| RATE_CARD : uses
    CUSTOMER ||--o{ CONTACT_PERSON : has
    
    LOCATION ||--o{ OPERATING_HOURS : defines
    LOCATION ||--o{ WAYPOINT : becomes
    
    TRANSPORT_ORDER ||--o{ ROUTE : generates
    TRANSPORT_ORDER }o--o{ PRODUCT : contains
    
    ROUTE ||--o{ WAYPOINT : includes
    ROUTE }o--|| TOUR_TYPE : follows
    
    RATE_CARD ||--o{ RATE_CARD_LINE : contains
    RATE_CARD_LINE }o--o| SERVICE_TYPE : prices
    RATE_CARD_LINE }o--o| ZONE : applies_to
    
    PRODUCT }o--|| ARTICLE_GROUP : belongs_to
    PRODUCT ||--o{ LOADING_LIST_ITEM : appears_in
    
    LOADING_LIST ||--o{ LOADING_LIST_ITEM : contains
    LOADING_LIST }o--|| ROUTE : for
    
    COST_CENTER ||--o{ ROUTE : tracks
    COST_CENTER ||--o{ EXPENSE : accumulates
```

---

## Business Scenario Examples

### Scenario 1: Temperature-Controlled Pharmaceutical Delivery

**Masterdata Required:**
- **Customer**: Pharmacy chain with GDP requirements
- **Products**: Temperature-sensitive medicines (2-8°C)
- **Vehicle**: Refrigerated truck with temperature logging
- **Driver**: GDP-trained with valid certificate
- **Rate Card**: Premium rate for cold chain transport
- **Zones**: City center delivery zones with time restrictions

**Workflow Integration:**
1. **Planning**: System selects only GDP-certified drivers and refrigerated vehicles
2. **Execution**: Continuous temperature monitoring via telematics
3. **Finance**: Premium pricing applied automatically (cold chain surcharge)
4. **Compliance**: Temperature logs attached to POD for audit trail

### Scenario 2: Multi-Stop Retail Distribution

**Masterdata Required:**
- **Tour Type**: Standard distribution route
- **Customers**: 15 retail stores with varying operating hours
- **Products**: Mixed general merchandise
- **Vehicle**: 7.5-ton box truck with tail lift
- **Loading List**: Optimized for LIFO delivery sequence
- **Cost Center**: Retail distribution department

**Workflow Integration:**
1. **Planning**: 
   - Route optimization considers store operating hours
   - Load planning based on delivery sequence
   - Vehicle selected based on total weight/volume
   
2. **Execution**:
   - Driver follows pre-optimized route
   - Each stop updates inventory levels
   - Service types logged (delivery, pallet exchange)
   
3. **Finance**:
   - Costs allocated to retail distribution cost center
   - Invoice generated per customer based on delivered items
   - Pallet exchange tracked separately
   
4. **Compliance**:
   - Driver hours tracked against daily limits
   - Vehicle load within legal weight limits
   - All deliveries within operating hours

### Scenario 3: Hazardous Materials Transport

**Masterdata Required:**
- **Products**: UN1203 Gasoline (Class 3 Flammable Liquid)
- **Vehicle**: ADR-certified tanker
- **Driver**: Valid ADR license for Class 3
- **Route**: Avoiding tunnel restrictions (Code D)
- **Documentation**: CMR with dangerous goods declaration
- **Emergency Equipment**: As per ADR requirements

**Workflow Integration:**
1. **Planning**:
   - System filters only ADR-certified vehicles and drivers
   - Route planning avoids restricted tunnels
   - Segregation rules prevent incompatible goods
   
2. **Execution**:
   - Driver carries required ADR documentation
   - Emergency response plan accessible
   - Special parking requirements at rest stops
   
3. **Finance**:
   - ADR surcharge automatically applied
   - Higher insurance costs allocated
   - Special equipment depreciation tracked
   
4. **Compliance**:
   - ADR certificate expiry monitoring
   - Vehicle inspection includes ADR equipment
   - Incident reporting per regulations
   - Training records maintained

---

## API Integration Patterns

### Masterdata Caching Strategy
```typescript
interface MasterdataCache {
  // Frequently accessed, rarely changed
  highCache: {
    vehicles: Map<string, VehicleResponse>;      // 1 hour TTL
    drivers: Map<string, DriverResponse>;        // 1 hour TTL
    zones: Map<string, Zone>;                    // 24 hour TTL
    tourTypes: Map<string, TourType>;           // 24 hour TTL
  };
  
  // Moderate access, occasional changes
  mediumCache: {
    customers: Map<string, CustomerDTO>;         // 15 min TTL
    products: Map<string, ProductResponse>;      // 30 min TTL
    rateCards: Map<string, RateCardResponse>;   // 30 min TTL
  };
  
  // Real-time data, no caching
  realTime: {
    vehicleLocation: WebSocketStream;
    driverStatus: WebSocketStream;
    maintenanceAlerts: EventStream;
  };
}
```

### Batch Loading Pattern
```typescript
// Load all required masterdata for route planning
async function loadPlanningContext(customerId: string): Promise<PlanningContext> {
  const [customer, vehicles, drivers, rateCards, zones] = await Promise.all([
    api.customers.get(customerId),
    api.vehicles.list({ status: 'ACTIVE' }),
    api.drivers.list({ isAvailable: true }),
    api.rateCards.list({ customerId, status: 'ACTIVE' }),
    api.zones.list({ zoneType: 'DELIVERY' })
  ]);
  
  return {
    customer,
    availableVehicles: vehicles,
    availableDrivers: drivers,
    applicableRates: rateCards,
    deliveryZones: zones
  };
}
```

---

## Implementation Priorities

### Critical Path (Must Have)
1. **Article Groups** - Revenue categorization
2. **Service Types** - Billable activity tracking
3. **Tour Types** - Standardized route templates
4. **Zones** - Geographic pricing and restrictions
5. **Cost Centers** - Profitability analysis

### High Priority (Should Have)
1. **Loading Lists** - Cargo management
2. **Contact Persons** - Multi-contact per customer
3. **Price Lists** - Customer-specific pricing
4. **Depot/Warehouse** - Multi-location operations
5. **Product Catalog** - Detailed cargo specifications

### Future Enhancements
1. **Dangerous Goods** - Full ADR compliance
2. **Swap Bodies** - Intermodal transport
3. **Border Crossings** - International logistics
4. **Quality Certificates** - ISO, GDP, SQAS tracking
5. **Advanced KPIs** - Predictive analytics

---

## Conclusion

The masterdata layer forms the foundation of all FleetCopilots operations. Current implementation covers basic entities but lacks the depth required for enterprise-grade logistics operations. Full implementation of the missing entities would enable:

- **30-40% reduction** in manual data entry
- **50% improvement** in route planning efficiency
- **Real-time compliance** monitoring
- **Automated financial** workflows
- **Data-driven optimization** decisions

The interconnected nature of these entities means that partial implementation limits the system's effectiveness. A phased but comprehensive approach to masterdata expansion is recommended to unlock the platform's full potential.
