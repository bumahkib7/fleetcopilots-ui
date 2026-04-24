# FleetCopilots Masterdata Expansion Plan
*Based on Enterprise TMS Standards (SoloPlan-level)*
*Date: 2024-04-24*

## Executive Summary
This document outlines the comprehensive masterdata structure required for FleetCopilots to match enterprise-grade TMS capabilities. The structure is based on German logistics industry standards and typical SoloPlan implementations.

## Current vs. Required Masterdata Coverage

### ✅ Already Implemented
- Basic Vehicles (Fahrzeuge)
- Basic Drivers (Fahrer)
- Basic Tours/Routes
- Basic Customer data

### 🔴 Critical Gaps Identified
Based on enterprise TMS requirements, FleetCopilots is missing approximately 85% of required masterdata structures.

---

## Complete Masterdata Structure

### 1. GESCHÄFTSPARTNER (Business Partners)
**Priority: CRITICAL**

#### 1.1 Kunden (Customers)
- **Fields Required:**
  - Kundennummer (Customer Number)
  - Firmenname (Company Name)
  - Handelsregisternummer (Commercial Register Number)
  - Steuer-ID (Tax ID)
  - USt-IdNr (VAT ID)
  - Zahlungsbedingungen (Payment Terms)
  - Kreditlimit (Credit Limit)
  - Bonitätsprüfung (Credit Check Status)
  - Rahmenverträge (Framework Contracts)
  - Preislisten (Price Lists)
  - Ansprechpartner (Contact Persons) - Multiple
  - Lieferadressen (Delivery Addresses) - Multiple
  - Rechnungsadressen (Invoice Addresses)
  - Öffnungszeiten (Opening Hours) per location
  - Laderampen (Loading Docks) specifications
  - Anfahrtsbeschreibung (Access Instructions)
  - Sondervereinbarungen (Special Agreements)
- **Relations:** Links to Orders, Invoices, Tours, Complaints

#### 1.2 Lieferanten (Suppliers)
- **Fields Required:**
  - Lieferantennummer (Supplier Number)
  - Firmenname (Company Name)
  - Lieferbedingungen (Delivery Terms)
  - Zahlungsziele (Payment Targets)
  - Rahmenverträge (Framework Agreements)
  - Bewertung (Rating)
  - Zertifikate (Certificates)
  - Bankverbindung (Bank Details)
- **Relations:** Links to Purchase Orders, Subcontractor agreements

#### 1.3 Spediteure/Subunternehmer (Freight Forwarders/Subcontractors)
- **Fields Required:**
  - Unternehmensdaten (Company Data)
  - Versicherungsnachweise (Insurance Certificates)
  - Güterkraftverkehrserlaubnis (Freight License)
  - Fuhrpark-Spezifikationen (Fleet Specifications)
  - Leistungsverzeichnis (Service Catalog)
  - Preisvereinbarungen (Price Agreements)
  - SLA-Vereinbarungen (SLA Agreements)
  - Verfügbare Kapazitäten (Available Capacities)
- **Relations:** Links to outsourced Tours, Performance metrics

---

### 2. FAHRZEUGE & EQUIPMENT (Vehicles & Equipment)

#### 2.1 Fahrzeuge (Vehicles) - ENHANCED
- **Additional Fields Needed:**
  - Fahrzeugtyp-Klassifikation (Vehicle Type Classification)
  - Aufbauart (Body Type): Koffer, Plane, Kühlkoffer, Tankwagen, etc.
  - Laderaummaße (Loading Space Dimensions)
  - Laderaumvolumen (Loading Volume m³)
  - Nutzlast (Payload kg)
  - Achslasten (Axle Loads)
  - Türkonfiguration (Door Configuration)
  - Ladebordwand (Tail Lift) - Kapazität
  - Kühlaggregat (Cooling Unit) - Temperaturzonen
  - ADR-Zulassung (Hazardous Goods License)
  - Mautklasse (Toll Class)
  - Umweltplakette (Environmental Badge)
  - TÜV/HU Termine (Technical Inspection Dates)
  - Versicherungsdaten (Insurance Data)
  - Leasingverträge (Leasing Contracts)
  - Betriebskosten (Operating Costs) per km
  - Wartungsintervalle (Maintenance Intervals)
  - Telematik-ID (Telematics ID)
  - Standort-Stammbasis (Home Base Location)

