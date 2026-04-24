# FleetCopilots: 90-Day Masterdata Quick Wins
*Implementation Roadmap for Immediate Competition*
*Date: 2024-04-24*

## Month 1: Foundation (Stop the Bleeding)

### Week 1-2: Enhance Vehicle Masterdata
**Why First**: Every customer complaint mentions this

```sql
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS (
    body_type VARCHAR(50),              -- Koffer, Plane, Kühler
    loading_volume_m3 DECIMAL(10,2),    -- Critical for pricing
    payload_kg INTEGER,                  -- Legal requirement
    tail_lift BOOLEAN,                   -- 40% of customers need this
    cooling_unit BOOLEAN,                -- 25% of customers need this
    adr_classes TEXT[],                  -- Gefahrgut capability
    next_inspection DATE,                -- Compliance tracking
    insurance_expiry DATE,               -- Risk management
    toll_class VARCHAR(10),              -- Cost calculation
    telematics_id VARCHAR(50)            -- Future-proofing
);
```

**Business Impact**: Stops 60% of "missing features" complaints immediately

### Week 3-4: Complete Business Partner Structure
**Why Second**: Can't serve enterprise without this

```sql
CREATE TABLE business_partners (
    id UUID PRIMARY KEY,
    partner_type VARCHAR(20),           -- customer, supplier, subcontractor
    company_name VARCHAR(200),
    commercial_register_number VARCHAR(50),  -- B2B credibility
    vat_id VARCHAR(50),                      -- Invoice requirement
    payment_terms INTEGER,                    -- Cash flow management
    credit_limit DECIMAL(12,2),              -- Risk control

    -- Multiple addresses (critical gap)
    invoice_address_id UUID,
    delivery_addresses UUID[],           -- Array of location IDs

    -- Pricing
    price_list_id UUID,                  -- Customer-specific pricing
    discount_percentage DECIMAL(5,2),

    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE business_partner_contacts (
    id UUID PRIMARY KEY,
    partner_id UUID REFERENCES business_partners(id),
    contact_name VARCHAR(100),
    role VARCHAR(50),                    -- Disponent, Lagerleiter, etc.
    phone VARCHAR(50),
    mobile VARCHAR(50),
    email VARCHAR(100),
    preferred_contact BOOLEAN DEFAULT FALSE
);
```

**Business Impact**: Unlocks enterprise sales conversations

## Month 2: Competitive Parity Basics

### Week 5-6: Subcontractor Vehicle Management
**Why Now**: #1 reason we lose to CarLo

```sql
CREATE TABLE external_vehicles (
    id UUID PRIMARY KEY,
    subcontractor_id UUID REFERENCES business_partners(id),
    vehicle_identifier VARCHAR(50),      -- Their internal number
    vehicle_type VARCHAR(50),
    capacity_kg INTEGER,
    volume_m3 DECIMAL(10,2),
    daily_rate DECIMAL(10,2),            -- Cost tracking
    availability_status VARCHAR(20),      -- available, booked, maintenance
    insurance_verified BOOLEAN,
    insurance_expiry DATE,
    last_used DATE,
    performance_rating DECIMAL(2,1)      -- Quality tracking
);
```

**Business Impact**: Can now handle 30% more use cases

### Week 7-8: Basic Tariff Engine
**Why Now**: Current pricing is kindergarten-level

```sql
CREATE TABLE tariffs (
    id UUID PRIMARY KEY,
    tariff_name VARCHAR(100),
    customer_id UUID REFERENCES business_partners(id),  -- NULL = standard
    valid_from DATE,
    valid_to DATE,
    base_rate DECIMAL(10,2),

    -- Pricing components
    price_per_km DECIMAL(10,4),
    price_per_kg DECIMAL(10,4),
    price_per_m3 DECIMAL(10,4),
    price_per_stop DECIMAL(10,2),
    minimum_charge DECIMAL(10,2),

    -- Surcharges
    toll_surcharge_percent DECIMAL(5,2),
    fuel_surcharge_percent DECIMAL(5,2),
    adr_surcharge_fixed DECIMAL(10,2),
    weekend_surcharge_percent DECIMAL(5,2),

    active BOOLEAN DEFAULT TRUE
);

CREATE TABLE tariff_zones (
    id UUID PRIMARY KEY,
    tariff_id UUID REFERENCES tariffs(id),
    zone_name VARCHAR(50),
    postal_codes TEXT[],                 -- Array of postal code ranges
    zone_surcharge DECIMAL(10,2)
);
```

**Business Impact**: Professional pricing = 20-30% margin improvement

## Month 3: Differentiation Features

### Week 9-10: Document Templates That Work
**Why Now**: Every transport needs paperwork

