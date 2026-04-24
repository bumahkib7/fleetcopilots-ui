// ============================================================================
// Stammdaten Navigation Tabs Component
// ============================================================================

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations, useLocale } from "next-intl";
import {
  DatabaseIcon,
  PersonIcon,
  LocationIcon,
  BuildingIcon,
  PeopleIcon,
  BoxIcon,
  VehicleTruckIcon,
} from "@/components/icons/fluent-color-icons";
import { cn } from "@/lib/utils";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export interface StammdatenTabsProps {
  className?: string;
}

const stammdatenModules = [
  {
    id: "overview",
    icon: DatabaseIcon,
    labelKey: "overview",
    href: "/dashboard/masterdata",
  },
  {
    id: "vehicles",
    icon: VehicleTruckIcon,
    labelKey: "vehicles",
    href: "/dashboard/masterdata/vehicles",
  },
  {
    id: "drivers",
    icon: PersonIcon,
    labelKey: "drivers",
    href: "/dashboard/masterdata/drivers",
  },
  {
    id: "locations",
    icon: LocationIcon,
    labelKey: "locations",
    href: "/dashboard/masterdata/locations",
  },
  {
    id: "companies",
    icon: BuildingIcon,
    labelKey: "companies",
    href: "/dashboard/masterdata/companies",
  },
  {
    id: "customers",
    icon: PeopleIcon,
    labelKey: "customers",
    href: "/dashboard/masterdata/customers",
  },
  {
    id: "carriers",
    icon: BoxIcon,
    labelKey: "carriers",
    href: "/dashboard/masterdata/carriers",
  },
] as const;

export function StammdatenTabs({ className }: StammdatenTabsProps) {
  const pathname = usePathname();
  const t = useTranslations("stammdaten");
  const locale = useLocale();

  // Determine active tab based on current pathname
  const getActiveTab = () => {
    const path = pathname.replace(`/${locale}`, "");

    // Exact match for overview
    if (path === "/dashboard/masterdata") {
      return "overview";
    }

    // Match sub-routes (e.g., /dashboard/masterdata/vehicles/123)
    for (const module of stammdatenModules) {
      if (path.startsWith(module.href)) {
        return module.id;
      }
    }

    return "overview";
  };

  const activeTab = getActiveTab();

  return (
    <div className={cn("border-b bg-background", className)}>
      <div className="overflow-x-auto">
        <Tabs value={activeTab} className="w-full">
          <TabsList variant="line" className="h-12 w-full justify-start rounded-none border-b-0 px-6">
            {stammdatenModules.map((module) => {
              const IconComponent = module.icon;
              const isActive = activeTab === module.id;

              return (
                <Link
                  key={module.id}
                  href={`/${locale}${module.href}`}
                  className="flex-shrink-0"
                >
                  <TabsTrigger
                    value={module.id}
                    className={cn(
                      "gap-2 px-4 py-2.5",
                      isActive && "text-foreground"
                    )}
                  >
                    <IconComponent width={16} height={16} />
                    <span className="whitespace-nowrap">
                      {t(`tabs.${module.labelKey}`)}
                    </span>
                  </TabsTrigger>
                </Link>
              );
            })}
          </TabsList>
        </Tabs>
      </div>
    </div>
  );
}
