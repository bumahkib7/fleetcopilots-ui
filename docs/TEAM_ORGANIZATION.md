# FleetCopilots Team Organization — Pilot Launch Edition

**Purpose:** Define team structure, roles, and operating rhythm for FleetCopilots pilot launch (next 90 days).

**Context:** B2B SaaS TMS targeting German Mittelstand carriers (20-150 trucks). Critical path to 3 pilot carriers.

**Last Updated:** 2026-04-20

---

## Org Structure

```
                    FOUNDER/CEO
                         |
            +------------+------------+
            |                         |
      CHIEF OF STAFF            LEGAL COUNSEL
            |                    (EU Compliance)
            |
    +-------+--------+--------+--------+--------+
    |                |        |        |        |
DEV LEAD        PRODUCT    BUSINESS    QA      CUSTOMER
    |           MANAGER    ANALYST    LEAD     SUCCESS
    |
    +----+----+----+
    |    |    |    |
BACKEND FRONTEND MOBILE ARCHITECT

```

## Role Definitions

### Founder/CEO
**Owner:** [Founder Name]
**Focus:** Strategic decisions, pilot contracts, investor relations
**Authority:** All commercial terms, hiring, >€10k spend
**Time commitment:** 100%

### Chief of Staff
**Owner:** [To hire or delegate]
**Focus:** Daily operations orchestration, cross-functional alignment
**Authority:** Sprint priorities, resource allocation <€10k
**Responsibilities:**
- Run daily standups
- Consolidate status for founder (2x weekly)
- Escalation triage
- Blocker removal

### Legal Counsel (External)
**Owner:** [German law firm specializing in DSGVO/Transport]
**Focus:** Compliance validation, contract review
**Authority:** Veto on compliance matters
**Key deliverables:**
- AVV template (Art. 28 DSGVO)
- Pilot SOW review
- EU 561 compliance sign-off
- §14 UStG invoice validation

### Dev Lead
**Owner:** [Name or "OPEN"]
**Focus:** Technical delivery, architecture decisions
**Authority:** Technical stack choices, code standards
**Direct reports:** Backend, Frontend, Mobile, Architect
**Critical fixes owned:**
1. EU 561 compliance wiring (1 day)
2. POD cross-tenant leak (2 hours)
3. S3 presigned URLs (2 hours)
4. RouteCompletedEvent publishing (2 hours)

### Product Manager
**Owner:** [Name or "OPEN"]
**Focus:** Feature prioritization, customer feedback loop
**Authority:** Feature scoping, UAT acceptance
**Key deliverables:**
- Pilot feature freeze definition
- Customer onboarding playbook
- Feature flag management

### Business Analyst
**Owner:** [Name or "OPEN"]
**Focus:** German market requirements, competitive intelligence
**Authority:** Business logic validation
**Key deliverables:**
- Mittelstand workflow documentation
- KPI baseline measurement
- Pilot success metrics tracking

### QA Lead
**Owner:** [Name or "OPEN"]
**Focus:** E2E testing, compliance validation
**Authority:** Release go/no-go
**Must validate (from audit):
1. Cross-tenant isolation
2. EU 561 record creation
3. POD workflows
4. CSRF protection
5. Invoice field completeness

### Customer Success
**Owner:** [Name or "OPEN"]
**Focus:** Pilot onboarding, training, support
**Authority:** Support prioritization
**Key deliverables:**
- 90-second Excel onboarding
- Driver training materials
- Weekly pilot check-ins

## RACI Matrix — Critical Decisions

| Decision | Responsible | Accountable | Consulted | Informed |
|----------|------------|-------------|-----------|----------|
| **Deploy to production** | Dev Lead | Founder | QA, Legal | All |
| **Pilot contract terms** | Founder | Founder | Legal, Product | Dev Lead |
| **EU compliance features** | Dev Lead | Legal | Product, QA | Founder |
| **Customer data handling** | Dev Lead | Legal | Product | All |
| **Feature prioritization** | Product | Founder | Dev, Business | All |
| **Security incident response** | Dev Lead | Founder | Legal | All |
| **Pricing changes** | Founder | Founder | Product, Business | All |
| **Infrastructure spend >€1k** | Dev Lead | Founder | - | CoS |
| **New hire** | Hiring Manager | Founder | Team Lead | All |
| **Pilot go-live** | QA Lead | Founder | All | - |

## Sprint Cadence (2-week sprints)