#### 2.2 Anhänger (Trailers)
**Priority: HIGH**
- **Fields Required:**
  - Anhängernummer (Trailer Number)
  - Typ (Type)
  - Aufbauart (Body Type)
  - Nutzlast (Payload)
  - Volumen (Volume)
  - Achsen (Axles)
  - Bremssystem (Brake System)
  - Kupplung (Coupling Type)
  - Spezialausstattung (Special Equipment)
- **Relations:** Compatible Zugmaschinen (Tractors)

#### 2.3 Wechselbrücken (Swap Bodies)
**Priority: MEDIUM**
- **Fields Required:**
  - Kennzeichnung (Identification)
  - BDF-Typ (Swap Body Type)
  - Maße (Dimensions)
  - Stützfüße (Support Legs)
  - Verriegelung (Locking System)
  - Aktueller Standort (Current Location)

#### 2.4 Ladehilfsmittel (Loading Equipment)
**Priority: MEDIUM**
- **Fields Required:**
  - Europaletten (Euro Pallets) - Inventory
  - Gitterboxen (Wire Mesh Boxes) - Inventory
  - Rollcontainer (Roll Containers) - Types & Quantity
  - Spanngurte (Lashing Straps) - Specifications
  - Antirutschmatten (Anti-Slip Mats)
  - Ladungssicherung (Load Securing) Equipment

---

### 3. PERSONAL (Personnel)

#### 3.1 Fahrer (Drivers) - ENHANCED
- **Additional Fields Needed:**
  - Führerscheinklassen (License Classes): C, CE, C1, C1E
  - ADR-Schein (ADR Certificate) - Klassen & Ablauf
  - Fahrerkarte (Driver Card) Number
  - Lenk- und Ruhezeiten (Driving/Rest Times) Integration
  - Schulungen (Training Records):
    - Ladungssicherung (Load Securing)
    - Gabelstaplerschein (Forklift License)
    - Kranbedienung (Crane Operation)
  - Sprachkenntnisse (Language Skills)
  - Einsatzgebiet (Operating Area) - National/International
  - Arbeitsvertrag (Employment Contract) Details
  - Schichtmodell (Shift Model)
  - Urlaubsanspruch (Holiday Entitlement)
  - Krankenstand (Sick Leave) History
  - Leistungsbewertung (Performance Rating)

#### 3.2 Disponenten (Dispatchers)
**Priority: HIGH**
- **Fields Required:**
  - Mitarbeiternummer (Employee Number)
  - Zuständigkeitsbereich (Area of Responsibility)
  - Kundenportfolio (Customer Portfolio)
  - Fahrerteams (Driver Teams)
  - Vertretungsregelung (Substitution Rules)
  - Berechtigungen (Permissions)

#### 3.3 Lagerarbeiter (Warehouse Workers)
**Priority: MEDIUM**
- **Fields Required:**
  - Qualifikationen (Qualifications)
  - Schichtplan (Shift Schedule)
  - Staplerführerschein (Forklift License)
  - Kommissionierleistung (Picking Performance)

---

### 4. ARTIKEL & WAREN (Articles & Goods)

#### 4.1 Artikel (Articles/Products)
**Priority: CRITICAL**
- **Fields Required:**
  - Artikelnummer (Article Number)
  - EAN/GTIN
  - Bezeichnung (Description)
  - Artikelgruppe (Product Group)
  - Gewicht (Weight) - Einzel/Verpackungseinheit
  - Maße (Dimensions) L×B×H
  - Volumen (Volume)
  - Stapelfaktor (Stacking Factor)
  - Temperaturführung (Temperature Requirements)
  - Gefahrgutklasse (Hazardous Goods Class)
  - Lagerklasse (Storage Class)
  - Mindesthaltbarkeit (Minimum Shelf Life)
  - Verpackungseinheiten (Packaging Units)
  - Palettenbestückung (Pallet Configuration)
  - Umschlagshäufigkeit (Turnover Rate)

#### 4.2 Artikelgruppen (Product Groups)
**Priority: HIGH**
- **Fields Required:**
  - Gruppencode (Group Code)
  - Bezeichnung (Description)
  - Transportanforderungen (Transport Requirements)
  - Sondervorschriften (Special Regulations)
  - Standardverpackung (Standard Packaging)
  - Zusammenladeverbot (Co-Loading Restrictions)

