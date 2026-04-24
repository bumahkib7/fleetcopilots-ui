# FleetCopilots API Integration Documentation

Complete guide for integrating the FleetCopilots frontend with the Spring Boot backend API.

## Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Setup](#setup)
4. [API Client](#api-client)
5. [Authentication](#authentication)
6. [Data Fetching](#data-fetching)
7. [Mutations](#mutations)
8. [Error Handling](#error-handling)
9. [Caching Strategy](#caching-strategy)
10. [Real-time Updates](#real-time-updates)
11. [Type Safety](#type-safety)
12. [Best Practices](#best-practices)
13. [Backend API Endpoints](#backend-api-endpoints)

---

## Overview

The FleetCopilots frontend uses a type-safe API integration layer built on:

- **TanStack Query (React Query)**: Server state management
- **Zustand**: Client state management
- **Zod**: Runtime validation
- **Custom API Client**: Type-safe HTTP client with interceptors

### Key Features

- Full TypeScript type safety
- Automatic request/response validation
- Smart caching with automatic invalidation
- Optimistic updates for better UX
- Comprehensive error handling
- Request/response interceptors
- Retry logic for failed requests
- Real-time data polling

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     React Components                         │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ├─── TanStack Query Hooks
                        │    (useVehicles, useDrivers, etc.)
                        │
                        ├─── Zustand Stores
                        │    (Client state: UI, filters)
                        │
                        v
┌─────────────────────────────────────────────────────────────┐
│                      API Client Layer                        │
│  - Request/Response interceptors                             │
│  - Auth token management                                     │
│  - Error parsing & retry logic                               │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        v
┌─────────────────────────────────────────────────────────────┐
│                  Spring Boot Backend API                     │
│                   (localhost:8080/api/v1)                    │
└─────────────────────────────────────────────────────────────┘
```

### State Management Strategy

**Server State (TanStack Query)**:
- User data
- Vehicles, Drivers, Routes
- Analytics data
- Telematics/GPS data

**Client State (Zustand)**:
- UI state (modals, sidebars)
- Filters and search
- Temporary form data
- Theme preferences

---

## Setup

### 1. Environment Configuration

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Configure backend API URL:

```env
# Development
NEXT_PUBLIC_API_URL=http://localhost:8080/api/v1

# Staging
# NEXT_PUBLIC_API_URL=https://api-staging.fleetcopilots.com/api/v1

# Production
# NEXT_PUBLIC_API_URL=https://api.fleetcopilots.com/api/v1
```

### 2. Install Dependencies

```bash
pnpm install
```

### 3. TypeScript Configuration

The project uses strict TypeScript. Ensure `tsconfig.json` has:

```json
{
  "compilerOptions": {
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true
  }
}
```

---

## API Client

### Basic Usage

The API client is pre-configured and exported from `@/lib/api/client.ts`:

```typescript
import { apiClient } from "@/lib/api/client";

// GET request
const response = await apiClient.get<User>("/auth/me");

// POST request
const response = await apiClient.post<Vehicle>("/fleet/vehicles", {
  registrationNumber: "ABC123",
  make: "Toyota",
  model: "Camry",
  year: 2023,
  fuelType: "petrol",
});

// PATCH request
const response = await apiClient.patch<Vehicle>("/fleet/vehicles/123", {
  status: "active",
});

// DELETE request
await apiClient.delete("/fleet/vehicles/123");
```

### Configuration Options

```typescript
// Custom timeout
await apiClient.get("/endpoint", { timeout: 60000 });

// Skip auth token
await apiClient.post("/auth/login", data, { skipAuth: true });

// Retry on failure
await apiClient.get("/endpoint", { retries: 3 });
```

### Interceptors

Add custom interceptors:

```typescript
// Request interceptor
apiClient.addRequestInterceptor((config) => {
  // Add custom headers
  config.headers = {
    ...config.headers,
    "X-Custom-Header": "value",
  };
  return config;
});

// Response interceptor
apiClient.addResponseInterceptor((response) => {
  // Process response
  console.log("Response received:", response);
  return response;
});

// Error interceptor
apiClient.addErrorInterceptor((error) => {
  // Handle errors globally
  console.error("API Error:", error);
  return error;
});
```

---

## Authentication

### Login

```typescript
import { useLogin } from "@/lib/api/hooks/use-auth";

function LoginForm() {
  const login = useLogin();

  const handleSubmit = async (data: LoginInput) => {
    try {
      await login.mutateAsync(data);
      // User is logged in, token is stored automatically
      router.push("/dashboard");
    } catch (error) {
      toast.error(formatErrorMessage(error));
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* form fields */}
    </form>
  );
}
```

### Get Current User

```typescript
import { useCurrentUser } from "@/lib/api/hooks/use-auth";

function UserProfile() {
  const { data: user, isLoading, error } = useCurrentUser();

  if (isLoading) return <Spinner />;
  if (error) return <Error error={error} />;

  return <div>Welcome, {user?.name}</div>;
}
```

### Logout

```typescript
import { useLogout } from "@/lib/api/hooks/use-auth";

function LogoutButton() {
  const logout = useLogout();

  return (
    <button
      onClick={() => logout.mutate()}
      disabled={logout.isPending}
    >
      Logout
    </button>
  );
}
```

### Protected Routes

```typescript
import { useCurrentUser } from "@/lib/api/hooks/use-auth";
import { redirect } from "next/navigation";

function ProtectedPage() {
  const { data: user, isLoading } = useCurrentUser();

  if (isLoading) return <Spinner />;
  if (!user) redirect("/login");

  return <Dashboard />;
}
```

---

## Data Fetching

### Query Hooks

All query hooks follow this pattern:

```typescript
const {
  data,           // Response data
  isLoading,      // Initial loading state
  isFetching,     // Background refetch state
  isError,        // Error occurred
  error,          // Error object
  refetch,        // Manual refetch function
} = useQueryHook();
```

### Vehicles

```typescript
import { useVehicles, useVehicle } from "@/lib/api/hooks/use-fleet";

// List all vehicles with filters
function VehicleList() {
  const { data, isLoading } = useVehicles({
    page: 1,
    pageSize: 20,
    status: "active",
    search: "Toyota",
  });

  return (
    <div>
      {data?.data.map((vehicle) => (
        <VehicleCard key={vehicle.id} vehicle={vehicle} />
      ))}
      <Pagination pagination={data?.pagination} />
    </div>
  );
}

// Get single vehicle
function VehicleDetails({ id }: { id: string }) {
  const { data: vehicle, isLoading } = useVehicle(id);

  if (isLoading) return <Spinner />;

  return <div>{vehicle?.registrationNumber}</div>;
}
```

### Drivers

```typescript
import { useDrivers, useDriver } from "@/lib/api/hooks/use-fleet";

function DriverList() {
  const { data } = useDrivers({
    status: "available",
  });

  return (
    <div>
      {data?.data.map((driver) => (
        <DriverCard key={driver.id} driver={driver} />
      ))}
    </div>
  );
}
```

### Routes

```typescript
import { useRoutes, useActiveRoutes } from "@/lib/api/hooks/use-routes";

// All routes with filters
function RouteHistory() {
  const { data } = useRoutes({
    status: "completed",
    startDate: "2024-01-01T00:00:00Z",
    endDate: "2024-01-31T23:59:59Z",
  });

  return <RouteList routes={data?.data} />;
}

// Active routes (auto-refreshes every 30s)
function LiveRoutes() {
  const { data: activeRoutes } = useActiveRoutes();

  return <LiveMap routes={activeRoutes} />;
}
```

### Analytics

```typescript
import {
  useDashboardStats,
  useVehicleUtilization,
  useMaintenanceAlerts,
} from "@/lib/api/hooks/use-analytics";

function Dashboard() {
  // Get stats for date range
  const { data: stats } = useDashboardStats({
    startDate: "2024-01-01T00:00:00Z",
    endDate: "2024-01-31T23:59:59Z",
  });

  // Helper hooks for common ranges
  const { data: todayStats } = useTodayStats();
  const { data: weekStats } = useThisWeekStats();
  const { data: monthStats } = useThisMonthStats();

  const { data: alerts } = useMaintenanceAlerts();

  return (
    <div>
      <StatsCards stats={stats} />
      <MaintenanceAlerts alerts={alerts} />
    </div>
  );
}
```

### Real-time Tracking

```typescript
import {
  useVehicleLocation,
  useAllVehicleLocations,
} from "@/lib/api/hooks/use-telematics";

// Single vehicle (updates every 10s)
function VehicleTracker({ vehicleId }: { vehicleId: string }) {
  const { data: location } = useVehicleLocation(vehicleId);

  return <MapMarker position={location?.location} />;
}

// All vehicles (updates every 15s)
function FleetMap() {
  const { data: locations } = useAllVehicleLocations();

  return (
    <Map>
      {locations?.map((loc) => (
        <Marker key={loc.vehicleId} position={loc.location} />
      ))}
    </Map>
  );
}
```

---

## Mutations

### Create Operations

```typescript
import { useCreateVehicle } from "@/lib/api/hooks/use-fleet";
import { createVehicleSchema } from "@/lib/validations/api";

function CreateVehicleForm() {
  const createVehicle = useCreateVehicle();

  const handleSubmit = async (data: CreateVehicleInput) => {
    // Validate input
    const validated = createVehicleSchema.parse(data);

    try {
      await createVehicle.mutateAsync(validated);
      toast.success("Vehicle created successfully");
      router.push("/fleet/vehicles");
    } catch (error) {
      toast.error(formatErrorMessage(error));
    }
  };

  return <VehicleForm onSubmit={handleSubmit} />;
}
```

### Update Operations

```typescript
import { useUpdateVehicle } from "@/lib/api/hooks/use-fleet";

function EditVehicleForm({ vehicleId }: { vehicleId: string }) {
  const updateVehicle = useUpdateVehicle();

  const handleSubmit = async (data: UpdateVehicleInput) => {
    try {
      await updateVehicle.mutateAsync({
        id: vehicleId,
        data,
      });
      toast.success("Vehicle updated successfully");
    } catch (error) {
      toast.error(formatErrorMessage(error));
    }
  };

  return <VehicleForm onSubmit={handleSubmit} />;
}
```

### Optimistic Updates

For instant UI feedback:

```typescript
import { useUpdateVehicleOptimistic } from "@/lib/api/hooks/use-fleet";

function VehicleStatusToggle({ vehicle }: { vehicle: Vehicle }) {
  const updateVehicle = useUpdateVehicleOptimistic();

  const toggleStatus = () => {
    // UI updates immediately, rolls back on error
    updateVehicle.mutate({
      id: vehicle.id,
      data: {
        status: vehicle.status === "active" ? "inactive" : "active",
      },
    });
  };

  return (
    <Switch
      checked={vehicle.status === "active"}
      onCheckedChange={toggleStatus}
    />
  );
}
```

### Route Operations

```typescript
import {
  useOptimizeRoute,
  useStartRoute,
  useCompleteRoute,
} from "@/lib/api/hooks/use-routes";

function RouteActions({ routeId }: { routeId: string }) {
  const startRoute = useStartRoute();
  const completeRoute = useCompleteRoute();

  return (
    <div>
      <button onClick={() => startRoute.mutate(routeId)}>
        Start Route
      </button>
      <button onClick={() => completeRoute.mutate(routeId)}>
        Complete Route
      </button>
    </div>
  );
}

// Route optimization
function RouteOptimizer() {
  const optimize = useOptimizeRoute();

  const handleOptimize = async () => {
    const result = await optimize.mutateAsync({
      waypoints: [
        { location: { lat: 0.3476, lng: 32.5825 }, address: "...", type: "pickup" },
        { location: { lat: 0.3476, lng: 32.5825 }, address: "...", type: "delivery" },
      ],
    });

    // Use optimized route
    console.log("Optimized distance:", result.distance);
    console.log("Estimated duration:", result.estimatedDuration);
  };

  return <button onClick={handleOptimize}>Optimize Route</button>;
}
```

---

## Error Handling

### Error Types

```typescript
import {
  ApiClientError,
  AuthenticationError,
  ValidationError,
  NetworkError,
  isAuthenticationError,
  isValidationError,
} from "@/lib/api/errors";
```

### Handling Errors

```typescript
import { formatErrorMessage, parseApiError } from "@/lib/api/errors";

try {
  await mutation.mutateAsync(data);
} catch (error) {
  const parsed = parseApiError(error);

  if (isAuthenticationError(parsed)) {
    // Redirect to login
    router.push("/login");
  } else if (isValidationError(parsed)) {
    // Show field-level errors
    parsed.validationErrors.forEach((err) => {
      setError(err.field, { message: err.message });
    });
  } else {
    // Generic error message
    toast.error(formatErrorMessage(error));
  }
}
```

### Global Error Handler

```typescript
// In QueryClientProvider setup
const queryClient = new QueryClient({
  defaultOptions: {
    mutations: {
      onError: (error) => {
        if (isAuthenticationError(error)) {
          // Handle auth errors globally
          router.push("/login");
        }
      },
    },
  },
});
```

---

## Caching Strategy

### Cache Times

```typescript
// Configure per-query
useQuery({
  queryKey: ["vehicles"],
  queryFn: fetchVehicles,
  staleTime: 60 * 1000,        // 1 minute
  gcTime: 5 * 60 * 1000,       // 5 minutes (garbage collection)
});
```

### Cache Invalidation

```typescript
import { useQueryClient } from "@tanstack/react-query";
import { fleetKeys } from "@/lib/api/hooks/use-fleet";

function Component() {
  const queryClient = useQueryClient();

  // Invalidate specific query
  const invalidateVehicles = () => {
    queryClient.invalidateQueries({ queryKey: fleetKeys.vehicles() });
  };

  // Invalidate all fleet queries
  const invalidateAllFleet = () => {
    queryClient.invalidateQueries({ queryKey: fleetKeys.all });
  };

  // Refetch immediately
  const refetchVehicles = () => {
    queryClient.refetchQueries({ queryKey: fleetKeys.vehicles() });
  };
}
```

### Optimistic Updates

```typescript
const updateVehicle = useMutation({
  mutationFn: updateVehicleApi,
  onMutate: async (newVehicle) => {
    // Cancel outgoing refetches
    await queryClient.cancelQueries({ queryKey: ["vehicle", newVehicle.id] });

    // Snapshot previous value
    const previous = queryClient.getQueryData(["vehicle", newVehicle.id]);

    // Optimistically update
    queryClient.setQueryData(["vehicle", newVehicle.id], newVehicle);

    return { previous };
  },
  onError: (err, variables, context) => {
    // Rollback on error
    if (context?.previous) {
      queryClient.setQueryData(["vehicle", variables.id], context.previous);
    }
  },
  onSettled: (data, error, variables) => {
    // Always refetch after error or success
    queryClient.invalidateQueries({ queryKey: ["vehicle", variables.id] });
  },
});
```

---

## Real-time Updates

### Polling

```typescript
// Auto-refresh every 30 seconds
const { data } = useQuery({
  queryKey: ["active-routes"],
  queryFn: fetchActiveRoutes,
  refetchInterval: 30 * 1000,
});

// Polling on window focus
const { data } = useQuery({
  queryKey: ["vehicles"],
  queryFn: fetchVehicles,
  refetchOnWindowFocus: true,
});
```

### WebSocket (Future Enhancement)

```typescript
// Placeholder for WebSocket integration
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";

function useWebSocket(url: string) {
  const queryClient = useQueryClient();

  useEffect(() => {
    const ws = new WebSocket(url);

    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);

      // Update cache based on message type
      if (message.type === "VEHICLE_LOCATION_UPDATE") {
        queryClient.setQueryData(
          ["vehicle-location", message.vehicleId],
          message.data
        );
      }
    };

    return () => ws.close();
  }, [url, queryClient]);
}
```

---

## Type Safety

### Import Types

```typescript
import type {
  Vehicle,
  Driver,
  Route,
  CreateVehicleRequest,
  UpdateVehicleRequest,
} from "@/types/api";
```

### Runtime Validation

```typescript
import { createVehicleSchema } from "@/lib/validations/api";

// Validate before sending to API
const validateInput = (data: unknown) => {
  try {
    const validated = createVehicleSchema.parse(data);
    return { success: true, data: validated };
  } catch (error) {
    return { success: false, error };
  }
};
```

### Type-safe Query Keys

```typescript
// All keys are typed
const vehicleKeys = {
  all: ["vehicles"] as const,
  lists: () => [...vehicleKeys.all, "list"] as const,
  list: (filters?: VehicleFilters) => [...vehicleKeys.lists(), filters] as const,
  details: () => [...vehicleKeys.all, "detail"] as const,
  detail: (id: string) => [...vehicleKeys.details(), id] as const,
};
```

---

## Best Practices

### 1. Always Handle Loading States

```typescript
if (isLoading) return <Spinner />;
if (error) return <ErrorMessage error={error} />;
if (!data) return null;
```

### 2. Use Optimistic Updates for Better UX

```typescript
// Update UI immediately, rollback on error
const mutation = useUpdateVehicleOptimistic();
```

### 3. Validate Inputs Before Submitting

```typescript
const validated = createVehicleSchema.parse(formData);
await mutation.mutateAsync(validated);
```

### 4. Leverage Query Keys for Cache Management

```typescript
// Invalidate related queries after mutation
onSuccess: () => {
  queryClient.invalidateQueries({ queryKey: fleetKeys.vehicles() });
}
```

### 5. Handle Errors Gracefully

```typescript
try {
  await mutation.mutateAsync(data);
  toast.success("Success!");
} catch (error) {
  toast.error(formatErrorMessage(error));
}
```

### 6. Use Appropriate Stale Times

- **User data**: 5 minutes
- **Static lists**: 10 minutes
- **Real-time data**: 5-10 seconds
- **Analytics**: 2-5 minutes

### 7. Implement Retry Logic for Flaky Networks

```typescript
const { data } = useQuery({
  queryKey: ["vehicles"],
  queryFn: fetchVehicles,
  retry: 3,                    // Retry 3 times
  retryDelay: 1000,            // 1 second between retries
});
```

---

## Backend API Endpoints

The Spring Boot backend should implement these endpoints:

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/login` | User login |
| POST | `/auth/register` | User registration |
| POST | `/auth/logout` | User logout |
| POST | `/auth/refresh` | Refresh access token |
| GET | `/auth/me` | Get current user |
| POST | `/auth/change-password` | Change password |
| POST | `/auth/forgot-password` | Request password reset |
| POST | `/auth/reset-password` | Reset password with token |

### Vehicles

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/fleet/vehicles` | List all vehicles |
| GET | `/fleet/vehicles/:id` | Get vehicle by ID |
| POST | `/fleet/vehicles` | Create new vehicle |
| PATCH | `/fleet/vehicles/:id` | Update vehicle |
| DELETE | `/fleet/vehicles/:id` | Delete vehicle |

### Drivers

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/fleet/drivers` | List all drivers |
| GET | `/fleet/drivers/:id` | Get driver by ID |
| POST | `/fleet/drivers` | Create new driver |
| PATCH | `/fleet/drivers/:id` | Update driver |
| DELETE | `/fleet/drivers/:id` | Delete driver |

### Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/routes` | List all routes |
| GET | `/routes/active` | List active routes |
| GET | `/routes/:id` | Get route by ID |
| POST | `/routes` | Create new route |
| POST | `/routes/optimize` | Optimize route waypoints |
| POST | `/routes/:id/start` | Start a route |
| POST | `/routes/:id/complete` | Complete a route |
| POST | `/routes/:id/cancel` | Cancel a route |
| PATCH | `/routes/:id/waypoints/:waypointId` | Update waypoint status |
| DELETE | `/routes/:id` | Delete route |

### Telematics

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/telematics/vehicles/locations` | Get all vehicle locations |
| GET | `/telematics/vehicles/:id/location` | Get vehicle current location |
| GET | `/telematics/vehicles/:id/data` | Get vehicle telematics data |
| GET | `/telematics/vehicles/:id/history` | Get location history |

### Analytics

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/analytics/dashboard` | Dashboard statistics |
| GET | `/analytics/vehicle-utilization` | Vehicle utilization report |
| GET | `/analytics/driver-performance` | Driver performance report |
| GET | `/analytics/fuel-consumption` | Fuel consumption report |
| GET | `/analytics/maintenance-alerts` | Maintenance alerts |

### Organization

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/organization` | Get organization details |
| PATCH | `/organization` | Update organization |

### Billing

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/billing/subscription` | Get subscription details |
| GET | `/billing/invoices` | List invoices |
| POST | `/billing/checkout` | Create Stripe checkout session |
| POST | `/billing/portal` | Create billing portal session |

---

## Testing

### Mock API Responses

```typescript
import { rest } from "msw";

export const handlers = [
  rest.get("/api/v1/fleet/vehicles", (req, res, ctx) => {
    return res(
      ctx.json({
        data: [
          { id: "1", registrationNumber: "ABC123", make: "Toyota" },
        ],
        pagination: { page: 1, pageSize: 20, total: 1, totalPages: 1 },
      })
    );
  }),
];
```

### Testing Hooks

```typescript
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useVehicles } from "@/lib/api/hooks/use-fleet";

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }) => (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
};

test("fetches vehicles", async () => {
  const { result } = renderHook(() => useVehicles(), {
    wrapper: createWrapper(),
  });

  await waitFor(() => expect(result.current.isSuccess).toBe(true));

  expect(result.current.data?.data).toHaveLength(1);
});
```

---

## Troubleshooting

### CORS Issues

If you encounter CORS errors, ensure the backend allows the frontend origin:

```kotlin
// Spring Boot CORS configuration
@Configuration
class CorsConfig {
    @Bean
    fun corsConfigurer() = object : WebMvcConfigurer {
        override fun addCorsMappings(registry: CorsRegistry) {
            registry.addMapping("/api/**")
                .allowedOrigins("http://localhost:3000")
                .allowedMethods("*")
                .allowCredentials(true)
        }
    }
}
```

### Authentication Token Issues

If tokens aren't being sent:

1. Check `withCredentials: true` in API client
2. Verify backend sets `Access-Control-Allow-Credentials: true`
3. Ensure cookies are httpOnly and secure in production

### Type Errors

Run type check:

```bash
pnpm type-check
```

Fix common issues:

```typescript
// Bad: Missing null check
const name = user.name; // Error if user can be null

// Good: Handle null
const name = user?.name ?? "Unknown";
```

---

## Additional Resources

- [TanStack Query Docs](https://tanstack.com/query/latest)
- [Zod Documentation](https://zod.dev/)
- [Next.js App Router](https://nextjs.org/docs/app)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

---

**Last Updated**: 2024-04-20
**Version**: 1.0.0
