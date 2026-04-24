"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import type { ActionItem, ActionSeverity } from "@/types/api";
import { AlertCircle, ArrowRight, Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { de, enUS } from "date-fns/locale";
import { useLocale } from "next-intl";

interface ActionQueueProps {
  actions: ActionItem[];
  isLoading?: boolean;
  onActionClick?: (action: ActionItem) => void;
}

function getSeverityStyles(severity: ActionSeverity) {
  const styles = {
    red: {
      badge: "bg-red-500 hover:bg-red-600 text-white",
      border: "border-red-200 dark:border-red-900",
      bg: "bg-red-50 dark:bg-red-950/20",
      icon: "text-red-600 dark:text-red-400",
    },
    yellow: {
      badge: "bg-yellow-500 hover:bg-yellow-600 text-white",
      border: "border-yellow-200 dark:border-yellow-900",
      bg: "bg-yellow-50 dark:bg-yellow-950/20",
      icon: "text-yellow-600 dark:text-yellow-400",
    },
    green: {
      badge: "bg-green-500 hover:bg-green-600 text-white",
      border: "border-green-200 dark:border-green-900",
      bg: "bg-green-50 dark:bg-green-950/20",
      icon: "text-green-600 dark:text-green-400",
    },
  };
  return styles[severity] || styles.yellow; // Default to yellow if severity is invalid
}

export function ActionQueue({ actions, isLoading, onActionClick }: ActionQueueProps) {
  const t = useTranslations();
  const locale = useLocale();
  const dateLocale = locale === "de" ? de : enUS;

  // Sort by severity: red -> yellow -> green, then by timestamp
  const sortedActions = [...actions].sort((a, b) => {
    const severityOrder = { red: 0, yellow: 1, green: 2 };
    const severityDiff = severityOrder[a.severity] - severityOrder[b.severity];
    if (severityDiff !== 0) return severityDiff;
    return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{t("cockpit.actionQueue.title")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-24 bg-muted rounded animate-pulse" />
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
          <CardTitle>{t("cockpit.actionQueue.title")}</CardTitle>
          <Badge variant="secondary">
            {sortedActions.length} {t("cockpit.actionQueue.items")}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          {t("cockpit.actionQueue.subtitle")}
        </p>
      </CardHeader>
      <CardContent>
        {sortedActions.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <AlertCircle className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>{t("cockpit.actionQueue.noActions")}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {sortedActions.map((action, index) => {
              const styles = getSeverityStyles(action.severity);
              return (
                <motion.div
                  key={action.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                >
                  <Card className={`${styles.border} ${styles.bg}`}>
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className={styles.icon}>
                          <AlertCircle className="h-5 w-5 mt-0.5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <h4 className="font-semibold text-sm">
                              {action.title}
                            </h4>
                            <Badge className={styles.badge} variant="default">
                              {t(`cockpit.severity.${action.severity}`)}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            {action.description}
                          </p>
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Clock className="h-3 w-3" />
                              {formatDistanceToNow(new Date(action.timestamp), {
                                addSuffix: true,
                                locale: dateLocale,
                              })}
                            </div>
                            {onActionClick && (
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-7 text-xs"
                                onClick={() => onActionClick(action)}
                              >
                                {t("cockpit.actionQueue.fixNow")}
                                <ArrowRight className="ml-1 h-3 w-3" />
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
