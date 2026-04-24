import * as React from "react";
import {
  PlanningIcon,
  MasterDataIcon,
  OrdersIcon,
  FleetIcon,
  ExecutionIcon,
  FinanceIcon,
  MaintenanceIcon,
  AnalyticsIcon,
  WarehouseIcon,
  AdminIcon,
} from "@/components/icons/colored-business-icons";
import {
  CalendarIcon,
  ClipboardIcon,
  DocumentIcon,
  PinIcon,
  SettingsIcon,
  PeopleTeamIcon,
  ShieldIcon,
  PersonIcon,
  BuildingIcon,
  DatabaseIcon,
  KeyIcon,
  LockClosedIcon,
  CheckmarkCircleIcon,
  VehicleTruckIcon,
  LocationIcon,
  OrganizationIcon,
  PeopleIcon,
  BoxIcon,
} from "@/components/icons/fluent-color-icons";
import { TagFilled, CalendarClockFilled, MoneyFilled } from "@fluentui/react-icons";

export interface BusinessActionChild {
  title: string;
  translationKey: string;
  href: string;
}

export interface BusinessAction {
  title: string;
  translationKey: string;
  href: string;
  icon: React.ComponentType<{ className?: string; width?: number; height?: number }>;
  children?: BusinessActionChild[];
}

export interface BusinessGoal {
  id: string;
  title: string;
  translationKey: string;
  icon: React.ComponentType<{ className?: string }>;
  actions: BusinessAction[];
}