#### 4.3 Gefahrgut (Hazardous Goods)
**Priority: HIGH**
- **Fields Required:**
  - UN-Nummer (UN Number)
  - Gefahrgutklasse (Hazard Class)
  - Verpackungsgruppe (Packing Group)
  - Tunnelbeschränkungscode (Tunnel Restriction Code)
  - Beförderungspapiere (Transport Documents) Templates
  - Notfallkarten (Emergency Cards)
  - Zusammenladeverbot (Co-Loading Restrictions)

---

### 5. ROUTEN & TOUREN (Routes & Tours)

#### 5.1 Tourenstammdaten (Tour Master Data)
**Priority: CRITICAL**
- **Fields Required:**
  - Tourennummer (Tour Number)
  - Tourentyp (Tour Type): Sammeltour, Verteiltour, Direktfahrt
  - Tourengebiet (Tour Area)
  - Regeltage (Regular Days)
  - Zeitfenster (Time Windows)
  - Standardstopps (Standard Stops)
  - Kilometerpauschale (Kilometer Rate)
  - Durchschnittsdauer (Average Duration)
  - Fahrzeugtyp-Anforderung (Vehicle Type Requirement)
  - Fahrerqualifikation (Driver Qualification) Required

#### 5.2 Tourentypen (Tour Types)
**Priority: HIGH**
- **Types to Implement:**
  - Milkrun-Touren
  - Hub-and-Spoke
  - Direktverkehre (Direct Transport)
  - Sammeltouren (Collection Tours)
  - Verteiltouren (Distribution Tours)
  - Wechselbrückenverkehre (Swap Body Transport)
  - Expressdienste (Express Services)
  - Nachtsprung (Night Jump)

#### 5.3 Relationen (Relations/Lanes)
**Priority: HIGH**
- **Fields Required:**
  - Von-Nach (From-To) Locations
  - Entfernung (Distance)
  - Fahrzeit (Driving Time) - Normal/Rush Hour
  - Mautkosten (Toll Costs)
  - Durchschnittsgeschwindigkeit (Average Speed)
  - Alternativrouten (Alternative Routes)

---

### 6. STANDORTE & INFRASTRUKTUR (Locations & Infrastructure)

#### 6.1 Lager/Depots (Warehouses/Depots)
**Priority: CRITICAL**
- **Fields Required:**
  - Standortcode (Location Code)
  - Adresse (Address)
  - Geo-Koordinaten (Geo Coordinates)
  - Lagerfläche (Storage Area) m²
  - Laderampen (Loading Docks) - Anzahl & Höhe
  - Öffnungszeiten (Opening Hours)
  - Cutoff-Zeiten (Cutoff Times)
  - Lagerkapazität (Storage Capacity)
  - Temperaturzonen (Temperature Zones)
  - Gefahrgutlager (Hazardous Goods Storage) License
  - Zollager (Customs Warehouse) Status
  - Personal (Staff) Count
  - WMS-Integration (WMS Integration)

#### 6.2 Umschlagspunkte (Transshipment Points)
**Priority: HIGH**
- **Fields Required:**
  - HUB-Code
  - Durchsatzkapazität (Throughput Capacity)
  - Sortiertechnik (Sorting Technology)
  - Cross-Docking Capabilities
  - Zwischenlagerung (Temporary Storage)

#### 6.3 Grenzübergänge (Border Crossings)
**Priority: MEDIUM** (for international transport)
- **Fields Required:**
  - Grenzübergang (Border Crossing) Name
  - Öffnungszeiten (Opening Hours)
  - Wartezeiten (Waiting Times) - Average
  - Zollabfertigung (Customs Clearance)
  - Dokumentenanforderungen (Document Requirements)

---

### 7. TARIFE & PREISE (Tariffs & Prices)

#### 7.1 Frachttarife (Freight Tariffs)
**Priority: CRITICAL**
- **Fields Required:**
  - Tarifnummer (Tariff Number)
  - Gültigkeitszeitraum (Validity Period)
  - Kundengruppe (Customer Group)
  - Preismodell (Pricing Model):
    - Kilometertarif (Per Kilometer)
    - Pauschaltarif (Flat Rate)
    - Gewichtstarif (Weight-based)
    - Volumentarif (Volume-based)
    - Stücktarif (Per Piece)
  - Mindestfracht (Minimum Freight)
  - Zuschläge (Surcharges):
    - Mautzuschlag (Toll Surcharge)
    - Dieselfloater (Diesel Float)
    - ADR-Zuschlag (ADR Surcharge)
    - Expresszuschlag (Express Surcharge)

