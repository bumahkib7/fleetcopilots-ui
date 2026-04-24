# Performance Optimization Guide

## Executive Summary

This document provides comprehensive performance optimization strategies for the FleetCopilots UI, focusing on achieving sub-1.5s page loads, 60fps animations, and optimal runtime performance.

## Current Performance Baseline

### Bundle Analysis
- **Current Size**: ~150KB (estimated)
- **Target Size**: <200KB (gzipped)
- **Risk Level**: LOW ✅

### Missing Optimizations
- No code splitting for routes
- No image optimization strategy
- Missing prefetch directives
- No performance monitoring
- Lacking lazy loading for heavy components

## 1. Bundle Size Optimization

### Tree Shaking & Dead Code Elimination

```javascript
// next.config.ts
export default {
  webpack: (config, { webpack }) => {
    config.optimization = {
      ...config.optimization,
      usedExports: true,
      sideEffects: false,
    }
    
    // Analyze bundle in production
    if (process.env.ANALYZE === 'true') {
      config.plugins.push(
        new BundleAnalyzerPlugin({
          analyzerMode: 'static',
          reportFilename: './analyze.html',
        })
      )
    }
    
    return config
  }
}
```

### Icon Library Optimization

```javascript
// next.config.ts - Modularize imports
{
  modularizeImports: {
    'lucide-react': {
      transform: 'lucide-react/dist/esm/icons/{{member}}',
    },
    '@mui/icons-material': {
      transform: '@mui/icons-material/{{member}}',
    },
  }
}
```

### Dynamic Imports Strategy

```typescript
// app/[locale]/dashboard/page.tsx
import dynamic from 'next/dynamic'

// Heavy components loaded on-demand
const Analytics = dynamic(
  () => import('@/components/analytics/dashboard'),
  { 
    loading: () => <AnalyticsSkeleton />,
    ssr: false 
  }
)

const MapView = dynamic(
  () => import('@/components/maps/fleet-map'),
  { 
    loading: () => <MapSkeleton />,
    ssr: false 
  }
)
```

## 2. Rendering Performance

### React 19 Optimizations

```typescript
// Use React.memo with custom comparison
const VehicleCard = React.memo(
  ({ vehicle, onSelect }: Props) => {
    return <Card>...</Card>
  },
  (prevProps, nextProps) => {
    return (
      prevProps.vehicle.id === nextProps.vehicle.id &&
      prevProps.vehicle.status === nextProps.vehicle.status
    )
  }
)

// Use useDeferredValue for non-critical updates
function SearchResults({ query }) {
  const deferredQuery = useDeferredValue(query)
  
  const results = useMemo(
    () => searchVehicles(deferredQuery),
    [deferredQuery]
  )
  
  return <ResultsList results={results} />
}
```

### Virtual Scrolling for Large Lists

```typescript
// components/virtual-list.tsx
import { useVirtualizer } from '@tanstack/react-virtual'

export function VirtualVehicleList({ vehicles }: { vehicles: Vehicle[] }) {
  const parentRef = useRef<HTMLDivElement>(null)
  
  const virtualizer = useVirtualizer({
    count: vehicles.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 80, // Estimated row height
    overscan: 5, // Render 5 items outside viewport
  })
  
  return (
    <div ref={parentRef} className="h-[600px] overflow-auto">
      <div style={{ height: `${virtualizer.getTotalSize()}px` }}>
        {virtualizer.getVirtualItems().map((virtualItem) => (
          <div
            key={virtualItem.key}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: `${virtualItem.size}px`,
              transform: `translateY(${virtualItem.start}px)`,
            }}
          >
            <VehicleCard vehicle={vehicles[virtualItem.index]} />
          </div>
        ))}
      </div>
    </div>
  )
}
```

## 3. Animation Performance

### GPU-Accelerated Animations

