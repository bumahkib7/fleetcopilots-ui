"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import type { CockpitKPIs } from "@/types/api";
import {
  PackageX,
  Route,
  Truck,
  AlertTriangle,
  FileQuestion,
  Ban,
  UserX,
} from "lucide-react";

interface KPIStripProps {
  kpis: CockpitKPIs;
  isLoading?: boolean;
}

interface KPICardProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  severity?: "critical" | "warning" | "normal";
  onClick?: () => void;
}

function KPICard({ label, value, icon, severity = "normal", onClick }: KPICardProps) {
  const severityStyles = {
    critical: "border-red-500 bg-red-50 dark:bg-red-950/20",
    warning: "border-yellow-500 bg-yellow-50 dark:bg-yellow-950/20",
    normal: "border-border",
  };

  const textStyles = {
    critical: "text-red-700 dark:text-red-400",
    warning: "text-yellow-700 dark:text-yellow-400",
    normal: "text-foreground",
  };

  return (
    <Card
      className={`${severityStyles[severity]} transition-all ${
        onClick ? "cursor-pointer hover:scale-105" : ""
      }`}
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex-1">
            <p className="text-sm text-muted-foreground mb-1">{label}</p>
            <p className={`text-2xl font-bold ${textStyles[severity]}`}>
              {value}
            </p>
          </div>
          <div className={`${textStyles[severity]} opacity-70`}>{icon}</div>
        </div>
      </CardContent>
    </Card>
  );
}

export function KPIStrip({ kpis, isLoading }: KPIStripProps) {
  const t = useTranslations();

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        {Array.from({ length: 7 }).map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-4">
              <div className="h-12 bg-muted rounded" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const kpiItems = [
    {
      key: "unplannedOrders",
      label: t("cockpit.kpis.unplannedOrders"),
      value: kpis.unplannedOrders,
      icon: <PackageX className="h-6 w-6" />,
      severity: (kpis.unplannedOrders > 10 ? "warning" : "normal") as "critical" | "warning" | "normal",
    },
    {
      key: "routesReady",
      label: t("cockpit.kpis.routesReady"),
      value: kpis.routesReady,
      icon: <Route className="h-6 w-6" />,
      severity: "normal" as "critical" | "warning" | "normal",
    },
    {
      key: "activeRoutes",
      label: t("cockpit.kpis.activeRoutes"),
      value: kpis.activeRoutes,
      icon: <Truck className="h-6 w-6" />,
      severity: "normal" as "critical" | "warning" | "normal",
    },
    {
      key: "failedDeliveries",
      label: t("cockpit.kpis.failedDeliveries"),
      value: kpis.failedDeliveries,
      icon: <AlertTriangle className="h-6 w-6" />,
      severity: (kpis.failedDeliveries > 0 ? "critical" : "normal") as "critical" | "warning" | "normal",
    },
    {
      key: "missingPOD",
      label: t("cockpit.kpis.missingPOD"),
      value: kpis.missingPOD,
      icon: <FileQuestion className="h-6 w-6" />,
      severity: (kpis.missingPOD > 0 ? "warning" : "normal") as "critical" | "warning" | "normal",
    },
    {
      key: "blockedVehicles",
      label: t("cockpit.kpis.blockedVehicles"),
      value: kpis.blockedVehicles,
      icon: <Ban className="h-6 w-6" />,
      severity: (kpis.blockedVehicles > 0 ? "critical" : "normal") as "critical" | "warning" | "normal",
    },
    {
      key: "driverAbsences",
      label: t("cockpit.kpis.driverAbsences"),
      value: kpis.driverAbsences,
      icon: <UserX className="h-6 w-6" />,
      severity: (kpis.driverAbsences > 0 ? "warning" : "normal") as "critical" | "warning" | "normal",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
      {kpiItems.map((item, index) => (
        <motion.div
          key={item.key}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: index * 0.05 }}
        >
          <KPICard
            label={item.label}
            value={item.value}
            icon={item.icon}
            severity={item.severity}
          />
        </motion.div>
      ))}
    </div>
  );
}
