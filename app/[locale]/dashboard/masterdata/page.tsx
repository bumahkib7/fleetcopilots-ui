// ============================================================================
// Stammdaten Overview Dashboard
// ============================================================================

"use client";

import { useTranslations } from "next-intl";
import Link from "next/link";
import { useLocale } from "next-intl";
import { ArrowUpRight, TrendingUp } from "lucide-react";
import {
  PersonIcon,
  LocationIcon,
  BuildingIcon,
  PeopleIcon,
  BoxIcon,
  VehicleTruckIcon,
} from "@/components/icons/fluent-color-icons";
import { Truck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ElementType;
  href: string;
  trend?: {
    value: string;
    positive?: boolean;
  };
}

function StatsCard({ title, value, subtitle, icon: Icon, href, trend }: StatsCardProps) {
  const locale = useLocale();

  return (
    <Link href={`/${locale}${href}`}>
      <Card className="transition-all hover:border-primary/50 hover:shadow-md">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10">
            <Icon width={24} height={24} />
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-end justify-between">
            <div>
              <div className="text-2xl font-bold">{value}</div>
              {subtitle && (
                <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
              )}
            </div>
            {trend && (
              <div
                className={cn(
                  "flex items-center gap-1 text-xs font-medium",
                  trend.positive ? "text-green-600" : "text-muted-foreground"
                )}
              >
                {trend.positive && <TrendingUp className="h-3 w-3" />}
                {trend.value}
              </div>
            )}
          </div>
          <div className="mt-3 flex items-center text-xs text-primary">
            Details anzeigen
            <ArrowUpRight className="ml-1 h-3 w-3" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

interface RecentActivity {
  id: string;
  type: "created" | "updated" | "deleted";
  module: string;
  description: string;
  timestamp: Date;
}

export default function StammdatenOverviewPage() {
  const t = useTranslations("stammdaten.overview");

  // Mock data - replace with actual API calls
  const stats = [
    {
      title: t("stats.vehicles.title"),
      value: 124,
      subtitle: t("stats.vehicles.subtitle"),
      icon: VehicleTruckIcon,
      href: "/dashboard/masterdata/vehicles",
      trend: { value: "+8 diese Woche", positive: true },
    },
    {
      title: t("stats.trailers.title"),
      value: 76,
      subtitle: t("stats.trailers.subtitle"),
      icon: Truck,
      href: "/dashboard/masterdata/trailers",
      trend: { value: "+5 diese Woche", positive: true },
    },
    {
      title: t("stats.drivers.title"),
      value: 89,
      subtitle: t("stats.drivers.subtitle"),
      icon: PersonIcon,
      href: "/dashboard/masterdata/drivers",
      trend: { value: "+3 diese Woche", positive: true },
    },
    {
      title: t("stats.locations.title"),
      value: 34,
      subtitle: t("stats.locations.subtitle"),
      icon: LocationIcon,
      href: "/dashboard/masterdata/locations",
    },
    {
      title: t("stats.companies.title"),
      value: 12,
      subtitle: t("stats.companies.subtitle"),
      icon: BuildingIcon,
      href: "/dashboard/masterdata/companies",
    },
    {
      title: t("stats.customers.title"),
      value: 456,
      subtitle: t("stats.customers.subtitle"),
      icon: PeopleIcon,
      href: "/dashboard/masterdata/customers",
      trend: { value: "+24 diese Woche", positive: true },
    },
    {
      title: t("stats.carriers.title"),
      value: 18,
      subtitle: t("stats.carriers.subtitle"),
      icon: BoxIcon,
      href: "/dashboard/masterdata/carriers",
    },
  ];

  // Mock recent activity
  const recentActivities: RecentActivity[] = [
    {
      id: "1",
      type: "created",
      module: "Fahrzeuge",
      description: "MAN TGX 18.500 (KN-FC-1234) hinzugefügt",
      timestamp: new Date(Date.now() - 1000 * 60 * 15),
    },
    {
      id: "2",
      type: "updated",
      module: "Fahrer",
      description: "Max Mustermann - Führerschein aktualisiert",
      timestamp: new Date(Date.now() - 1000 * 60 * 45),
    },
    {
      id: "3",
      type: "created",
      module: "Standorte",
      description: "Neues Depot Berlin-Spandau",
      timestamp: new Date(Date.now() - 1000 * 60 * 120),
    },
    {
      id: "4",
      type: "updated",
      module: "Kunden",
      description: "ABC Logistik GmbH - Kontakt aktualisiert",
      timestamp: new Date(Date.now() - 1000 * 60 * 180),
    },
    {
      id: "5",
      type: "created",
      module: "Spediteure",
      description: "Express Trans AG hinzugefügt",
      timestamp: new Date(Date.now() - 1000 * 60 * 240),
    },
  ];

  const getActivityIcon = (type: RecentActivity["type"]) => {
    switch (type) {
      case "created":
        return "text-green-600";
      case "updated":
        return "text-blue-600";
      case "deleted":
        return "text-red-600";
    }
  };

  const getActivityLabel = (type: RecentActivity["type"]) => {
    switch (type) {
      case "created":
        return "Erstellt";
      case "updated":
        return "Aktualisiert";
      case "deleted":
        return "Gelöscht";
    }
  };

  const formatTimestamp = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 60) {
      return `vor ${diffMins} Min.`;
    } else if (diffHours < 24) {
      return `vor ${diffHours} Std.`;
    } else {
      return `vor ${diffDays} Tag${diffDays > 1 ? "en" : ""}`;
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat, index) => (
          <StatsCard key={index} {...stat} />
        ))}
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Letzte Aktivitäten</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentActivities.map((activity) => (
              <div
                key={activity.id}
                className="flex items-start gap-4 rounded-lg border p-3 transition-colors hover:bg-muted/50"
              >
                <div
                  className={cn(
                    "mt-0.5 h-2 w-2 rounded-full",
                    getActivityIcon(activity.type)
                  )}
                  style={{
                    backgroundColor: "currentColor",
                  }}
                />
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-muted-foreground">
                      {activity.module}
                    </span>
                    <span className="text-xs text-muted-foreground">•</span>
                    <span className={cn("text-xs font-medium", getActivityIcon(activity.type))}>
                      {getActivityLabel(activity.type)}
                    </span>
                  </div>
                  <p className="text-sm">{activity.description}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatTimestamp(activity.timestamp)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