### Daily (09:00 CET)
**15-min standup** (Chief of Staff leads)
- Blockers only
- No solutioning
- Escalations flagged

### Monday (Sprint Start)
**Sprint Planning** (2 hrs, Product leads)
- Review backlog
- Size stories
- Commit to sprint goals

### Wednesday
**Technical Sync** (1 hr, Dev Lead leads)
- Architecture decisions
- Tech debt review
- Security updates

### Friday
**Sprint Review** (1 hr, Product leads)
- Demo completed work
- Stakeholder feedback
- Metrics review

**Pilot Status** (30 min, Customer Success leads)
- Pilot health check
- Issue escalations
- Next week priorities

### Every 2nd Friday
**Retrospective** (1 hr, rotating facilitator)
- What worked
- What didn't
- Action items

## Communication Protocols

### Synchronous
- **Slack:** #dev, #pilot-[carrier], #incidents
- **Escalation:** WhatsApp to founder (blocking issues only)
- **Customer:** Dedicated Slack Connect per pilot

### Asynchronous
- **Status updates:** Written in Notion/Linear by EOD
- **Architecture decisions:** ADRs in `/docs/decisions/`
- **Legal sign-offs:** Email with explicit "Approved" or concerns

### Response SLAs
| Channel | Priority | Response Time |
|---------|----------|--------------|
| Incident (prod down) | P0 | 15 min |
| Customer escalation | P1 | 2 hrs |
| Legal/compliance query | P2 | 4 hrs |
| Feature request | P3 | 48 hrs |

## 90-Day Roadmap

### Weeks 1-2: BLOCKING FIXES
**Owner:** Dev Lead
**Deliverables:**
- [ ] EU 561 compliance wiring restored
- [ ] POD cross-tenant leak patched
- [ ] S3 presigned URLs implemented
- [ ] RouteCompletedEvent publishing fixed
- [ ] CSRF protection validated

### Weeks 3-4: Legal Foundation
**Owner:** Legal Counsel
**Deliverables:**
- [ ] UG GmbH incorporation complete
- [ ] AVV template finalized
- [ ] DSGVO audit passed
- [ ] §14 UStG invoice compliance verified
- [ ] Pilot contracts reviewed

### Weeks 5-6: First Pilot Onboarding
**Owner:** Customer Success
**Deliverables:**
- [ ] Pilot 1 data imported (Excel magic)
- [ ] Dispatcher training completed
- [ ] Driver app rollout (5-10 drivers)
- [ ] Day 1 monitoring active

### Weeks 7-8: Production Hardening
**Owner:** QA Lead
**Deliverables:**
- [ ] E2E test suite automated
- [ ] Load testing (100 concurrent drivers)
- [ ] Security pen test completed
- [ ] Monitoring/alerting configured

### Weeks 9-10: Pilots 2 & 3
**Owner:** Customer Success
**Deliverables:**
- [ ] Two additional carriers onboarded
- [ ] Feedback loops established
- [ ] KPI baselines measured
- [ ] Support playbook refined

### Weeks 11-12: Scale Prep
**Owner:** Dev Lead
**Deliverables:**
- [ ] Performance optimizations
- [ ] Multi-tenant isolation verified
- [ ] Backup/recovery tested
- [ ] GDPR export/deletion working

### Week 13: Pilot Review
**Owner:** Founder
**Deliverables:**
- [ ] KPI analysis (30% call reduction target)
- [ ] Customer testimonials
- [ ] Pricing validation
- [ ] Go/no-go for GA launch

## Escalation Matrix

### Level 1: Team Lead Resolution (< 1 day)
- Bug fixes
- Documentation updates
- Test failures
- Sprint scope adjustments

### Level 2: Chief of Staff (< 4 hours)
- Cross-team dependencies
- Resource conflicts
- Customer complaints
- Compliance questions

### Level 3: Founder Decision (< 2 hours)
- Contract changes
- Legal/regulatory issues
- Security breaches
- PR/reputation matters
- Spend > €1,000

### Emergency Protocol (< 15 min)
**Trigger:** Production down, data breach, legal action
1. Dev Lead assesses (5 min)
2. CoS notifies founder via WhatsApp
3. War room opened in Slack
4. Customer Success drafts comms
5. Legal consulted if needed

## Cross-Functional Workflows

### New Feature Flow
```
Product defines → Business validates market fit
        ↓
Legal reviews compliance → Dev estimates
        ↓
Product prioritizes → Dev implements
        ↓
QA validates → Legal final check
        ↓
Customer Success documents → Deploy
```

