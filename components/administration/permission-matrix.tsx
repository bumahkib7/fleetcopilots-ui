// ============================================================================
// Permission Matrix Component - Soloplan-style checkbox grid
// ============================================================================

"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DEFAULT_RESOURCES,
  DEFAULT_ACTIONS,
  type DataRightMatrix,
  type ResourceType,
  type PermissionAction,
} from "@/types/admin";
import { cn } from "@/lib/utils";

// ----------------------------------------------------------------------------
// Permission Matrix Component
// ----------------------------------------------------------------------------

interface PermissionMatrixProps {
  permissions: DataRightMatrix;
  onChange: (permissions: DataRightMatrix) => void;
  disabled?: boolean;
  className?: string;
}

const RESOURCE_LABELS: Record<ResourceType, { de: string; en: string }> = {
  routes: { de: "Routen", en: "Routes" },
  vehicles: { de: "Fahrzeuge", en: "Vehicles" },
  drivers: { de: "Fahrer", en: "Drivers" },
  orders: { de: "Aufträge", en: "Orders" },
  invoices: { de: "Rechnungen", en: "Invoices" },
  reports: { de: "Berichte", en: "Reports" },
  planning: { de: "Planung", en: "Planning" },
  analytics: { de: "Analytik", en: "Analytics" },
  compliance: { de: "Compliance", en: "Compliance" },
  settings: { de: "Einstellungen", en: "Settings" },
  users: { de: "Benutzer", en: "Users" },
  roles: { de: "Rollen", en: "Roles" },
};

const ACTION_LABELS: Record<PermissionAction, { de: string; en: string }> = {
  create: { de: "Erstellen", en: "Create" },
  read: { de: "Lesen", en: "Read" },
  update: { de: "Ändern", en: "Update" },
  delete: { de: "Löschen", en: "Delete" },
  import: { de: "Import", en: "Import" },
  export: { de: "Export", en: "Export" },
  print: { de: "Drucken", en: "Print" },
};

export function PermissionMatrix({
  permissions,
  onChange,
  disabled = false,
  className,
}: PermissionMatrixProps) {
  const handleToggle = (resource: ResourceType, action: PermissionAction) => {
    const newPermissions = { ...permissions };
    if (!newPermissions[resource]) {
      newPermissions[resource] = {};
    }
    newPermissions[resource]![action] = !newPermissions[resource]?.[action];
    onChange(newPermissions);
  };

  const handleToggleAll = (action: PermissionAction, checked: boolean) => {
    const newPermissions = { ...permissions };
    DEFAULT_RESOURCES.forEach((resource) => {
      if (!newPermissions[resource]) {
        newPermissions[resource] = {};
      }
      newPermissions[resource][action] = checked;
    });
    onChange(newPermissions);
  };

  const handleToggleResource = (resource: ResourceType, checked: boolean) => {
    const newPermissions = { ...permissions };
    if (!newPermissions[resource]) {
      newPermissions[resource] = {};
    }
    DEFAULT_ACTIONS.forEach((action) => {
      newPermissions[resource][action] = checked;
    });
    onChange(newPermissions);
  };

  const isColumnChecked = (action: PermissionAction): boolean => {
    return DEFAULT_RESOURCES.every((resource) => permissions[resource]?.[action] === true);
  };

  const isRowChecked = (resource: ResourceType): boolean => {
    return DEFAULT_ACTIONS.every((action) => permissions[resource]?.[action] === true);
  };

  const isColumnIndeterminate = (action: PermissionAction): boolean => {
    const checkedCount = DEFAULT_RESOURCES.filter(
      (resource) => permissions[resource]?.[action] === true
    ).length;
    return checkedCount > 0 && checkedCount < DEFAULT_RESOURCES.length;
  };

  const isRowIndeterminate = (resource: ResourceType): boolean => {
    const checkedCount = DEFAULT_ACTIONS.filter(
      (action) => permissions[resource]?.[action] === true
    ).length;
    return checkedCount > 0 && checkedCount < DEFAULT_ACTIONS.length;
  };

  return (
    <div className={cn("rounded-md border", className)}>
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="w-[180px] font-semibold">Ressource</TableHead>
            {DEFAULT_ACTIONS.map((action) => {
              const isChecked = isColumnChecked(action);
              const isIndeterminate = isColumnIndeterminate(action);

              return (
                <TableHead key={action} className="text-center">
                  <div className="flex flex-col items-center gap-2">
                    <Checkbox
                      checked={isChecked}
                      disabled={disabled}
                      onCheckedChange={(checked) =>
                        handleToggleAll(action, checked === true)
                      }
                      className={cn(
                        isIndeterminate && "data-[state=checked]:bg-muted-foreground"
                      )}
                    />
                    <Label className="text-xs font-medium cursor-pointer">
                      {ACTION_LABELS[action].de}
                    </Label>
                  </div>
                </TableHead>
              );
            })}
            <TableHead className="text-center w-[100px]">
              <Label className="text-xs font-medium">Alle</Label>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {DEFAULT_RESOURCES.map((resource) => {
            const isChecked = isRowChecked(resource);
            const isIndeterminate = isRowIndeterminate(resource);

            return (
              <TableRow
                key={resource}
                className={cn(
                  "hover:bg-muted/30",
                  isChecked && "bg-primary/5"
                )}
              >
                <TableCell className="font-medium">
                  {RESOURCE_LABELS[resource].de}
                </TableCell>
                {DEFAULT_ACTIONS.map((action) => {
                  const checked = permissions[resource]?.[action] ?? false;

                  return (
                    <TableCell key={action} className="text-center">
                      <div className="flex justify-center">
                        <Checkbox
                          checked={checked}
                          disabled={disabled}
                          onCheckedChange={() => handleToggle(resource, action)}
                        />
                      </div>
                    </TableCell>
                  );
                })}
                <TableCell className="text-center">
                  <div className="flex justify-center">
                    <Checkbox
                      checked={isChecked}
                      disabled={disabled}
                      onCheckedChange={(checked) =>
                        handleToggleResource(resource, checked === true)
                      }
                      className={cn(
                        isIndeterminate && "data-[state=checked]:bg-muted-foreground"
                      )}
                    />
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