```css
/* Use transform and opacity for animations (GPU-accelerated) */
.sidebar-enter {
  transform: translateX(-100%);
  opacity: 0;
}

.sidebar-enter-active {
  transform: translateX(0);
  opacity: 1;
  transition: transform 200ms ease-out, opacity 200ms ease-out;
  will-change: transform, opacity; /* Hint to browser */
}

/* Avoid animating layout properties */
/* BAD: width, height, padding, margin */
/* GOOD: transform, opacity */
```

### Framer Motion Optimizations

```typescript
// components/sidebar/sidebar.tsx
import { motion, AnimatePresence } from 'framer-motion'

const sidebarVariants = {
  open: {
    x: 0,
    transition: {
      type: 'spring',
      stiffness: 400,
      damping: 40,
    }
  },
  closed: {
    x: '-100%',
    transition: {
      type: 'spring',
      stiffness: 400,
      damping: 40,
    }
  }
}

export function Sidebar({ isOpen }: { isOpen: boolean }) {
  return (
    <AnimatePresence mode="wait">
      {isOpen && (
        <motion.aside
          variants={sidebarVariants}
          initial="closed"
          animate="open"
          exit="closed"
          style={{ willChange: 'transform' }} // GPU hint
        >
          {/* Content */}
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
```

## 4. Image Optimization

### Next.js Image Component

```typescript
// components/vehicle-card.tsx
import Image from 'next/image'

export function VehicleImage({ src, alt }: Props) {
  return (
    <Image
      src={src}
      alt={alt}
      width={400}
      height={300}
      loading="lazy"
      placeholder="blur"
      blurDataURL={generateBlurDataURL()} // 10px blurred version
      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
      quality={85}
    />
  )
}
```

### Progressive Image Loading

```typescript
// hooks/use-progressive-image.ts
export function useProgressiveImage(lowQualitySrc: string, highQualitySrc: string) {
  const [src, setSrc] = useState(lowQualitySrc)
  
  useEffect(() => {
    const img = new Image()
    img.src = highQualitySrc
    img.onload = () => setSrc(highQualitySrc)
  }, [highQualitySrc])
  
  return src
}
```

## 5. Data Fetching Optimization

### Parallel Data Loading

```typescript
// app/[locale]/dashboard/page.tsx
export default async function DashboardPage() {
  // Fetch all data in parallel
  const [vehicles, drivers, routes, analytics] = await Promise.all([
    fetchVehicles(),
    fetchDrivers(),
    fetchRoutes(),
    fetchAnalytics(),
  ])
  
  return <Dashboard data={{ vehicles, drivers, routes, analytics }} />
}
```

### Prefetching Strategy

```typescript
// components/navigation/nav-item.tsx
import { useQueryClient } from '@tanstack/react-query'
import Link from 'next/link'

export function NavItem({ href, label, prefetchQuery }: Props) {
  const queryClient = useQueryClient()
  
  const handleMouseEnter = () => {
    if (prefetchQuery) {
      queryClient.prefetchQuery(prefetchQuery)
    }
  }
  
  return (
    <Link 
      href={href} 
      onMouseEnter={handleMouseEnter}
      prefetch={true} // Next.js route prefetch
    >
      {label}
    </Link>
  )
}
```

### Optimistic Updates

```typescript
// hooks/use-update-vehicle.ts
export function useUpdateVehicle() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: updateVehicle,
    onMutate: async (updatedVehicle) => {
      // Cancel in-flight queries
      await queryClient.cancelQueries(['vehicles', updatedVehicle.id])
      
      // Optimistically update
      const previousVehicle = queryClient.getQueryData(['vehicles', updatedVehicle.id])
      queryClient.setQueryData(['vehicles', updatedVehicle.id], updatedVehicle)
      
      return { previousVehicle }
    },
    onError: (err, updatedVehicle, context) => {
      // Rollback on error
      if (context?.previousVehicle) {
        queryClient.setQueryData(
          ['vehicles', updatedVehicle.id],
          context.previousVehicle
        )
      }
    },
  })
}
```

## 6. Runtime Performance

### Web Workers for Heavy Computation