### Customer Issue Flow
```
Customer reports → Support triages
        ↓
If bug: → Dev Lead assigns
If feature: → Product evaluates
If legal: → Legal Counsel reviews
        ↓
Resolution → Customer Success communicates
```

### Compliance Change Flow
```
Legal identifies requirement
        ↓
Business Analyst assesses impact
        ↓
Dev Lead estimates effort
        ↓
Founder approves priority
        ↓
Dev implements → QA validates
        ↓
Legal signs off → Deploy
```

## Decision Framework

### Founder Approval Required
- Any legal commitment
- Pricing/packaging changes
- Hire/fire decisions
- Spend > €10,000
- Equity/fundraising
- Strategic partnerships

### Dev Lead Can Decide
- Technical architecture
- Tool selection < €1,000/mo
- Sprint priorities (within quarter goals)
- Bug fix priorities
- Technical debt tradeoffs

### Legal Review Required
- Any contract/agreement
- Data processing changes
- New third-party processors
- Compliance features
- Terms of service updates
- International expansion

### Business Analyst Validation
- German market conventions
- Carrier workflow changes
- Competitive positioning
- Pricing competitiveness
- Feature-market fit

## Team Rituals

### Monday Morning Sync
All hands (30 min):
- Founder: This week's priority
- CoS: Blocker review
- Customer Success: Pilot health
- Dev Lead: Release status

### Wednesday Legal Check
Legal + Dev + Product (30 min):
- Compliance updates
- Contract reviews
- Risk assessment

### Friday Founder Update
CoS → Founder (written):
- Sprint progress
- Customer sentiment
- Team health
- Financial metrics
- Next week focus

## Success Metrics (Team)

| Metric | Target | Owner |
|--------|--------|-------|
| Sprint velocity | 40+ points | Dev Lead |
| Customer tickets < 48h | 90% | Customer Success |
| Pilot NPS | > 7 | Product |
| Compliance findings | 0 critical | Legal |
| Test coverage | > 80% | QA Lead |
| Team retention | 100% | Founder |

## Onboarding New Team Members

### Day 1
- [ ] Accounts: Slack, GitHub, Email
- [ ] Read: This doc, FLOWS.md, audit findings
- [ ] Meet: Direct team

### Week 1
- [ ] Shadow: Customer call, standup, sprint planning
- [ ] Setup: Local dev environment
- [ ] Review: One PR/feature

### Week 2
- [ ] Own: One small ticket
- [ ] Present: At sprint review
- [ ] Document: One learning

## Tools & Systems

| Purpose | Tool | Owner |
|---------|------|-------|
| Code | GitHub | Dev Lead |
| Communication | Slack | CoS |
| Customer Support | Intercom/Zendesk | Customer Success |
| Project Management | Linear/Jira | Product |
| Documentation | Notion/Confluence | All |
| Monitoring | Sentry + Grafana | Dev Lead |
| Legal Docs | DocuSign | Legal |
| CI/CD | GitHub Actions | Dev Lead |

## Budget Authority

| Role | Monthly | Per Decision | Requires Approval |
|------|---------|--------------|-------------------|
| Founder | Unlimited | Unlimited | Board (if exists) |
| CoS | €10,000 | €2,000 | Founder |
| Dev Lead | €5,000 | €1,000 | CoS |
| Product | €2,000 | €500 | CoS |
| Others | €500 | €100 | Team Lead |

## Red Lines (Automatic Escalation)

These trigger immediate founder involvement:

1. **Any data breach** (even suspected)
2. **Legal notice/threat received**
3. **Production down > 1 hour**
4. **Customer threatening to leave pilot**
5. **Compliance violation discovered**
6. **Team member resignation**
7. **PR/media inquiry**
8. **Competitor legal action**

## Appendix: Key Contacts

| Role | Name | Email | Phone | Slack |
|------|------|-------|-------|-------|
| Founder | [Name] | [Email] | [WhatsApp] | @founder |
| Legal (external) | [Firm] | [Email] | [Phone] | - |
| DevOps on-call | [Rotation] | - | [PagerDuty] | #incidents |
| Customer Success | [Name] | [Email] | - | @cs-lead |

---

**This document defines how FleetCopilots operates through pilot launch. When in doubt, escalate fast and communicate clearly. Speed matters more than perfection in these 90 days.**

**Next Review:** Week 6 checkpoint (post-first-pilot)