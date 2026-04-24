# Masterdata Templates - Vercel-Style Clean UI

Reusable component templates for masterdata pages following Vercel's clean, minimal design aesthetic.

## Design Principles

- **Clean white backgrounds** with subtle borders
- **Generous whitespace** and padding
- **Smooth transitions** and hover states
- **Consistent spacing** using Tailwind utilities
- **Professional typography** - `font-semibold` for headings, `text-sm` for body
- **Subtle shadows** - `shadow-sm` for cards
- **Rounded corners** - `rounded-lg` for cards, `rounded-md` for buttons
- **Fluent Color Icons only** - No Lucide icons except internal UI elements

## Available Templates

### 1. MasterdataListTemplate

For list/index pages with DataTable, search, and optional stats.

**Features:**
- Header with icon and title
- Optional stats cards
- Search functionality
- DataTable with pagination
- Create new button

**Usage:**

```tsx
import { MasterdataListTemplate } from "@/components/templates";
import { VehicleTruckIcon, BoxIcon } from "@/components/icons/fluent-color-icons";
import { ColumnDef } from "@tanstack/react-table";

const columns: ColumnDef<Vehicle>[] = [
  {
    accessorKey: "licensePlate",
    header: "Kennzeichen",
  },
  // ... more columns
];

export default function VehiclesPage() {
  const { data, isLoading } = useVehicles();
  const router = useRouter();

  return (
    <MasterdataListTemplate
      title="Vehicles"
      titleDE="Fahrzeuge"
      description="Manage your vehicle fleet"
      descriptionDE="Verwalten Sie Ihre Fahrzeugflotte"
      icon={VehicleTruckIcon}
      data={data?.data || []}
      isLoading={isLoading}
      columns={columns}
      searchKey="licensePlate"
      searchPlaceholderDE="Kennzeichen suchen..."
      searchPlaceholderEN="Search license plate..."
      onCreateNew={() => router.push("/vehicles/new")}
      onRowClick={(vehicle) => router.push(`/vehicles/${vehicle.id}`)}
      createButtonTextDE="Neues Fahrzeug"
      createButtonTextEN="New Vehicle"
      stats={[
        {
          labelDE: "Gesamt Fahrzeuge",
          labelEN: "Total Vehicles",
          value: data?.total || 0,
          icon: VehicleTruckIcon,
        },
        {
          labelDE: "Aktiv",
          labelEN: "Active",
          value: data?.active || 0,
          icon: BoxIcon,
        },
      ]}
    />
  );
}
```

---

### 2. MasterdataDetailTemplate

For detail/view pages with tabs and action buttons.

**Features:**
- Header with back button, icon, title, and status badge
- Action buttons (Edit, Delete, More)
- Tab navigation or section-based layout
- Info cards with field grids

**Usage (with Sections):**

```tsx
import { MasterdataDetailTemplate } from "@/components/templates";
import { VehicleTruckIcon } from "@/components/icons/fluent-color-icons";

export default function VehicleDetailPage({ params }: { params: { id: string } }) {
  const { data, isLoading } = useVehicle(params.id);
  const router = useRouter();

  const sections = [
    {
      titleDE: "Grunddaten",
      titleEN: "Basic Information",
      descriptionDE: "Fahrzeug Grundinformationen",
      descriptionEN: "Vehicle basic information",
      fields: [
        {
          labelDE: "Kennzeichen",
          labelEN: "License Plate",
          value: data?.licensePlate || "-",
        },
        {
          labelDE: "Marke",
          labelEN: "Brand",
          value: data?.brand || "-",
        },
        // ... more fields
      ],
    },
    // ... more sections
  ];

  return (
    <MasterdataDetailTemplate
      title="Vehicle Details"
      titleDE="Fahrzeugdetails"
      subtitle={data?.licensePlate}
      subtitleDE={data?.licensePlate}
      icon={VehicleTruckIcon}
      status={{
        labelDE: data?.status === "active" ? "Aktiv" : "Inaktiv",
        labelEN: data?.status === "active" ? "Active" : "Inactive",
        variant: data?.status === "active" ? "default" : "secondary",
      }}
      onEdit={() => router.push(`/vehicles/${params.id}/edit`)}
      onDelete={() => handleDelete(params.id)}
      sections={sections}
      isLoading={isLoading}
    />
  );
}
```