export const businessGoals: BusinessGoal[] = [
  {
    id: "planning",
    title: "Transport Planning",
    translationKey: "nav.goals.planning",
    icon: PlanningIcon,
    actions: [
      {
        title: "Cockpit",
        translationKey: "nav.actions.cockpit",
        href: "/dashboard/planning/cockpit",
        icon: ClipboardIcon,
      },
      {
        title: "Tours",
        translationKey: "nav.actions.tours._self",
        href: "/dashboard/planning/tours",
        icon: VehicleTruckIcon,
        children: [
          { title: "All Tours", translationKey: "nav.actions.tours.all", href: "/dashboard/planning/tours" },
          { title: "Open Tours", translationKey: "nav.actions.tours.open", href: "/dashboard/planning/tours/open" },
          { title: "Tour Status", translationKey: "nav.actions.tours.status", href: "/dashboard/planning/tours/status" },
        ],
      },
    ],
  },
  {
    id: "masterdata",
    title: "Master Data",
    translationKey: "nav.goals.masterdata",
    icon: MasterDataIcon,
    actions: [
      {
        title: "Business Partners",
        translationKey: "nav.actions.partners._self",
        href: "/dashboard/masterdata/customers",
        icon: PeopleTeamIcon,
        children: [
          { title: "Customers", translationKey: "nav.actions.partners.customers", href: "/dashboard/masterdata/customers" },
          { title: "Carriers", translationKey: "nav.actions.partners.carriers", href: "/dashboard/masterdata/carriers" },
        ],
      },
      {
        title: "Vehicles",
        translationKey: "nav.actions.vehicles",
        href: "/dashboard/masterdata/vehicles",
        icon: VehicleTruckIcon,
      },
      {
        title: "Drivers",
        translationKey: "nav.actions.drivers",
        href: "/dashboard/masterdata/drivers",
        icon: PersonIcon,
      },
      {
        title: "Locations",
        translationKey: "nav.actions.locations",
        href: "/dashboard/masterdata/locations",
        icon: LocationIcon,
      },
      {
        title: "Equipment",
        translationKey: "nav.actions.equipment._self",
        href: "/dashboard/masterdata/trailers",
        icon: VehicleTruckIcon,
        children: [
          { title: "Trailers", translationKey: "nav.actions.equipment.trailers", href: "/dashboard/masterdata/trailers" },
          { title: "Maintenance", translationKey: "nav.actions.equipment.maintenance", href: "/dashboard/masterdata/equipment-maintenance" },
        ],
      },
      {
        title: "Rate Cards",
        translationKey: "nav.actions.rateCards",
        href: "/dashboard/masterdata/rate-cards",
        icon: MoneyFilled,
      },
      {
        title: "Operating Hours",
        translationKey: "nav.actions.operatingHours",
        href: "/dashboard/masterdata/operating-hours",
        icon: CalendarClockFilled,
      },
      {
        title: "Product Catalog",
        translationKey: "nav.actions.productCatalog",
        href: "/dashboard/masterdata/product-catalog",
        icon: TagFilled,
      },
    ],
  },
  {
    id: "orders",
    title: "Orders",
    translationKey: "nav.goals.orders",
    icon: OrdersIcon,
    actions: [
      {
        title: "Sales Orders",
        translationKey: "nav.actions.salesOrders",
        href: "/dashboard/orders",
        icon: DocumentIcon,
      },
      {
        title: "Contracts",
        translationKey: "nav.actions.contracts",
        href: "/dashboard/orders/contracts",
        icon: ShieldIcon,
      },
    ],
  },
  {
    id: "fleet",
    title: "Fleet & Assets",
    translationKey: "nav.goals.fleet",
    icon: FleetIcon,
    actions: [
      {
        title: "Status Overview",
        translationKey: "nav.actions.vehicles",
        href: "/dashboard/fleet",
        icon: VehicleTruckIcon,
      },
      {
        title: "Telematics",
        translationKey: "nav.actions.telematics",
        href: "/dashboard/fleet/telematics",
        icon: PinIcon,
      },
    ],
  },
  {
    id: "execution",
    title: "Execution",
    translationKey: "nav.goals.execution",
    icon: ExecutionIcon,
    actions: [
      {
        title: "Live Map",
        translationKey: "nav.actions.liveMap",
        href: "/execution/tracking",
        icon: LocationIcon,
      },
      {
        title: "Route Progress",
        translationKey: "nav.actions.progress",
        href: "/execution/routes",
        icon: ClipboardIcon,
      },
      {
        title: "POD",
        translationKey: "nav.actions.pod",
        href: "/execution/pod",
        icon: CheckmarkCircleIcon,
      },
    ],
  },
  {
    id: "finance",
    title: "Finance",
    translationKey: "nav.goals.finance",
    icon: FinanceIcon,
    actions: [
      {
        title: "Invoicing",
        translationKey: "nav.actions.invoicing",
        href: "/dashboard/finance/invoices",
        icon: DocumentIcon,
      },
      {
        title: "Payments",
        translationKey: "nav.actions.payments",
        href: "/dashboard/finance/payments",
        icon: KeyIcon,
      },
    ],
  },
  {
    id: "compliance",
    title: "Maintenance",
    translationKey: "nav.goals.compliance",
    icon: MaintenanceIcon,
    actions: [
      {
        title: "Work Orders",
        translationKey: "nav.actions.workOrders",
        href: "/dashboard/compliance/work-orders",
        icon: SettingsIcon,
      },
      {
        title: "Compliance",
        translationKey: "nav.actions.compliance",
        href: "/dashboard/compliance",
        icon: ShieldIcon,
      },
    ],
  },
  {
    id: "analytics",
    title: "Statistics",
    translationKey: "nav.goals.analytics",
    icon: AnalyticsIcon,
    actions: [
      {
        title: "Performance",
        translationKey: "nav.actions.performance",
        href: "/dashboard/statistics/performance",
        icon: CalendarIcon,
      },
    ],
  },
  {
    id: "warehouse",
    title: "Warehouse",
    translationKey: "nav.goals.warehouse",
    icon: WarehouseIcon,
    actions: [
      {
        title: "Inventory",
        translationKey: "nav.actions.inventory",
        href: "/dashboard/warehouse/inventory",
        icon: BoxIcon,
      },
    ],
  },
  {
    id: "admin",
    title: "Administration",
    translationKey: "nav.goals.admin",
    icon: AdminIcon,
    actions: [
      {
        title: "Users",
        translationKey: "nav.actions.users",
        href: "/dashboard/admin/users",
        icon: PeopleIcon,
      },
      {
        title: "Roles",
        translationKey: "nav.actions.roles",
        href: "/dashboard/admin/roles",
        icon: KeyIcon,
      },
      {
        title: "Settings",
        translationKey: "nav.actions.settings",
        href: "/dashboard/admin/settings",
        icon: SettingsIcon,
      },
    ],
  },
];
