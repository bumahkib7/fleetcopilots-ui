"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Route,
  UserPlus,
  MapPin,
  AlertCircle,
  FileDown,
  Loader2,
} from "lucide-react";

interface QuickActionsToolbarProps {
  selectedRouteId?: string | null;
  onOptimizeRoutes?: () => void;
  onAssignDriver?: () => void;
  onCreateRoute?: () => void;
  onSendAlert?: () => void;
  onExportReport?: () => void;
}

interface ActionButtonConfig {
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  labelKey: string;
  tooltipKey: string;
  shortcut: string;
  onClick: (() => void) | undefined;
  requiresSelection?: boolean;
  variant?: "default" | "outline" | "destructive";
  destructive?: boolean;
}

export function QuickActionsToolbar({
  selectedRouteId,
  onOptimizeRoutes,
  onAssignDriver,
  onCreateRoute,
  onSendAlert,
  onExportReport,
}: QuickActionsToolbarProps) {
  const t = useTranslations();
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    title: string;
    description: string;
    onConfirm: () => void;
  }>({
    open: false,
    title: "",
    description: "",
    onConfirm: () => {},
  });
  const [isProcessing, setIsProcessing] = useState(false);

  const actions: ActionButtonConfig[] = [
    {
      id: "optimize",
      icon: Route,
      labelKey: "cockpit.actions.optimizeRoutes",
      tooltipKey: "cockpit.actions.optimizeRoutesTooltip",
      shortcut: "Ctrl+R",
      onClick: onOptimizeRoutes,
      variant: "default",
    },
    {
      id: "assign",
      icon: UserPlus,
      labelKey: "cockpit.actions.assignDriver",
      tooltipKey: "cockpit.actions.assignDriverTooltip",
      shortcut: "Ctrl+D",
      onClick: onAssignDriver,
      requiresSelection: true,
      variant: "outline",
    },
    {
      id: "create",
      icon: MapPin,
      labelKey: "cockpit.actions.createRoute",
      tooltipKey: "cockpit.actions.createRouteTooltip",
      shortcut: "Ctrl+N",
      onClick: onCreateRoute,
      variant: "outline",
    },
    {
      id: "alert",
      icon: AlertCircle,
      labelKey: "cockpit.actions.sendAlert",
      tooltipKey: "cockpit.actions.sendAlertTooltip",
      shortcut: "Ctrl+A",
      onClick: onSendAlert,
      variant: "outline",
      destructive: true,
    },
    {
      id: "export",
      icon: FileDown,
      labelKey: "cockpit.actions.exportReport",
      tooltipKey: "cockpit.actions.exportReportTooltip",
      shortcut: "Ctrl+E",
      onClick: onExportReport,
      variant: "outline",
    },
  ];

  const handleActionClick = (action: ActionButtonConfig) => {
    if (!action.onClick) return;

    if (action.destructive) {
      setConfirmDialog({
        open: true,
        title: t(`cockpit.actions.confirm.${action.id}Title`),
        description: t(`cockpit.actions.confirm.${action.id}Description`),
        onConfirm: async () => {
          setIsProcessing(true);
          try {
            await action.onClick?.();
          } finally {
            setIsProcessing(false);
            setConfirmDialog((prev) => ({ ...prev, open: false }));
          }
        },
      });
    } else {
      action.onClick();
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Check for Ctrl (or Cmd on Mac)
      if (!(e.ctrlKey || e.metaKey)) return;

      const action = actions.find((a) => {
        const key = a.shortcut.split("+")[1]?.toLowerCase();
        return e.key.toLowerCase() === key;
      });

      if (action) {
        // Check if action requires selection
        if (action.requiresSelection && !selectedRouteId) return;

        // Prevent default browser behavior
        e.preventDefault();

        handleActionClick(action);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedRouteId, actions]);

  return (
    <>
      <div className="flex items-center gap-2">
        {actions.map((action) => {
          const Icon = action.icon;
          const isDisabled =
            (action.requiresSelection && !selectedRouteId) ||
            !action.onClick ||
            isProcessing;

          const tooltipText = `${t(action.tooltipKey)}${action.shortcut ? ` (${action.shortcut})` : ''}`;

          return (
            <Button
              key={action.id}
              variant={action.variant || "outline"}
              size="sm"
              onClick={() => handleActionClick(action)}
              disabled={isDisabled}
              className="gap-2"
              title={tooltipText}
            >
              <Icon className="h-4 w-4" />
              <span className="hidden sm:inline">
                {t(action.labelKey)}
              </span>
            </Button>
          );
        })}
      </div>

      <Dialog
        open={confirmDialog.open}
        onOpenChange={(open) =>
          setConfirmDialog((prev) => ({ ...prev, open }))
        }
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{confirmDialog.title}</DialogTitle>
            <DialogDescription>{confirmDialog.description}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() =>
                setConfirmDialog((prev) => ({ ...prev, open: false }))
              }
              disabled={isProcessing}
            >
              {t("common.cancel")}
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDialog.onConfirm}
              disabled={isProcessing}
            >
              {isProcessing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t("cockpit.actions.confirm.confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
