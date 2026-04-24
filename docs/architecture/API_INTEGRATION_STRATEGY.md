# API Integration Strategy & Best Practices

## Overview

This document outlines the recommended API integration architecture for FleetCopilots, addressing the current gaps and providing a scalable, maintainable solution.

## Current Issues

### 🚨 Critical Problems Identified

1. **No Real API Client**: Only mock implementations in auth-store
2. **Missing Error Handling**: No global error interceptors
3. **No Token Management**: Auth tokens not properly handled
4. **No Request Queuing**: No handling for rate limits
5. **Missing Type Safety**: No generated types from backend
6. **No Offline Support**: No caching strategy for offline mode

## Recommended Architecture

### Layer Structure

```
Application Layer (React Components)
    ↓
Custom Hooks Layer (TanStack Query)
    ↓
API Service Layer (Business Logic)
    ↓
HTTP Client Layer (Axios/Fetch)
    ↓
Network Layer (Interceptors/Middleware)
```

## 1. HTTP Client Configuration

### Base Client Setup

```typescript
// lib/api/http-client.ts
import axios, { AxiosInstance, AxiosError } from 'axios'

class HttpClient {
  private client: AxiosInstance
  private refreshPromise: Promise<string> | null = null

  constructor() {
    this.client = axios.create({
      baseURL: process.env.NEXT_PUBLIC_API_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      }
    })

    this.setupInterceptors()
  }

  private setupInterceptors() {
    // Request interceptor
    this.client.interceptors.request.use(
      async (config) => {
        const token = await this.getAccessToken()
        if (token) {
          config.headers.Authorization = `Bearer ${token}`
        }
        return config
      },
      (error) => Promise.reject(error)
    )

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        if (error.response?.status === 401) {
          return this.handleTokenRefresh(error)
        }
        return Promise.reject(this.transformError(error))
      }
    )
  }

  private async handleTokenRefresh(originalError: AxiosError) {
    if (!this.refreshPromise) {
      this.refreshPromise = this.refreshAccessToken()
    }

    try {
      await this.refreshPromise
      return this.client.request(originalError.config!)
    } catch {
      // Redirect to login
      window.location.href = '/auth/login'
      return Promise.reject(originalError)
    } finally {
      this.refreshPromise = null
    }
  }
}
```

## 2. API Service Layer

### Service Pattern Implementation

```typescript
// lib/api/services/fleet.service.ts
export class FleetService {
  constructor(private http: HttpClient) {}

  async getVehicles(params?: VehicleQueryParams): Promise<PaginatedResponse<Vehicle>> {
    const response = await this.http.get('/vehicles', { params })
    return response.data
  }

  async getVehicle(id: string): Promise<Vehicle> {
    const response = await this.http.get(`/vehicles/${id}`)
    return response.data
  }

  async createVehicle(data: CreateVehicleDto): Promise<Vehicle> {
    const response = await this.http.post('/vehicles', data)
    return response.data
  }

  async updateVehicle(id: string, data: UpdateVehicleDto): Promise<Vehicle> {
    const response = await this.http.patch(`/vehicles/${id}`, data)
    return response.data
  }

  async deleteVehicle(id: string): Promise<void> {
    await this.http.delete(`/vehicles/${id}`)
  }

  // Batch operations
  async batchUpdateVehicles(updates: BatchUpdate[]): Promise<BatchResult> {
    const response = await this.http.post('/vehicles/batch', { updates })
    return response.data
  }
}
```

## 3. TanStack Query Integration

### Query Hooks

```typescript
// lib/api/hooks/queries/use-vehicles.ts
import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query'

// Query Keys Factory
export const vehicleKeys = {
  all: ['vehicles'] as const,
  lists: () => [...vehicleKeys.all, 'list'] as const,
  list: (filters: VehicleFilters) => [...vehicleKeys.lists(), filters] as const,
  details: () => [...vehicleKeys.all, 'detail'] as const,
  detail: (id: string) => [...vehicleKeys.details(), id] as const,
}

// List Query with Pagination
export function useVehicles(filters?: VehicleFilters) {
  return useQuery({
    queryKey: vehicleKeys.list(filters || {}),
    queryFn: () => fleetService.getVehicles(filters),
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
  })
}

// Infinite Query for Virtual Scrolling
export function useInfiniteVehicles(filters?: VehicleFilters) {
  return useInfiniteQuery({
    queryKey: ['vehicles', 'infinite', filters],
    queryFn: ({ pageParam = 1 }) => 
      fleetService.getVehicles({ ...filters, page: pageParam }),
    getNextPageParam: (lastPage) => lastPage.nextPage,
    getPreviousPageParam: (firstPage) => firstPage.previousPage,
  })
}

// Detail Query with Prefetch
export function useVehicle(id: string) {
  const queryClient = useQueryClient()
  
  return useQuery({
    queryKey: vehicleKeys.detail(id),
    queryFn: () => fleetService.getVehicle(id),
    initialData: () => {
      // Try to get from list cache first
      const vehicles = queryClient.getQueryData(vehicleKeys.lists())
      return vehicles?.find(v => v.id === id)
    },
  })
}
```