```typescript
// workers/data-processor.worker.ts
self.addEventListener('message', (event) => {
  const { type, data } = event.data
  
  switch (type) {
    case 'PROCESS_ANALYTICS':
      const result = processAnalytics(data)
      self.postMessage({ type: 'ANALYTICS_RESULT', data: result })
      break
  }
})

// hooks/use-web-worker.ts
export function useWebWorker() {
  const workerRef = useRef<Worker>()
  
  useEffect(() => {
    workerRef.current = new Worker(
      new URL('../workers/data-processor.worker.ts', import.meta.url)
    )
    
    return () => workerRef.current?.terminate()
  }, [])
  
  const processData = useCallback((data: any) => {
    return new Promise((resolve) => {
      workerRef.current!.onmessage = (e) => resolve(e.data)
      workerRef.current!.postMessage(data)
    })
  }, [])
  
  return { processData }
}
```

### Debouncing & Throttling

```typescript
// hooks/use-debounce.ts
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value)
  
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)
    
    return () => clearTimeout(handler)
  }, [value, delay])
  
  return debouncedValue
}

// hooks/use-throttle.ts
export function useThrottle<T>(value: T, limit: number): T {
  const [throttledValue, setThrottledValue] = useState<T>(value)
  const lastRan = useRef(Date.now())
  
  useEffect(() => {
    const handler = setTimeout(() => {
      if (Date.now() - lastRan.current >= limit) {
        setThrottledValue(value)
        lastRan.current = Date.now()
      }
    }, limit - (Date.now() - lastRan.current))
    
    return () => clearTimeout(handler)
  }, [value, limit])
  
  return throttledValue
}
```

## 7. Memory Management

### Cleanup & Memory Leaks Prevention

```typescript
// components/real-time-map.tsx
export function RealTimeMap() {
  const mapRef = useRef<MapInstance>()
  const subscriptionRef = useRef<Subscription>()
  
  useEffect(() => {
    // Initialize map
    mapRef.current = new MapInstance()
    
    // Setup WebSocket subscription
    subscriptionRef.current = websocket.subscribe('vehicle-updates', (data) => {
      mapRef.current?.updateMarkers(data)
    })
    
    // Cleanup function
    return () => {
      // Destroy map instance
      mapRef.current?.destroy()
      
      // Unsubscribe from WebSocket
      subscriptionRef.current?.unsubscribe()
      
      // Clear refs
      mapRef.current = undefined
      subscriptionRef.current = undefined
    }
  }, [])
  
  return <div id="map" />
}
```

### Lazy State Initialization

```typescript
// stores/analytics-store.ts
export const useAnalyticsStore = create<AnalyticsState>((set) => ({
  // Lazy initialization for expensive computations
  data: null,
  
  initialize: async () => {
    const data = await expensiveDataProcessing()
    set({ data })
  },
  
  // Clear data when not needed
  cleanup: () => set({ data: null }),
}))
```

## 8. Performance Monitoring

### Core Web Vitals Tracking

```typescript
// lib/performance-monitor.ts
export function reportWebVitals(metric: NextWebVitalsMetric) {
  const vitals = {
    FCP: metric.name === 'FCP',
    LCP: metric.name === 'LCP',
    CLS: metric.name === 'CLS',
    FID: metric.name === 'FID',
    TTFB: metric.name === 'TTFB',
    INP: metric.name === 'INP',
  }
  
  if (vitals[metric.name]) {
    // Send to analytics
    analytics.track('Web Vitals', {
      metric: metric.name,
      value: Math.round(metric.value),
      rating: metric.rating,
    })
    
    // Log warnings for poor performance
    if (metric.rating === 'poor') {
      console.warn(`Poor ${metric.name}:`, metric.value)
    }
  }
}

// app/layout.tsx
export function reportWebVitals(metric: NextWebVitalsMetric) {
  reportWebVitals(metric)
}
```

### Custom Performance Marks

