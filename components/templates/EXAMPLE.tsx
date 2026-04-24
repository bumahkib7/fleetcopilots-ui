// ============================================================================
// EXAMPLE - How to use Masterdata Templates
// ============================================================================
// This file shows example usage of all template components
// Copy and adapt these examples for your own pages
// ============================================================================

/* eslint-disable @typescript-eslint/no-unused-vars */

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ColumnDef } from "@tanstack/react-table";

// Import templates
import {
  MasterdataListTemplate,
  MasterdataDetailTemplate,
  MasterdataFormTemplate,
} from "@/components/templates";

// Import Fluent Color Icons
import {
  VehicleTruckIcon,
  EditIcon,
  DeleteIcon,
  CheckmarkCircleIcon,
} from "@/components/icons/fluent-color-icons";

// ============================================================================
// EXAMPLE 1: List Page
// ============================================================================

interface Vehicle {
  id: string;
  licensePlate: string;
  brand: string;
  status: "active" | "inactive";
}

function ExampleListPage() {
  const router = useRouter();

  // Mock data - replace with actual API call
  const data: Vehicle[] = [
    { id: "1", licensePlate: "B-FC 1234", brand: "Mercedes", status: "active" },
    { id: "2", licensePlate: "B-FC 5678", brand: "MAN", status: "active" },
  ];
  const isLoading = false;

  // Define table columns
  const columns: ColumnDef<Vehicle>[] = [
    {
      accessorKey: "licensePlate",
      header: "Kennzeichen",
    },
    {
      accessorKey: "brand",
      header: "Marke",
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <span className={row.original.status === "active" ? "text-green-600" : "text-gray-400"}>
          {row.original.status === "active" ? "Aktiv" : "Inaktiv"}
        </span>
      ),
    },
  ];

  return (
    <MasterdataListTemplate
      title="Vehicles"
      titleDE="Fahrzeuge"
      description="Manage your vehicle fleet"
      descriptionDE="Verwalten Sie Ihre Fahrzeugflotte"
      icon={VehicleTruckIcon}
      data={data}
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
          value: data.length,
          icon: VehicleTruckIcon,
        },
        {
          labelDE: "Aktiv",
          labelEN: "Active",
          value: data.filter((v) => v.status === "active").length,
          icon: CheckmarkCircleIcon,
        },
      ]}
    />
  );
}

// ============================================================================
// EXAMPLE 2: Detail Page with Sections
// ============================================================================

function ExampleDetailPage() {
  const router = useRouter();

  // Mock data - replace with actual API call
  const vehicle = {
    id: "1",
    licensePlate: "B-FC 1234",
    brand: "Mercedes",
    model: "Actros",
    year: 2022,
    status: "active",
    vin: "WDB9634171L123456",
    capacity: 24000,
  };
  const isLoading = false;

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
          value: vehicle.licensePlate,
        },
        {
          labelDE: "Marke",
          labelEN: "Brand",
          value: vehicle.brand,
        },
        {
          labelDE: "Modell",
          labelEN: "Model",
          value: vehicle.model,
        },
        {
          labelDE: "Baujahr",
          labelEN: "Year",
          value: vehicle.year,
        },
        {
          labelDE: "FIN",
          labelEN: "VIN",
          value: vehicle.vin,
          fullWidth: true,
        },
      ],
    },
    {
      titleDE: "Technische Daten",
      titleEN: "Technical Data",
      fields: [
        {
          labelDE: "Nutzlast (kg)",
          labelEN: "Capacity (kg)",
          value: vehicle.capacity,
        },
      ],
    },
  ];

  return (
    <MasterdataDetailTemplate
      title="Vehicle Details"
      titleDE="Fahrzeugdetails"
      subtitle={vehicle.licensePlate}
      subtitleDE={vehicle.licensePlate}
      icon={VehicleTruckIcon}
      status={{
        labelDE: vehicle.status === "active" ? "Aktiv" : "Inaktiv",
        labelEN: vehicle.status === "active" ? "Active" : "Inactive",
        variant: vehicle.status === "active" ? "default" : "secondary",
      }}
      onEdit={() => router.push(`/vehicles/${vehicle.id}/edit`)}
      onDelete={() => console.log("Delete vehicle")}
      additionalActions={[
        {
          labelDE: "Wartung planen",
          labelEN: "Schedule Maintenance",
          onClick: () => console.log("Schedule maintenance"),
        },
      ]}
      sections={sections}
      isLoading={isLoading}
    />
  );
}