### Mutation Hooks with Optimistic Updates

```typescript
// lib/api/hooks/mutations/use-create-vehicle.ts
export function useCreateVehicle() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateVehicleDto) => fleetService.createVehicle(data),
    
    onMutate: async (newVehicle) => {
      // Cancel in-flight queries
      await queryClient.cancelQueries({ queryKey: vehicleKeys.lists() })
      
      // Snapshot previous value
      const previousVehicles = queryClient.getQueryData(vehicleKeys.lists())
      
      // Optimistically update
      queryClient.setQueryData(vehicleKeys.lists(), (old: Vehicle[]) => [
        ...old,
        { ...newVehicle, id: 'temp-id', status: 'pending' }
      ])
      
      return { previousVehicles }
    },
    
    onError: (err, newVehicle, context) => {
      // Rollback on error
      queryClient.setQueryData(vehicleKeys.lists(), context!.previousVehicles)
      toast.error('Failed to create vehicle')
    },
    
    onSuccess: (data) => {
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: vehicleKeys.lists() })
      toast.success('Vehicle created successfully')
    },
  })
}
```

## 4. Error Handling Strategy

### Global Error Handler

```typescript
// lib/api/error-handler.ts
export class ApiError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public errors?: Record<string, string[]>
  ) {
    super(message)
  }
}

export function handleApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const response = error.response
    
    if (!response) {
      return new ApiError(0, 'Network error. Please check your connection.')
    }
    
    switch (response.status) {
      case 400:
        return new ApiError(400, 'Invalid request', response.data.errors)
      case 401:
        return new ApiError(401, 'Please login to continue')
      case 403:
        return new ApiError(403, 'You don't have permission for this action')
      case 404:
        return new ApiError(404, 'Resource not found')
      case 429:
        return new ApiError(429, 'Too many requests. Please try again later.')
      case 500:
        return new ApiError(500, 'Server error. Please try again later.')
      default:
        return new ApiError(response.status, response.data.message || 'An error occurred')
    }
  }
  
  return new ApiError(500, 'An unexpected error occurred')
}
```

### Error Boundary Component

```typescript
// components/error-boundary.tsx
import { Component, ReactNode } from 'react'
import { ApiError } from '@/lib/api/error-handler'

interface Props {
  children: ReactNode
  fallback?: (error: Error, reset: () => void) => ReactNode
}

interface State {
  hasError: boolean
  error?: Error
}

export class ApiErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error) {
    // Log to error reporting service
    console.error('API Error:', error)
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback(
          this.state.error!,
          () => this.setState({ hasError: false })
        )
      }
      
      return <DefaultErrorFallback error={this.state.error!} />
    }

    return this.props.children
  }
}
```

## 5. Request Queue & Rate Limiting

```typescript
// lib/api/request-queue.ts
class RequestQueue {
  private queue: Array<() => Promise<any>> = []
  private processing = false
  private rateLimiter: RateLimiter

  constructor(maxRequestsPerSecond: number = 10) {
    this.rateLimiter = new RateLimiter(maxRequestsPerSecond)
  }

  async add<T>(request: () => Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      this.queue.push(async () => {
        try {
          await this.rateLimiter.waitForSlot()
          const result = await request()
          resolve(result)
        } catch (error) {
          reject(error)
        }
      })
      
      this.process()
    })
  }

  private async process() {
    if (this.processing || this.queue.length === 0) return
    
    this.processing = true
    
    while (this.queue.length > 0) {
      const request = this.queue.shift()!
      await request()
    }
    
    this.processing = false
  }
}
```

## 6. Offline Support & Caching

```typescript
// lib/api/offline-manager.ts
import { persistQueryClient } from '@tanstack/react-query-persist-client'
import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister'

const persister = createSyncStoragePersister({
  storage: window.localStorage,
  key: 'fleet-copilots-cache',
})

export function setupOfflineSupport(queryClient: QueryClient) {
  persistQueryClient({
    queryClient,
    persister,
    maxAge: 1000 * 60 * 60 * 24, // 24 hours
  })

  // Listen for online/offline events
  window.addEventListener('online', () => {
    queryClient.invalidateQueries()
    toast.success('Back online - syncing data...')
  })

  window.addEventListener('offline', () => {
    toast.warning('You are offline - some features may be limited')
  })
}

// Mark queries as offline-capable
export const offlineConfig = {
  staleTime: Infinity,
  gcTime: 1000 * 60 * 60 * 24 * 7, // 7 days
  networkMode: 'offlineFirst' as const,
}
```

## 7. Type Safety with Code Generation

### Backend Integration