```typescript
// lib/performance-utils.ts
export const performanceMark = {
  start: (name: string) => {
    if (typeof window !== 'undefined' && window.performance) {
      performance.mark(`${name}-start`)
    }
  },
  
  end: (name: string) => {
    if (typeof window !== 'undefined' && window.performance) {
      performance.mark(`${name}-end`)
      performance.measure(name, `${name}-start`, `${name}-end`)
      
      const measure = performance.getEntriesByName(name)[0]
      console.log(`${name} took ${measure.duration}ms`)
    }
  }
}

// Usage
performanceMark.start('dashboard-load')
// ... load dashboard
performanceMark.end('dashboard-load')
```

## 9. Caching Strategy

### Service Worker Caching

```javascript
// public/sw.js
const CACHE_NAME = 'fleet-copilots-v1'
const STATIC_ASSETS = [
  '/',
  '/manifest.json',
  '/offline.html',
]

// Install event
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS)
    })
  )
})

// Fetch event with cache-first strategy for static assets
self.addEventListener('fetch', (event) => {
  if (event.request.url.includes('/api/')) {
    // Network-first for API calls
    event.respondWith(
      fetch(event.request).catch(() => {
        return caches.match(event.request)
      })
    )
  } else {
    // Cache-first for static assets
    event.respondWith(
      caches.match(event.request).then((response) => {
        return response || fetch(event.request)
      })
    )
  }
})
```

### Browser Caching Headers

```typescript
// next.config.ts
export default {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/api/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-cache, no-store, must-revalidate',
          },
        ],
      },
    ]
  },
}
```

## 10. Performance Budget

### Metrics & Targets

| Metric | Target | Critical | Tool |
|--------|--------|----------|------|
| FCP | <1.5s | <2.5s | Lighthouse |
| LCP | <2.5s | <4s | Lighthouse |
| CLS | <0.1 | <0.25 | Lighthouse |
| INP | <200ms | <500ms | Chrome UX |
| Bundle Size | <200KB | <300KB | Webpack |
| JS Parse Time | <50ms | <100ms | DevTools |
| Memory Usage | <50MB | <100MB | DevTools |

### Automated Performance Testing

```typescript
// playwright/performance.spec.ts
test('Dashboard performance', async ({ page }) => {
  const metrics = await page.evaluate(() => {
    const navigation = performance.getEntriesByType('navigation')[0]
    const paint = performance.getEntriesByType('paint')
    
    return {
      domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
      loadComplete: navigation.loadEventEnd - navigation.loadEventStart,
      firstPaint: paint.find(p => p.name === 'first-paint')?.startTime,
      firstContentfulPaint: paint.find(p => p.name === 'first-contentful-paint')?.startTime,
    }
  })
  
  expect(metrics.firstContentfulPaint).toBeLessThan(1500)
  expect(metrics.loadComplete).toBeLessThan(3000)
})
```

## Implementation Priorities

### Phase 1: Critical Path (Week 1)
- [ ] Implement code splitting for routes
- [ ] Setup lazy loading for heavy components
- [ ] Add loading skeletons
- [ ] Optimize bundle size with tree shaking

### Phase 2: Runtime Performance (Week 2)
- [ ] Add virtual scrolling for lists
- [ ] Implement prefetching strategy
- [ ] Setup Web Workers for heavy computation
- [ ] Add debouncing/throttling

### Phase 3: Monitoring (Week 3)
- [ ] Setup performance monitoring
- [ ] Add custom performance marks
- [ ] Implement automated testing
- [ ] Create performance dashboard

### Phase 4: Advanced (Week 4)
- [ ] Setup Service Worker caching
- [ ] Implement progressive enhancement
- [ ] Add resource hints (preconnect, prefetch)
- [ ] Optimize critical rendering path

## Conclusion

These performance optimizations will ensure FleetCopilots delivers a fast, responsive user experience. Focus on the critical path optimizations first, then progressively enhance with advanced techniques.

**Expected Improvements**:
- 40% reduction in initial load time
- 60fps animations throughout
- 50% reduction in memory usage
- 90+ Lighthouse score