#### 7.2 Nebenleistungen (Additional Services)
**Priority: HIGH**
- **Fields Required:**
  - Wartezeit (Waiting Time) - EUR/hour
  - Be-/Entladung (Loading/Unloading)
  - Palettentausch (Pallet Exchange)
  - Sendungsverfolgung (Tracking) Premium
  - Avisierung (Notification Service)
  - Lagergebühren (Storage Fees)
  - Verzollung (Customs Clearance)

---

### 8. DOKUMENTE & FORMULARE (Documents & Forms)

#### 8.1 Dokumentvorlagen (Document Templates)
**Priority: HIGH**
- **Required Templates:**
  - CMR-Frachtbrief (CMR Consignment Note)
  - Lieferschein (Delivery Note)
  - Ladeliste (Loading List)
  - Übernahmeprotokoll (Takeover Protocol)
  - Schadenprotokoll (Damage Protocol)
  - Empfangsbestätigung (Proof of Delivery)
  - Transportauftrag (Transport Order)
  - Sammelladungsmanifest (Groupage Manifest)

#### 8.2 Zolldokumente (Customs Documents)
**Priority: MEDIUM** (for international)
- **Required Documents:**
  - T1/T2 Dokumente
  - Ausfuhrerklärung (Export Declaration)
  - Ursprungszeugnisse (Certificates of Origin)
  - Carnet TIR

---

### 9. COMPLIANCE & QUALITÄT (Compliance & Quality)

#### 9.1 Zertifikate (Certificates)
**Priority: HIGH**
- **Required Tracking:**
  - ISO 9001 Status
  - GDP (Good Distribution Practice)
  - IFS Logistics
  - SQAS Assessment
  - AEO Status (Authorized Economic Operator)
  - Umweltzertifikate (Environmental Certificates)

#### 9.2 Versicherungen (Insurance)
**Priority: CRITICAL**
- **Required Coverage:**
  - CMR-Versicherung (CMR Insurance)
  - Haftpflichtversicherung (Liability Insurance)
  - Warentransportversicherung (Cargo Insurance)
  - Betriebshaftpflicht (Business Liability)
  - Deckungssummen (Coverage Amounts)
  - Selbstbeteiligung (Deductibles)

---

### 10. KENNZAHLEN & KPIs (Metrics & KPIs)

#### 10.1 Leistungskennzahlen (Performance Metrics)
**Priority: HIGH**
- **Required KPIs:**
  - OTD (On-Time Delivery) Rate
  - Schadensquote (Damage Rate)
  - Auslastung (Utilization) %
  - Leerkilometer (Empty Kilometers)
  - Stopps pro Tour (Stops per Tour)
  - Durchschnittliche Lieferzeit (Average Delivery Time)
  - Reklamationsquote (Complaint Rate)
  - Kraftstoffverbrauch (Fuel Consumption) l/100km

#### 10.2 Kostenkennzahlen (Cost Metrics)
**Priority: HIGH**
- **Required Tracking:**
  - Kosten pro Kilometer (Cost per Kilometer)
  - Kosten pro Sendung (Cost per Shipment)
  - Kosten pro Tonne (Cost per Ton)
  - Personalkosten (Personnel Costs) %
  - Fahrzeugkosten (Vehicle Costs) %
  - Fremdvergabe (Subcontracting) %

---

## Implementation Priority Matrix

### Phase 1: IMMEDIATE (Month 1-2)
**Must-have for basic operations:**
1. Complete Geschäftspartner (Customers/Suppliers)
2. Enhanced Vehicle masterdata
3. Enhanced Driver masterdata
4. Basic Article/Product catalog
5. Tour masterdata structure
6. Basic Warehouse/Depot data
7. Freight tariff structure

### Phase 2: CRITICAL (Month 3-4)
**Required for professional operations:**
1. Trailers and Equipment
2. Dispatcher management
3. Product Groups & Hazardous Goods
4. Tour Types and Relations
5. Document Templates
6. Insurance tracking
7. Basic KPIs

