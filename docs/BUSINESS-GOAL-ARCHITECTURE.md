# Business Goal-Driven Architecture

## Overview
FleetCopilots follows a business goal-driven architecture inspired by Soloplan CarLo. The application is organized around **business goals** rather than technical features.

## Current Structure (Implemented by Gemini)

### Hierarchy
```
Business Goal (10 total - shown in sidebar footer)
  ├─ Business Action (multiple per goal - shown in sidebar body)
  │   ├─ Child Action (optional - expandable sub-items)
  │   └─ Child Action
  └─ Business Action
```

### Sidebar Layout
```
┌──────────────────────────┐
│ FleetCopilots Logo       │ ← Header
├──────────────────────────┤
│                          │
│  DYNAMIC ACTIONS         │ ← Upper Part (changes based on selected goal)
│  (Business Actions)      │   Shows actions for selected business goal
│                          │   - Cockpit
│                          │   - Tours (expandable)
│                          │   - Transport Orders
│                          │   - etc.
│                          │
├──────────────────────────┤
│ Business Goals Grid      │ ← Lower Part (static - always visible)
│ [Icon] [Icon] [Icon]     │   10 business goals as icon buttons
│ [Icon] [Icon] [Icon]     │   Clicking changes upper actions
│ [Icon] [Icon] [Icon]     │
│ [Icon]                   │
├──────────────────────────┤
│ User Profile             │ ← Footer
└──────────────────────────┘
```

## 10 Business Goals

### 1. Transport Planning (`planning`)
**Icon:** Gauge
**Actions:**
- Cockpit (dispatcher real-time control center)
- Tours (with children: All Tours, Open Tours, Tour Status)
- Transport Orders (with children: All TOs, Grouped TOs)

### 2. Master Data (`masterdata`)
**Icon:** Database
**Actions:**
- Business Partners (with children: Customers, Carriers)
- Locations
- Equipment

### 3. Orders (`orders`)
**Icon:** FileText
**Actions:**
- Sales Orders
- Contracts

### 4. Fleet & Assets (`fleet`)
**Icon:** Truck
**Actions:**
- Vehicles
- Telematics

### 5. Execution (`execution`)
**Icon:** Navigation
**Actions:**
- Live Map
- Route Progress

### 6. Finance (`finance`)
**Icon:** CreditCard
**Actions:**
- Invoicing
- Payments

### 7. Maintenance (`compliance`)
**Icon:** Wrench
**Actions:**
- Work Orders
- Compliance

### 8. Statistics (`analytics`)
**Icon:** BarChart
**Actions:**
- Performance

### 9. Warehouse (`warehouse`)
**Icon:** Warehouse
**Actions:**
- Inventory

### 10. Administration (`admin`)
**Icon:** Settings
**Actions:**
- Users
- Organization

## File Structure

### Navigation Configuration
`/lib/navigation.ts` - Defines all business goals, actions, and children

```typescript
export interface BusinessGoal {
  id: string;
  title: string;
  translationKey: string;
  icon: LucideIcon;
  actions: BusinessAction[];
}

export interface BusinessAction {
  title: string;
  translationKey: string;
  href: string;
  icon: LucideIcon;
  children?: BusinessActionChild[];
}

export interface BusinessActionChild {
  title: string;
  translationKey: string;
  href: string;
}
```

### Sidebar Component
`/components/dashboard-sidebar.tsx` - Renders the split sidebar

**Key Features:**
- Tracks `selectedGoalId` state
- Upper section shows actions for selected goal
- Lower section shows all goals as icon grid
- Collapsible actions with chevron icons
- Active route highlighting

### Layout
`/app/[locale]/dashboard/layout.tsx` - Wraps all dashboard pages

## Key Principles

### 1. Business Goal First
Every feature must belong to a business goal. Don't build features in isolation.

### 2. Clear Hierarchy
Business Goal → Business Action → Child Action (optional)

### 3. One Page Per Action
Each business action should have its own dedicated page/module.

### 4. Dynamic Upper Sidebar
The upper sidebar changes based on which business goal is selected. This keeps the interface focused on the current business context.

### 5. Static Lower Sidebar
The business goal selector is always visible, allowing quick context switching.

## Example: Adding a New Feature

**WRONG Approach:**
"Let's add a route optimizer feature"

**RIGHT Approach:**
1. Which business goal does this serve? → **Transport Planning**
2. Is it a new action or child? → New action under Planning
3. Add to `navigationConfig` under `planning` goal
4. Create page at `/dashboard/planning/optimizer`
5. Add translations

## Comparison to Soloplan CarLo

### Similarities ✅
- Split sidebar (actions top, goals bottom)
- Business goal-driven organization
- Dynamic upper section based on selection
- Icon grid for business goals
- Hierarchical action structure

### Differences
- **CarLo:** Uses full-height drawer for left sidebar with tree navigation
- **FleetCopilots:** Uses fixed-width sidebar with cleaner modern UI
- **CarLo:** More business goals (15+)
- **FleetCopilots:** Focused 10 core goals for logistics TMS

## Current Status

✅ **Architecture implemented correctly**
✅ Sidebar split into upper (dynamic) and lower (static) sections
✅ Business goal selection changes actions
✅ 10 business goals defined
✅ Hierarchical action structure with children
✅ Modern shadcn/ui based design

## Next Steps (Refinements)

1. **Add more business actions** to each goal based on TMS requirements
2. **Create placeholder pages** for all actions (currently cockpit exists)
3. **Add translations** for all new action items
4. **Consider mobile layout** for business goal selector
5. **Add tooltips** to business goal icons (already implemented)
6. **Implement actual pages** for each business action

## Translation Structure

Each item needs translations in `/locales/en.json` and `/locales/de.json`:

```json
{
  "nav": {
    "goals": {
      "planning": "Transport Planning",
      "masterdata": "Master Data",
      ...
    },
    "actions": {
      "cockpit": "Cockpit",
      "tours": "Tours",
      "tours.all": "All Tours",
      ...
    }
  }
}
```

## Conclusion

The foundation is solid. Gemini correctly implemented the business goal-driven architecture. The structure matches Soloplan CarLo's philosophy while using modern React patterns. Now we need to:

1. Fill out the business actions for each goal
2. Create the actual pages for each action
3. Ensure translations are complete
4. Build out the features within each business action's page