// ============================================================================
// EXAMPLE 3: Detail Page with Tabs
// ============================================================================

function ExampleDetailPageWithTabs() {
  const router = useRouter();
  const vehicle = { id: "1", licensePlate: "B-FC 1234", status: "active" };

  const tabs = [
    {
      id: "overview",
      labelDE: "Übersicht",
      labelEN: "Overview",
      content: <div>Overview content goes here</div>,
    },
    {
      id: "history",
      labelDE: "Verlauf",
      labelEN: "History",
      content: <div>History content goes here</div>,
    },
    {
      id: "maintenance",
      labelDE: "Wartung",
      labelEN: "Maintenance",
      content: <div>Maintenance content goes here</div>,
    },
  ];

  return (
    <MasterdataDetailTemplate
      title="Vehicle Details"
      titleDE="Fahrzeugdetails"
      icon={VehicleTruckIcon}
      tabs={tabs}
    />
  );
}

// ============================================================================
// EXAMPLE 4: Form Page (Create/Edit)
// ============================================================================

function ExampleFormPage() {
  const router = useRouter();
  const [values, setValues] = useState<Record<string, unknown>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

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
            { value: "scania", labelDE: "Scania", labelEN: "Scania" },
          ],
        },
        {
          id: "model",
          labelDE: "Modell",
          labelEN: "Model",
          type: "text" as const,
          required: true,
        },
        {
          id: "year",
          labelDE: "Baujahr",
          labelEN: "Year",
          type: "number" as const,
          required: true,
        },
        {
          id: "vin",
          labelDE: "Fahrzeug-Identifizierungsnummer (FIN)",
          labelEN: "Vehicle Identification Number (VIN)",
          type: "text" as const,
          placeholderDE: "17-stellige FIN",
          placeholderEN: "17-character VIN",
          fullWidth: true,
        },
        {
          id: "notes",
          labelDE: "Notizen",
          labelEN: "Notes",
          type: "textarea" as const,
          placeholderDE: "Optionale Anmerkungen...",
          placeholderEN: "Optional notes...",
          fullWidth: true,
        },
        {
          id: "isActive",
          labelDE: "Aktiv",
          labelEN: "Active",
          type: "checkbox" as const,
          descriptionDE: "Fahrzeug ist aktiv und einsatzbereit",
          descriptionEN: "Vehicle is active and ready for use",
        },
      ],
    },
    {
      titleDE: "Technische Daten",
      titleEN: "Technical Data",
      fields: [
        {
          id: "capacity",
          labelDE: "Nutzlast (kg)",
          labelEN: "Capacity (kg)",
          type: "number" as const,
        },
        {
          id: "fuelType",
          labelDE: "Kraftstoffart",
          labelEN: "Fuel Type",
          type: "select" as const,
          options: [
            { value: "diesel", labelDE: "Diesel", labelEN: "Diesel" },
            { value: "electric", labelDE: "Elektrisch", labelEN: "Electric" },
            { value: "hybrid", labelDE: "Hybrid", labelEN: "Hybrid" },
          ],
        },
      ],
    },
  ];

  const handleChange = (field: string, value: unknown) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    // Clear error when field is changed
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleSubmit = async () => {
    // Validate
    const newErrors: Record<string, string> = {};
    if (!values.licensePlate) {
      newErrors.licensePlate = "Kennzeichen ist erforderlich";
    }
    if (!values.brand) {
      newErrors.brand = "Marke ist erforderlich";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Submit (replace with actual API call)
    console.log("Submitting:", values);
    router.push("/vehicles");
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
          {
            de: "Die FIN muss 17 Zeichen lang sein",
            en: "The VIN must be 17 characters long",
          },
        ],
      }}
    />
  );
}

export {
  ExampleListPage,
  ExampleDetailPage,
  ExampleDetailPageWithTabs,
  ExampleFormPage,
};