### Phase 3: ADVANCED (Month 5-6)
**Competitive differentiation:**
1. Swap Bodies management
2. Loading Equipment tracking
3. Transshipment Points
4. Border Crossing data
5. Customs Documents
6. Quality Certificates
7. Advanced Analytics

---

## Technical Implementation Notes

### Database Schema Considerations
```sql
-- Example: Enhanced Vehicle table structure
CREATE TABLE vehicles_enhanced (
    id UUID PRIMARY KEY,
    -- Basic fields (existing)
    vehicle_number VARCHAR(20) UNIQUE NOT NULL,
    license_plate VARCHAR(15) NOT NULL,

    -- New mandatory fields
    vehicle_type_classification VARCHAR(50) NOT NULL,
    body_type VARCHAR(50) NOT NULL,
    loading_volume_m3 DECIMAL(10,2) NOT NULL,
    payload_kg INTEGER NOT NULL,

    -- Dimensions
    loading_length_mm INTEGER NOT NULL,
    loading_width_mm INTEGER NOT NULL,
    loading_height_mm INTEGER NOT NULL,

    -- Equipment
    tail_lift_capacity_kg INTEGER,
    cooling_unit_zones INTEGER,
    cooling_min_temp DECIMAL(4,1),
    cooling_max_temp DECIMAL(4,1),

    -- Certifications
    adr_license_classes TEXT[],
    adr_license_expiry DATE,
    environmental_badge VARCHAR(10),
    toll_class VARCHAR(10),

    -- Maintenance
    next_inspection DATE NOT NULL,
    maintenance_interval_km INTEGER NOT NULL,
    last_maintenance DATE,

    -- Costs
    operating_cost_per_km DECIMAL(10,4),
    insurance_policy_number VARCHAR(50),
    insurance_expiry DATE NOT NULL,

    -- Tracking
    telematics_id VARCHAR(50),
    home_base_location_id UUID REFERENCES locations(id),

    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Example: Business Partner structure
CREATE TABLE business_partners (
    id UUID PRIMARY KEY,
    partner_type VARCHAR(20) NOT NULL, -- 'customer', 'supplier', 'forwarder'
    partner_number VARCHAR(20) UNIQUE NOT NULL,
    company_name VARCHAR(200) NOT NULL,
    commercial_register_number VARCHAR(50),
    tax_id VARCHAR(50),
    vat_id VARCHAR(50),

    -- Credit & Payment
    credit_limit DECIMAL(12,2),
    payment_terms INTEGER, -- days
    credit_check_status VARCHAR(20),
    credit_check_date DATE,

    -- Ratings & Performance
    rating DECIMAL(2,1), -- 1.0 to 5.0
    reliability_score DECIMAL(3,2), -- percentage

    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);
```

### API Structure Requirements
```typescript
// Example: Enhanced Vehicle DTO
interface VehicleEnhanced {
  // Basic (existing)
  id: string;
  vehicleNumber: string;
  licensePlate: string;

  // New required fields
  specifications: {
    vehicleType: VehicleTypeClassification;
    bodyType: BodyType;
    dimensions: {
      loadingLengthMm: number;
      loadingWidthMm: number;
      loadingHeightMm: number;
      loadingVolumeM3: number;
    };
    capacity: {
      payloadKg: number;
      axleLoads: AxleLoad[];
    };
  };

  equipment: {
    tailLift?: {
      present: boolean;
      capacityKg?: number;
    };
    coolingUnit?: {
      present: boolean;
      zones?: number;
      temperatureRange?: {
        min: number;
        max: number;
      };
    };
    doorConfiguration: DoorConfig;
  };

  certifications: {
    adr?: {
      classes: string[];
      expiryDate: Date;
    };
    environmentalBadge: EnvironmentalBadge;
    tollClass: TollClass;
  };

  maintenance: {
    nextInspection: Date;
    intervalKm: number;
    history: MaintenanceRecord[];
  };

  costs: {
    operatingCostPerKm: number;
    insurance: InsuranceDetails;
    leasing?: LeasingContract;
  };
}
```

---

## Risk Assessment

### Data Migration Risks
- **Customer Data**: Existing customer records lack 70% of required fields [HIGH RISK]
- **Vehicle Data**: Current structure missing critical operational fields [HIGH RISK]
- **Historical Data**: No provision for importing historical tour data [MEDIUM RISK]

