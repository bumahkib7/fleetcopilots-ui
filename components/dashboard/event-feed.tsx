"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useTranslations } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import type { CockpitEvent } from "@/types/api";
import {
  CheckCircle2,
  XCircle,
  FileCheck,
  Ban,
  UserMinus,
  PlayCircle,
  Circle,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { de, enUS } from "date-fns/locale";
import { useLocale } from "next-intl";

interface EventFeedProps {
  events: CockpitEvent[];
  isLoading?: boolean;
  maxHeight?: string;
}

function getEventIcon(type: CockpitEvent["type"]) {
  const iconMap = {
    route_started: <PlayCircle className="h-4 w-4" />,
    route_completed: <CheckCircle2 className="h-4 w-4" />,
    delivery_failed: <XCircle className="h-4 w-4" />,
    pod_submitted: <FileCheck className="h-4 w-4" />,
    vehicle_blocked: <Ban className="h-4 w-4" />,
    driver_absence: <UserMinus className="h-4 w-4" />,
  };
  return iconMap[type] || <Circle className="h-4 w-4" />;
}

function getEventColor(type: CockpitEvent["type"]) {
  const colorMap = {
    route_started: "text-blue-600 dark:text-blue-400",
    route_completed: "text-green-600 dark:text-green-400",
    delivery_failed: "text-red-600 dark:text-red-400",
    pod_submitted: "text-emerald-600 dark:text-emerald-400",
    vehicle_blocked: "text-orange-600 dark:text-orange-400",
    driver_absence: "text-yellow-600 dark:text-yellow-400",
  };
  return colorMap[type] || "text-muted-foreground";
}

export function EventFeed({ events, isLoading, maxHeight = "400px" }: EventFeedProps) {
  const t = useTranslations();
  const locale = useLocale();
  const dateLocale = locale === "de" ? de : enUS;

  // Sort events by timestamp (newest first)
  const sortedEvents = [...events].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{t("cockpit.eventFeed.title")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-12 bg-muted rounded animate-pulse" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>{t("cockpit.eventFeed.title")}</CardTitle>
          <Badge variant="secondary">
            {t("cockpit.eventFeed.live")}
            <span className="ml-1.5 relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          {t("cockpit.eventFeed.subtitle")}
        </p>
      </CardHeader>
      <CardContent>
        <ScrollArea style={{ height: maxHeight }}>
          {sortedEvents.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Circle className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>{t("cockpit.eventFeed.noEvents")}</p>
            </div>
          ) : (
            <div className="space-y-3 pr-4">
              <AnimatePresence>
                {sortedEvents.map((event, index) => {
                  const color = getEventColor(event.type);
                  const icon = getEventIcon(event.type);

                  return (
                    <motion.div
                      key={event.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ duration: 0.2, delay: index * 0.03 }}
                      className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className={`${color} mt-0.5`}>{icon}</div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium leading-snug">
                          {event.message}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <p className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(event.timestamp), {
                              addSuffix: true,
                              locale: dateLocale,
                            })}
                          </p>
                          {event.relatedEntityType && (
                            <Badge variant="outline" className="text-xs h-5">
                              {t(
                                `cockpit.eventFeed.entityType.${event.relatedEntityType}`
                              )}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