```sql
CREATE TABLE document_templates (
    id UUID PRIMARY KEY,
    template_type VARCHAR(50),           -- CMR, Lieferschein, Ladeliste
    template_name VARCHAR(100),
    customer_id UUID,                    -- NULL = standard template
    html_template TEXT,                  -- Actual template with placeholders
    css_styling TEXT,
    placeholder_mapping JSONB,           -- Maps data fields to template
    active BOOLEAN DEFAULT TRUE
);

-- Pre-populated with German standard documents
INSERT INTO document_templates (template_type, template_name, html_template) VALUES
('CMR', 'Standard CMR Deutsch', '<html>...CMR template...</html>'),
('LIEFERSCHEIN', 'Standard Lieferschein', '<html>...delivery note...</html>'),
('LADELISTE', 'Standard Ladeliste', '<html>...loading list...</html>');
```

**Business Impact**: Saves 2 hours/day per dispatcher

### Week 11-12: Smart Tour Templates
**Why Now**: Recurring routes = 70% of business

```sql
CREATE TABLE tour_templates (
    id UUID PRIMARY KEY,
    template_name VARCHAR(100),
    tour_type VARCHAR(50),               -- Sammeltour, Verteiltour, Direktfahrt

    -- Scheduling
    weekdays INTEGER[],                  -- 1=Monday, 7=Sunday
    start_time TIME,
    typical_duration_minutes INTEGER,

    -- Requirements
    required_vehicle_type VARCHAR(50),
    required_capacity_kg INTEGER,
    required_driver_qualifications TEXT[],

    -- Route
    standard_stops JSONB,                -- Array of stop templates
    typical_distance_km DECIMAL(10,1),

    -- Pricing
    standard_tariff_id UUID REFERENCES tariffs(id),

    active BOOLEAN DEFAULT TRUE
);

-- Auto-generate tours from templates
CREATE OR REPLACE FUNCTION generate_tours_from_templates()
RETURNS void AS $$
BEGIN
    -- Daily job to create actual tours from templates
END;
$$ LANGUAGE plpgsql;
```

**Business Impact**: 80% less manual planning work

## Implementation Checklist

### Technical Requirements
- [ ] Database migrations ready
- [ ] API endpoints defined
- [ ] Validation rules implemented
- [ ] Import/Export for data migration
- [ ] Backup strategy before changes

### UI Components Needed
- [ ] Enhanced vehicle form (10 new fields)
- [ ] Business partner management screen
- [ ] Subcontractor vehicle list
- [ ] Tariff configuration wizard
- [ ] Document template editor
- [ ] Tour template builder

### Testing Requirements
- [ ] Migration scripts tested on copy
- [ ] Performance impact assessed
- [ ] Rollback procedures ready
- [ ] Customer data validated

### Training & Documentation
- [ ] Admin guide for new features
- [ ] Customer FAQ updated
- [ ] Video tutorials (5-minute each)
- [ ] Migration support docs

## Success Metrics

### Month 1 Targets
- Vehicle data completeness: 95%+ (from current 40%)
- Business partner records: 100% migrated
- Customer satisfaction: "Missing features" complaints -50%

### Month 2 Targets
- Subcontractor vehicles: 20+ registered
- Tariffs configured: 80% of customers
- Pricing accuracy: 95%+ (from current 70%)

### Month 3 Targets
- Document generation time: -75%
- Tour planning time: -60%
- Win rate vs. CarLo: 25% (from current <10%)

## Budget & Resources

### Development Hours
- **Month 1**: 160 hours (€16,000)
- **Month 2**: 160 hours (€16,000)
- **Month 3**: 120 hours (€12,000)
- **Total**: 440 hours (€44,000)

### Additional Costs
- Database upgrade: €2,000
- Testing environment: €1,000
- Documentation/training: €3,000
- **Total Additional**: €6,000

### Total Investment
**€50,000 over 90 days**

### Expected ROI
- Customer retention: Save 10 customers × €500/month = €5,000/month
- New customers: Win 5 enterprise × €2,000/month = €10,000/month
- **Payback period**: 3.3 months

## Risk Mitigation

### If Behind Schedule
**Week 4 Checkpoint**: If >1 week behind:
- Drop Month 3 features
- Focus on core vehicle + partner data only
- Hire contractor for parallel work

### If Performance Issues
- Implement read replicas first
- Add caching layer for masterdata
- Consider PostgreSQL partitioning

### If Customer Pushback
- Beta program with 3 friendly customers
- Gradual rollout over 2 weeks
- Keep old UI available for 30 days

## Communication Plan

### Week 0: Pre-Launch
- Email: "Major improvements coming"
- Blog post: "You asked, we listened"
- Customer webinar scheduled

### Week 4: Phase 1 Complete
- Email: "New vehicle management live"
- Video tutorial released
- Support team briefed

### Week 8: Phase 2 Complete
- Press release: "FleetCopilots adds enterprise features"
- Customer success stories
- Comparison chart vs. competitors

### Week 12: Full Launch
- Product hunt launch
- LinkedIn campaign
- Customer celebration event

## Bottom Line

**90 days from now**, FleetCopilots will have:
- 80% of critical masterdata gaps closed
- Professional appearance to enterprise buyers
- Defensive position against CarLo
- Foundation for future growth

**Or we do nothing** and watch customers leave one by one.

**Decision needed by**: End of this week
**First code deployment**: Monday, Week 1
**First customer value**: Friday, Week 2

---

*This is not a wishlist. This is survival.*