**Usage (with Tabs):**

```tsx
const tabs = [
  {
    id: "overview",
    labelDE: "Übersicht",
    labelEN: "Overview",
    content: <OverviewTab vehicle={data} />,
  },
  {
    id: "history",
    labelDE: "Verlauf",
    labelEN: "History",
    content: <HistoryTab vehicleId={params.id} />,
  },
];

return (
  <MasterdataDetailTemplate
    // ... other props
    tabs={tabs}
  />
);
```

---

### 3. MasterdataFormTemplate

For create/edit form pages with validation.

**Features:**
- Header with back button and icon
- Optional info card
- Section-based form layout
- Field validation
- Action buttons (Save, Cancel)

**Usage:**

```tsx
import { MasterdataFormTemplate } from "@/components/templates";
import { VehicleTruckIcon } from "@/components/icons/fluent-color-icons";
import { useState } from "react";

export default function VehicleFormPage() {
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});
  const router = useRouter();
  const createVehicle = useCreateVehicle();

  const sections = [
    {
      titleDE: "Grunddaten",
      titleEN: "Basic Information",
      descriptionDE: "Basisinformationen zum Fahrzeug",
      descriptionEN: "Basic vehicle information",
      fields: [
        {
          id: "licensePlate",
          labelDE: "Kennzeichen",
          labelEN: "License Plate",
          type: "text" as const,
          placeholderDE: "z.B. B-FC 1234",
          placeholderEN: "e.g. B-FC 1234",
          required: true,
        },
        {
          id: "brand",
          labelDE: "Marke",
          labelEN: "Brand",
          type: "select" as const,
          required: true,
          options: [
            { value: "mercedes", labelDE: "Mercedes", labelEN: "Mercedes" },
            { value: "man", labelDE: "MAN", labelEN: "MAN" },
          ],
        },
        {
          id: "description",
          labelDE: "Beschreibung",
          labelEN: "Description",
          type: "textarea" as const,
          placeholderDE: "Optionale Beschreibung...",
          placeholderEN: "Optional description...",
          fullWidth: true,
        },
      ],
    },
  ];

  const handleChange = (field: string, value: unknown) => {
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    try {
      await createVehicle.mutateAsync(values);
      router.push("/vehicles");
    } catch (error) {
      // Handle errors
    }
  };

  return (
    <MasterdataFormTemplate
      title="Create Vehicle"
      titleDE="Fahrzeug erstellen"
      description="Add a new vehicle to your fleet"
      descriptionDE="Fügen Sie ein neues Fahrzeug zu Ihrer Flotte hinzu"
      mode="create"
      icon={VehicleTruckIcon}
      sections={sections}
      values={values}
      onChange={handleChange}
      errors={errors}
      onSubmit={handleSubmit}
      onCancel={() => router.back()}
      isSubmitting={createVehicle.isPending}
      infoCard={{
        titleDE: "Hinweis",
        titleEN: "Notice",
        descriptionDE: "Bitte füllen Sie alle Pflichtfelder aus.",
        descriptionEN: "Please fill in all required fields.",
        points: [
          {
            de: "Kennzeichen muss eindeutig sein",
            en: "License plate must be unique",
          },
          {
            de: "Alle Pflichtfelder sind mit * markiert",
            en: "All required fields are marked with *",
          },
        ],
      }}
    />
  );
}
```

---

### 4. Skeleton Components

Loading states matching each template.

**Available Skeletons:**

```tsx
import {
  MasterdataListPageSkeleton,
  MasterdataDetailPageSkeleton,
  MasterdataFormPageSkeleton,
  MasterdataTableSkeleton,
  MasterdataCardGridSkeleton,
  MasterdataStatsCardSkeleton,
} from "@/components/templates";

// Full page skeletons
<MasterdataListPageSkeleton />
<MasterdataDetailPageSkeleton />
<MasterdataFormPageSkeleton />

// Standalone component skeletons
<MasterdataTableSkeleton rows={10} />
<MasterdataCardGridSkeleton cards={6} />
<MasterdataStatsCardSkeleton />
```

---

## Field Types (Form Template)

### Text Input
```tsx
{
  id: "name",
  labelDE: "Name",
  labelEN: "Name",
  type: "text",
  placeholderDE: "Name eingeben...",
  placeholderEN: "Enter name...",
  required: true,
}
```

