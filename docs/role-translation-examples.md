# User Role Translation - Usage Examples

This document provides comprehensive examples for using the role translation system in FleetCopilots.

## Overview

All user roles are now fully localized in German (DE) and English (EN) with the following structure:

- **Role labels**: Short, user-friendly names (e.g., "Disponent", "Dispatcher")
- **Role descriptions**: Detailed explanations for tooltips and help text

## Available Roles

| Enum Value | German (DE) | English (EN) |
|-----------|-------------|--------------|
| `OWNER` | Geschäftsführer | Owner |
| `ADMIN` | Administrator | Administrator |
| `DISPATCH_MANAGER` | Disponent Leiter | Dispatch Manager |
| `FLEET_MANAGER` | Fuhrparkleiter | Fleet Manager |
| `WAREHOUSE_MANAGER` | Lagerleiter | Warehouse Manager |
| `DISPATCHER` | Disponent | Dispatcher |
| `PLANNER` | Planer | Planner |
| `CLERK` | Sachbearbeiter | Clerk |
| `DRIVER` | Fahrer | Driver |
| `CUSTOMER_SERVICE` | Kundenservice | Customer Service |
| `CUSTOMER` | Kunde | Customer |
| `CARRIER` | Subunternehmer | Carrier |
| `VIEWER` | Betrachter | Viewer |

## Usage Examples

### Basic Usage - Translating a Role

```tsx
import { useRoleTranslation } from "@/hooks/use-role-translation";
import type { User } from "@/types/api";

export function UserProfile({ user }: { user: User }) {
  const { translateRole } = useRoleTranslation();

  return (
    <div>
      <h2>{user.firstName} {user.lastName}</h2>
      <p>Role: {translateRole(user.role)}</p>
    </div>
  );
}
```

### With Role Description (Tooltip)

```tsx
import { useRoleTranslation } from "@/hooks/use-role-translation";
import type { User } from "@/types/api";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { InfoIcon } from "lucide-react";

export function UserRoleBadge({ user }: { user: User }) {
  const { translateRole, getRoleDescription } = useRoleTranslation();

  return (
    <div className="flex items-center gap-2">
      <span className="font-medium">{translateRole(user.role)}</span>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger>
            <InfoIcon className="h-4 w-4 text-muted-foreground" />
          </TooltipTrigger>
          <TooltipContent>
            <p className="max-w-xs">{getRoleDescription(user.role)}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
}
```

### Role Selector Component

```tsx
import { useRoleTranslation } from "@/hooks/use-role-translation";
import type { UserRole } from "@/types/api";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const AVAILABLE_ROLES: UserRole[] = [
  "ADMIN",
  "DISPATCH_MANAGER",
  "FLEET_MANAGER",
  "DISPATCHER",
  "PLANNER",
  "DRIVER",
  "VIEWER",
];

export function RoleSelector({
  value,
  onChange,
}: {
  value: UserRole;
  onChange: (role: UserRole) => void;
}) {
  const { translateRole, getRoleDescription } = useRoleTranslation();

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {AVAILABLE_ROLES.map((role) => (
          <SelectItem key={role} value={role}>
            <div>
              <div className="font-medium">{translateRole(role)}</div>
              <div className="text-xs text-muted-foreground">
                {getRoleDescription(role)}
              </div>
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
```

### User Table with Roles

```tsx
import { useRoleTranslation } from "@/hooks/use-role-translation";
import type { User } from "@/types/api";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function UserTable({ users }: { users: User[] }) {
  const { translateRole } = useRoleTranslation();

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>E-Mail</TableHead>
          <TableHead>Rolle</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.map((user) => (
          <TableRow key={user.id}>
            <TableCell>{user.firstName} {user.lastName}</TableCell>
            <TableCell>{user.email}</TableCell>
            <TableCell>{translateRole(user.role)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
```

### Direct Access (without hook)

If you need to access role translations without using the hook (e.g., in a server component):

```tsx
import { useTranslations } from "next-intl";
import type { UserRole } from "@/types/api";

export function ServerSideRoleDisplay({ role }: { role: UserRole }) {
  const t = useTranslations("roles");

  return (
    <div>
      <h3>{t(role)}</h3>
      <p>{t(`descriptions.${role}`)}</p>
    </div>
  );
}
```

## Translation Keys Structure

All translations are stored in `/locales/de.json` and `/locales/en.json`:

```json
{
  "roles": {
    "DISPATCHER": "Disponent",
    "DRIVER": "Fahrer",
    "descriptions": {
      "DISPATCHER": "Planung und Koordination von Transportaufträgen und Routen",
      "DRIVER": "Ausführung von Transporten und Lieferungen"
    }
  }
}
```

## Migration from Hardcoded Strings

**Before:**
```tsx
function UserBadge({ user }: { user: User }) {
  return <span>{user.role}</span>; // Shows "DISPATCHER" (raw enum)
}
```

**After:**
```tsx
import { useRoleTranslation } from "@/hooks/use-role-translation";

function UserBadge({ user }: { user: User }) {
  const { translateRole } = useRoleTranslation();
  return <span>{translateRole(user.role)}</span>; // Shows "Disponent" (DE) or "Dispatcher" (EN)
}
```

## Testing

When writing tests, you can mock the translations:

```tsx
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";

const messages = {
  roles: {
    DISPATCHER: "Dispatcher",
    descriptions: {
      DISPATCHER: "Plan and coordinate transport orders and routes",
    },
  },
};

test("displays translated role", () => {
  const { getByText } = render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <UserProfile user={{ role: "DISPATCHER", ...otherProps }} />
    </NextIntlClientProvider>
  );

  expect(getByText("Dispatcher")).toBeInTheDocument();
});
```

## Notes

- All roles support both uppercase enum values (`DISPATCHER`) and lowercase variants (`dispatcher`) for backward compatibility
- Role descriptions use formal German (Sie-form) as per project standards
- The hook is fully type-safe with TypeScript autocomplete for all role values
- Supports all UserRole enum values defined in `/types/api.ts`
