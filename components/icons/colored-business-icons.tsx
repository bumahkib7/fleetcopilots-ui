// Microsoft Fluent Color SVG icons for business goals
// Downloaded from https://allsvgicons.com/pack/fluent-color/
// These are multi-colored gradient SVG icons from Microsoft's Fluent Design System

import Image from "next/image";

// Icon wrapper component
interface IconProps {
  className?: string;
}

export const PlanningIcon = ({ className }: IconProps) => (
  <Image
    src="/assets/icons/fluent-color/lightbulb-filament-20.svg"
    alt="Planning"
    width={20}
    height={20}
    className={className}
  />
);

export const MasterDataIcon = ({ className }: IconProps) => (
  <Image
    src="/assets/icons/fluent-color/database-20.svg"
    alt="Master Data"
    width={20}
    height={20}
    className={className}
  />
);

export const OrdersIcon = ({ className }: IconProps) => (
  <Image
    src="/assets/icons/fluent-color/document-20.svg"
    alt="Orders"
    width={20}
    height={20}
    className={className}
  />
);

export const FleetIcon = ({ className }: IconProps) => (
  <Image
    src="/assets/icons/fluent-color/briefcase-20.svg"
    alt="Fleet"
    width={20}
    height={20}
    className={className}
  />
);

export const ExecutionIcon = ({ className }: IconProps) => (
  <Image
    src="/assets/icons/fluent-color/shield-checkmark-20.svg"
    alt="Execution"
    width={20}
    height={20}
    className={className}
  />
);

export const FinanceIcon = ({ className }: IconProps) => (
  <Image
    src="/assets/icons/fluent-color/coin-multiple-20.svg"
    alt="Finance"
    width={20}
    height={20}
    className={className}
  />
);

export const MaintenanceIcon = ({ className }: IconProps) => (
  <Image
    src="/assets/icons/fluent-color/wrench-24.svg"
    alt="Maintenance"
    width={24}
    height={24}
    className={className}
  />
);

export const AnalyticsIcon = ({ className }: IconProps) => (
  <Image
    src="/assets/icons/fluent-color/data-trending-20.svg"
    alt="Analytics"
    width={20}
    height={20}
    className={className}
  />
);

export const WarehouseIcon = ({ className }: IconProps) => (
  <Image
    src="/assets/icons/fluent-color/building-20.svg"
    alt="Warehouse"
    width={20}
    height={20}
    className={className}
  />
);

export const AdminIcon = ({ className }: IconProps) => (
  <Image
    src="/assets/icons/fluent-color/settings-20.svg"
    alt="Admin"
    width={20}
    height={20}
    className={className}
  />
);