### Email Input
```tsx
{
  id: "email",
  labelDE: "E-Mail",
  labelEN: "Email",
  type: "email",
  required: true,
}
```

### Number Input
```tsx
{
  id: "capacity",
  labelDE: "Kapazität (kg)",
  labelEN: "Capacity (kg)",
  type: "number",
}
```

### Textarea
```tsx
{
  id: "notes",
  labelDE: "Notizen",
  labelEN: "Notes",
  type: "textarea",
  fullWidth: true,
}
```

### Select Dropdown
```tsx
{
  id: "status",
  labelDE: "Status",
  labelEN: "Status",
  type: "select",
  options: [
    { value: "active", labelDE: "Aktiv", labelEN: "Active" },
    { value: "inactive", labelDE: "Inaktiv", labelEN: "Inactive" },
  ],
}
```

### Checkbox
```tsx
{
  id: "isActive",
  labelDE: "Aktiv",
  labelEN: "Active",
  type: "checkbox",
  descriptionDE: "Fahrzeug ist aktiv",
  descriptionEN: "Vehicle is active",
}
```

### Custom Component
```tsx
{
  id: "custom",
  labelDE: "Benutzerdefiniert",
  labelEN: "Custom",
  type: "custom",
  customComponent: <YourCustomComponent />,
}
```

---

## Fluent Color Icons

Use ONLY Fluent Color Icons from `@/components/icons/fluent-color-icons`:

```tsx
import {
  VehicleTruckIcon,
  VehicleCarIcon,
  PeopleIcon,
  BuildingIcon,
  LocationIcon,
  BoxIcon,
  CalendarIcon,
  DatabaseIcon,
  // ... and more
} from "@/components/icons/fluent-color-icons";
```

**Do NOT use Lucide icons** for page headers or main UI elements. Lucide is only for internal button icons.

---

## Styling Guidelines

### Colors
- Background: `bg-card` (white in light mode)
- Borders: `border` (subtle gray)
- Text: `text-foreground` for primary, `text-muted-foreground` for secondary
- Accent: Use status badges for color

### Spacing
- Page padding: `p-4 md:p-8`
- Card padding: `p-6`
- Gap between elements: `gap-4` or `gap-6`

### Shadows
- Cards: `shadow-sm`
- Hover: `hover:shadow-md transition-shadow`

### Borders
- Cards: `rounded-lg` or `rounded-xl`
- Buttons: `rounded-lg`
- Inputs: `rounded-md`

---

## Localization

All templates support dual-language (DE/EN) out of the box:

```tsx
{
  titleDE: "Fahrzeuge",
  title: "Vehicles",
  descriptionDE: "Verwalten Sie Ihre Fahrzeugflotte",
  description: "Manage your vehicle fleet",
}
```

Currently hardcoded to `locale = "de"`. Will integrate with `LocalizationContext` when available.

---

## Best Practices

1. **Always provide both DE and EN text** for all user-facing strings
2. **Use Fluent Color Icons** for all page headers and major UI elements
3. **Keep cards clean** with generous padding and subtle shadows
4. **Provide loading states** using the skeleton components
5. **Use consistent spacing** across all pages
6. **Handle empty states** with clear messaging
7. **Validate forms** and show clear error messages
8. **Use type-safe** column definitions and form fields

---

## Migration Guide

### From existing pages to templates:

**Before:**
```tsx
<div className="p-8">
  <h1>Vehicles</h1>
  <DataTable columns={columns} data={data} />
</div>
```

**After:**
```tsx
<MasterdataListTemplate
  title="Vehicles"
  titleDE="Fahrzeuge"
  icon={VehicleTruckIcon}
  columns={columns}
  data={data}
  // ... other props
/>
```

Benefits:
- Consistent design across all pages
- Built-in search, pagination, loading states
- Automatic localization support
- Clean Vercel-style aesthetic
- Type-safe props

---

## Components Directory

```
components/templates/
├── MasterdataListTemplate.tsx     # List pages with DataTable
├── MasterdataDetailTemplate.tsx   # Detail/view pages with tabs
├── MasterdataFormTemplate.tsx     # Create/edit form pages
├── MasterdataSkeletons.tsx        # Loading skeletons
├── index.ts                       # Exports
└── README.md                      # This file
```