```typescript
// scripts/generate-types.ts
import { generateApi } from 'swagger-typescript-api'

generateApi({
  url: 'http://localhost:8080/v3/api-docs',
  output: './lib/api/generated',
  generateClient: true,
  generateRouteTypes: true,
  generateResponses: true,
  extractRequestParams: true,
  extractRequestBody: true,
})
```

### Usage with Generated Types

```typescript
// lib/api/types/index.ts
export type { Vehicle, Driver, Route } from '../generated/api'

// Extend generated types with frontend-specific properties
export interface VehicleWithStatus extends Vehicle {
  isSelected?: boolean
  isLoading?: boolean
}
```

## 8. WebSocket Integration

```typescript
// lib/api/websocket.ts
import { io, Socket } from 'socket.io-client'

class WebSocketManager {
  private socket: Socket | null = null
  private subscribers = new Map<string, Set<Function>>()

  connect(token: string) {
    this.socket = io(process.env.NEXT_PUBLIC_WS_URL!, {
      auth: { token },
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 5,
    })

    this.socket.on('connect', () => {
      console.log('WebSocket connected')
    })

    this.socket.on('vehicle:update', (data) => {
      this.notify('vehicle:update', data)
    })
  }

  subscribe(event: string, callback: Function) {
    if (!this.subscribers.has(event)) {
      this.subscribers.set(event, new Set())
    }
    this.subscribers.get(event)!.add(callback)
  }

  unsubscribe(event: string, callback: Function) {
    this.subscribers.get(event)?.delete(callback)
  }

  private notify(event: string, data: any) {
    this.subscribers.get(event)?.forEach(callback => callback(data))
  }
}
```

## 9. Performance Optimizations

### Request Deduplication

```typescript
// lib/api/deduplicator.ts
class RequestDeduplicator {
  private pending = new Map<string, Promise<any>>()

  async dedupe<T>(key: string, request: () => Promise<T>): Promise<T> {
    if (this.pending.has(key)) {
      return this.pending.get(key)!
    }

    const promise = request().finally(() => {
      this.pending.delete(key)
    })

    this.pending.set(key, promise)
    return promise
  }
}
```

### Batch Requests

```typescript
// lib/api/batch-processor.ts
class BatchProcessor {
  private batch: Map<string, any[]> = new Map()
  private timer: NodeJS.Timeout | null = null

  add(endpoint: string, item: any) {
    if (!this.batch.has(endpoint)) {
      this.batch.set(endpoint, [])
    }
    this.batch.get(endpoint)!.push(item)
    
    this.scheduleBatch()
  }

  private scheduleBatch() {
    if (this.timer) return
    
    this.timer = setTimeout(() => {
      this.processBatch()
      this.timer = null
    }, 100) // Batch window of 100ms
  }

  private async processBatch() {
    for (const [endpoint, items] of this.batch) {
      await this.sendBatch(endpoint, items)
    }
    this.batch.clear()
  }
}
```

## 10. Testing Strategy

### API Mock Setup

```typescript
// __mocks__/api.ts
import { setupWorker } from 'msw/browser'
import { handlers } from './handlers'

export const worker = setupWorker(...handlers)

// Start worker in development
if (process.env.NODE_ENV === 'development') {
  worker.start({
    onUnhandledRequest: 'bypass',
  })
}
```

### Integration Tests

```typescript
// __tests__/api/fleet.test.ts
describe('Fleet API', () => {
  it('should fetch vehicles with proper caching', async () => {
    const { result, waitFor } = renderHook(() => useVehicles(), {
      wrapper: QueryClientProvider,
    })

    await waitFor(() => result.current.isSuccess)
    
    expect(result.current.data).toHaveLength(10)
    expect(queryClient.getQueryState(['vehicles'])?.dataUpdateCount).toBe(1)
  })
})
```

## Implementation Checklist

### Phase 1: Core Setup ✅
- [ ] Setup HTTP client with interceptors
- [ ] Implement token management
- [ ] Create base API service class
- [ ] Setup error handling

### Phase 2: Integration 🔄
- [ ] Create service layer for each domain
- [ ] Implement TanStack Query hooks
- [ ] Add optimistic updates
- [ ] Setup request queuing

### Phase 3: Enhancement 📈
- [ ] Add WebSocket support
- [ ] Implement offline caching
- [ ] Setup type generation
- [ ] Add request deduplication

### Phase 4: Testing & Monitoring 🧪
- [ ] Create comprehensive tests
- [ ] Add performance monitoring
- [ ] Implement error tracking
- [ ] Setup API analytics

## Conclusion

This API integration strategy provides a robust, scalable foundation for the FleetCopilots application. It addresses all identified gaps while maintaining flexibility for future enhancements.

**Key Benefits**:
- Type-safe API calls
- Automatic retry and error handling
- Optimistic UI updates
- Offline support
- WebSocket real-time updates
- Performance optimizations

**Next Steps**:
1. Implement base HTTP client
2. Create service layer for authentication
3. Setup TanStack Query provider
4. Add error boundaries to UI
