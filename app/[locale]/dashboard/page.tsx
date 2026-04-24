"use client";

import { motion } from "framer-motion";
import { useAuthStore } from "@/stores/auth-store";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { LanguageSwitcher } from "@/components/language-switcher";
import { KPIStrip } from "@/components/dashboard/kpi-strip";
import { ActionQueue } from "@/components/dashboard/action-queue";
import { EventFeed } from "@/components/dashboard/event-feed";
import { useCockpitRealtime } from "@/hooks/use-dashboard-stats";
import type { ActionItem } from "@/types/api";

export default function DashboardPage() {
  const t = useTranslations();
  const router = useRouter();
  const { user } = useAuthStore();

  // Get user's full name from firstName and lastName
  const getUserName = () => {
    if (!user) return "Guest";
    return `${user.firstName} ${user.lastName}`.trim() || user.email || "Guest";
  };

  // Fetch cockpit data with auto-refresh every 30s
  const { data: cockpitData, isLoading } = useCockpitRealtime();

  // Provide default empty data structure
  const defaultKPIs = {
    unplannedOrders: 0,
    routesReady: 0,
    activeRoutes: 0,
    failedDeliveries: 0,
    missingPOD: 0,
    blockedVehicles: 0,
    driverAbsences: 0,
  };

  // Handle action click - navigate to relevant screen
  const handleActionClick = (action: ActionItem) => {
    switch (action.actionType) {
      case "route":
        router.push(`/execution/routes${action.targetId ? `/${action.targetId}` : ""}`);
        break;
      case "vehicle":
        router.push("/fleet/vehicles");
        break;
      case "order":
        router.push("/orders");
        break;
      case "driver":
        router.push("/fleet/drivers");
        break;
      case "pod":
        router.push(`/execution/routes${action.targetId ? `/${action.targetId}` : ""}`);
        break;
      default:
        break;
    }
  };

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 md:p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col gap-6"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {t("dashboard.title")}
            </h1>
            <p className="mt-1 text-muted-foreground">
              {t("dashboard.welcomeBack", { name: getUserName() })}
            </p>
          </div>
          <LanguageSwitcher />
        </div>

        {/* KPI Strip */}
        <KPIStrip
          kpis={cockpitData?.kpis ?? defaultKPIs}
          isLoading={isLoading}
        />

        {/* Main Content Grid */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Action Queue */}
          <ActionQueue
            actions={cockpitData?.actions ?? []}
            isLoading={isLoading}
            onActionClick={handleActionClick}
          />

          {/* Event Feed */}
          <EventFeed
            events={cockpitData?.recentEvents ?? []}
            isLoading={isLoading}
            maxHeight="500px"
          />
        </div>
      </motion.div>
    </div>
  );
}