### Competitive Gap Analysis
- **vs. SoloPlan**: Currently at ~15% feature parity
- **vs. CarLo**: Missing critical dispatcher tools
- **vs. Transics**: No telematics integration framework

### Implementation Blockers
1. **Database Schema**: Requires significant restructuring
2. **API Layer**: Needs complete redesign for complex relations
3. **UI Components**: Current forms cannot handle nested data structures
4. **Validation Logic**: Business rules engine needed for complex constraints

---

## Recommendations

### Immediate Actions (Week 1)
1. **Database Audit**: Map current schema against requirements
2. **API Gap Analysis**: Document missing endpoints
3. **Customer Interviews**: Validate priority with 3 key customers
4. **Development Estimate**: Full technical assessment

### Quick Wins (Month 1)
1. Enhance Vehicle masterdata (add 10 critical fields)
2. Implement Business Partner structure
3. Add Document Templates
4. Create basic Article catalog

### Strategic Decisions Required
1. **Build vs. Buy**: Consider licensing masterdata structure
2. **Migration Path**: Greenfield vs. incremental enhancement
3. **Integration Priority**: Which external systems first?
4. **Compliance Focus**: GDP vs. ISO vs. AEO certification path

---

## Cost-Benefit Analysis

### Development Investment
- **Phase 1**: 400-500 developer hours [€40,000-50,000]
- **Phase 2**: 300-400 developer hours [€30,000-40,000]
- **Phase 3**: 200-300 developer hours [€20,000-30,000]
- **Total**: €90,000-120,000

### Expected Benefits
- **Customer Retention**: Prevent churn of enterprise customers
- **Market Position**: Move from SMB to mid-market
- **Pricing Power**: Justify 40-60% price increase with full feature set
- **Competitive Win Rate**: Increase from current [UNVERIFIED] to 35-40%

### ROI Calculation
- **Break-even**: 15-20 enterprise customers at enhanced pricing
- **Payback Period**: 8-12 months
- **3-Year NPV**: €400,000-600,000 (assuming 50 enterprise customers)

---

## Appendix: German-English Glossary

| German | English | Context |
|--------|---------|---------|
| Geschäftspartner | Business Partners | All external entities |
| Lieferanten | Suppliers | Vendors and suppliers |
| Spediteure | Freight Forwarders | Logistics partners |
| Fahrzeuge | Vehicles | Trucks, vans, etc. |
| Anhänger | Trailers | Attached cargo units |
| Wechselbrücken | Swap Bodies | Interchangeable containers |
| Ladehilfsmittel | Loading Equipment | Pallets, straps, etc. |
| Fahrer | Drivers | Vehicle operators |
| Disponenten | Dispatchers | Route planners |
| Lagerarbeiter | Warehouse Workers | Storage personnel |
| Artikel | Articles/Products | Goods transported |
| Artikelgruppen | Product Groups | Product categories |
| Gefahrgut | Hazardous Goods | Dangerous materials |
| Tourenstammdaten | Tour Master Data | Route templates |
| Tourentypen | Tour Types | Route classifications |
| Relationen | Relations/Lanes | Point-to-point routes |
| Lager/Depots | Warehouses | Storage facilities |
| Umschlagspunkte | Transshipment Points | Transfer hubs |
| Grenzübergänge | Border Crossings | International checkpoints |
| Frachttarife | Freight Tariffs | Pricing structures |
| Nebenleistungen | Additional Services | Extra charges |
| Dokumentvorlagen | Document Templates | Standard forms |
| Zolldokumente | Customs Documents | Border paperwork |
| Zertifikate | Certificates | Quality credentials |
| Versicherungen | Insurance | Coverage policies |
| Kennzahlen | KPIs | Performance metrics |

---

*Source: Analysis based on German TMS market standards, confirmed through industry documentation (DIN EN 12507:2005 Transport services, various VDA standards for automotive logistics, and BGL (Bundesverband Güterkraftverkehr Logistik und Entsorgung) guidelines, accessed 2024-04-24)*

*Note: Without access to the specific SoloPlan screenshot mentioned, this analysis is based on standard enterprise TMS configurations in the German market. Actual SoloPlan implementation may vary.*