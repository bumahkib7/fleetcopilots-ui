# Security Considerations for FleetCopilots

## Executive Summary

This document outlines critical security considerations for the FleetCopilots application, focusing on authentication, API security, data protection, and compliance requirements for fleet management systems.

## Current Security Gaps 🚨

### Critical Issues
1. **Tokens in localStorage**: Auth tokens stored in localStorage (XSS vulnerable)
2. **No CSRF Protection**: Missing CSRF tokens for state-changing operations
3. **No Rate Limiting**: Client-side rate limiting not implemented
4. **Mock Authentication**: Using placeholder auth without real validation
5. **Missing CSP Headers**: No Content Security Policy configured
6. **No Input Sanitization**: Direct rendering of user input
7. **Unencrypted Storage**: Sensitive data in browser storage

## 1. Authentication & Authorization

### Token Management Strategy

#### ❌ CURRENT (INSECURE)
```typescript
// stores/auth-store.ts
// Tokens stored in localStorage - vulnerable to XSS
persist((state) => ({
  user: state.user,
  isAuthenticated: state.isAuthenticated,
}))
```

#### ✅ RECOMMENDED (SECURE)
```typescript
// lib/auth/token-manager.ts
export class SecureTokenManager {
  private accessToken: string | null = null // Memory only
  private tokenExpiry: number = 0
  
  // Access token stored in memory
  setAccessToken(token: string, expiresIn: number) {
    this.accessToken = token
    this.tokenExpiry = Date.now() + (expiresIn * 1000)
  }
  
  getAccessToken(): string | null {
    if (Date.now() >= this.tokenExpiry) {
      this.accessToken = null
      return null
    }
    return this.accessToken
  }
  
  // Refresh token in httpOnly cookie
  async refreshAccessToken(): Promise<string> {
    const response = await fetch('/api/auth/refresh', {
      method: 'POST',
      credentials: 'include', // Include httpOnly cookies
    })
    
    if (!response.ok) {
      throw new Error('Token refresh failed')
    }
    
    const { accessToken, expiresIn } = await response.json()
    this.setAccessToken(accessToken, expiresIn)
    return accessToken
  }
  
  clearTokens() {
    this.accessToken = null
    this.tokenExpiry = 0
    // Clear httpOnly cookie via API
    fetch('/api/auth/logout', { 
      method: 'POST',
      credentials: 'include' 
    })
  }
}
```

### Secure Session Management

```typescript
// middleware.ts
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { verifyJWT } from '@/lib/auth/jwt'

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname
  
  // Public paths that don't require authentication
  const isPublicPath = path.startsWith('/auth') || path === '/'
  
  if (!isPublicPath) {
    const token = request.cookies.get('refresh-token')?.value
    
    if (!token) {
      return NextResponse.redirect(new URL('/auth/login', request.url))
    }
    
    try {
      const decoded = await verifyJWT(token)
      
      // Check token expiry
      if (decoded.exp * 1000 < Date.now()) {
        return NextResponse.redirect(new URL('/auth/login', request.url))
      }
      
      // Add user context to headers
      const response = NextResponse.next()
      response.headers.set('x-user-id', decoded.userId)
      response.headers.set('x-user-role', decoded.role)
      
      return response
    } catch (error) {
      return NextResponse.redirect(new URL('/auth/login', request.url))
    }
  }
  
  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|public).*)',
  ],
}
```

### Role-Based Access Control (RBAC)

```typescript
// lib/auth/rbac.ts
export enum Role {
  SUPER_ADMIN = 'super_admin',
  FLEET_MANAGER = 'fleet_manager',
  DISPATCHER = 'dispatcher',
  DRIVER = 'driver',
  VIEWER = 'viewer',
}

export const permissions = {
  [Role.SUPER_ADMIN]: ['*'],
  [Role.FLEET_MANAGER]: [
    'vehicles:*',
    'drivers:*',
    'routes:*',
    'analytics:read',
    'reports:*',
  ],
  [Role.DISPATCHER]: [
    'vehicles:read',
    'drivers:read',
    'routes:*',
    'tracking:*',
  ],
  [Role.DRIVER]: [
    'vehicles:read:assigned',
    'routes:read:assigned',
    'tracking:update:own',
  ],
  [Role.VIEWER]: [
    '*:read',
  ],
}

export function hasPermission(
  userRole: Role,
  action: string,
  resource?: string
): boolean {
  const userPermissions = permissions[userRole] || []
  
  if (userPermissions.includes('*')) return true
  
  const permission = resource ? `${resource}:${action}` : action
  
  return userPermissions.some(p => {
    const regex = p.replace('*', '.*')
    return new RegExp(`^${regex}$`).test(permission)
  })
}

// Hook for component-level authorization
export function usePermission(action: string, resource?: string) {
  const { user } = useAuthStore()
  
  if (!user) return false
  
  return hasPermission(user.role, action, resource)
}
```

## 2. API Security

### Request Signing

```typescript
// lib/api/request-signer.ts
import crypto from 'crypto'

export class RequestSigner {
  private readonly secret: string
  
  constructor(secret: string) {
    this.secret = secret
  }
  
  sign(request: RequestConfig): RequestConfig {
    const timestamp = Date.now()
    const nonce = crypto.randomBytes(16).toString('hex')
    
    const payload = `${request.method}:${request.url}:${timestamp}:${nonce}`
    const signature = crypto
      .createHmac('sha256', this.secret)
      .update(payload)
      .digest('hex')
    
    return {
      ...request,
      headers: {
        ...request.headers,
        'X-Signature': signature,
        'X-Timestamp': timestamp.toString(),
        'X-Nonce': nonce,
      },
    }
  }
  
  verify(request: Request): boolean {
    const signature = request.headers.get('X-Signature')
    const timestamp = request.headers.get('X-Timestamp')
    const nonce = request.headers.get('X-Nonce')
    
    if (!signature || !timestamp || !nonce) return false
    
    // Check timestamp is within 5 minutes
    const requestTime = parseInt(timestamp)
    if (Math.abs(Date.now() - requestTime) > 5 * 60 * 1000) {
      return false
    }
    
    // Verify signature
    const payload = `${request.method}:${request.url}:${timestamp}:${nonce}`
    const expectedSignature = crypto
      .createHmac('sha256', this.secret)
      .update(payload)
      .digest('hex')
    
    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    )
  }
}
```

### CSRF Protection

```typescript
// lib/security/csrf.ts
export class CSRFProtection {
  private tokens = new Map<string, { token: string; expires: number }>()
  
  generateToken(sessionId: string): string {
    const token = crypto.randomBytes(32).toString('hex')
    const expires = Date.now() + (15 * 60 * 1000) // 15 minutes
    
    this.tokens.set(sessionId, { token, expires })
    return token
  }
  
  verifyToken(sessionId: string, token: string): boolean {
    const stored = this.tokens.get(sessionId)
    
    if (!stored) return false
    if (Date.now() > stored.expires) {
      this.tokens.delete(sessionId)
      return false
    }
    
    return crypto.timingSafeEqual(
      Buffer.from(token),
      Buffer.from(stored.token)
    )
  }
}

// Hook for forms
export function useCSRFToken() {
  const [token, setToken] = useState<string>('')
  
  useEffect(() => {
    fetch('/api/csrf-token')
      .then(res => res.json())
      .then(data => setToken(data.token))
  }, [])
  
  return token
}
```

### Rate Limiting

```typescript
// lib/security/rate-limiter.ts
export class RateLimiter {
  private requests = new Map<string, number[]>()
  private readonly windowMs: number
  private readonly maxRequests: number
  
  constructor(windowMs = 60000, maxRequests = 100) {
    this.windowMs = windowMs
    this.maxRequests = maxRequests
  }
  
  isAllowed(identifier: string): boolean {
    const now = Date.now()
    const requests = this.requests.get(identifier) || []
    
    // Remove old requests outside window
    const validRequests = requests.filter(
      time => now - time < this.windowMs
    )
    
    if (validRequests.length >= this.maxRequests) {
      return false
    }
    
    validRequests.push(now)
    this.requests.set(identifier, validRequests)
    
    return true
  }
  
  reset(identifier: string) {
    this.requests.delete(identifier)
  }
}

// Client-side implementation
const rateLimiter = new RateLimiter(60000, 100)

export function rateLimitedFetch(url: string, options?: RequestInit) {
  const identifier = `${options?.method || 'GET'}:${url}`
  
  if (!rateLimiter.isAllowed(identifier)) {
    throw new Error('Rate limit exceeded. Please try again later.')
  }
  
  return fetch(url, options)
}
```

## 3. Input Validation & Sanitization

### Zod Schema Validation

```typescript
// lib/validations/vehicle.ts
import { z } from 'zod'
import DOMPurify from 'isomorphic-dompurify'

// Custom sanitization refinements
const sanitizedString = z.string().transform(val => 
  DOMPurify.sanitize(val, { ALLOWED_TAGS: [] })
)

export const vehicleSchema = z.object({
  licensePlate: z.string()
    .regex(/^[A-Z0-9-]+$/, 'Invalid license plate format')
    .max(10),
  
  make: sanitizedString
    .min(2, 'Make must be at least 2 characters')
    .max(50),
  
  model: sanitizedString
    .min(2, 'Model must be at least 2 characters')
    .max(50),
  
  year: z.number()
    .min(1900)
    .max(new Date().getFullYear() + 1),
  
  vin: z.string()
    .regex(/^[A-HJ-NPR-Z0-9]{17}$/, 'Invalid VIN format'),
  
  mileage: z.number()
    .min(0)
    .max(9999999),
  
  notes: sanitizedString
    .max(500)
    .optional(),
})

// SQL Injection Prevention
export const searchSchema = z.object({
  query: z.string()
    .max(100)
    .transform(val => val.replace(/[;'"\\]/g, '')), // Remove SQL meta-characters
  
  sortBy: z.enum(['name', 'date', 'status']),
  
  limit: z.number()
    .min(1)
    .max(100)
    .default(20),
})
```

### XSS Prevention

```typescript
// components/safe-html.tsx
import DOMPurify from 'isomorphic-dompurify'

interface SafeHTMLProps {
  html: string
  allowedTags?: string[]
  allowedAttributes?: string[]
}

export function SafeHTML({ 
  html, 
  allowedTags = ['b', 'i', 'em', 'strong', 'a'],
  allowedAttributes = ['href', 'target', 'rel']
}: SafeHTMLProps) {
  const cleanHTML = DOMPurify.sanitize(html, {
    ALLOWED_TAGS: allowedTags,
    ALLOWED_ATTR: allowedAttributes,
    ALLOW_DATA_ATTR: false,
    USE_PROFILES: { html: true },
  })
  
  return (
    <div 
      dangerouslySetInnerHTML={{ __html: cleanHTML }}
      data-sanitized="true"
    />
  )
}
```

## 4. Data Protection

### Encryption at Rest

```typescript
// lib/security/encryption.ts
import { createCipheriv, createDecipheriv, randomBytes, scrypt } from 'crypto'
import { promisify } from 'util'

const scryptAsync = promisify(scrypt)

export class DataEncryption {
  private readonly algorithm = 'aes-256-gcm'
  private key: Buffer | null = null
  
  async initialize(password: string, salt: string) {
    this.key = (await scryptAsync(password, salt, 32)) as Buffer
  }
  
  async encrypt(text: string): Promise<string> {
    if (!this.key) throw new Error('Encryption not initialized')
    
    const iv = randomBytes(16)
    const cipher = createCipheriv(this.algorithm, this.key, iv)
    
    let encrypted = cipher.update(text, 'utf8', 'hex')
    encrypted += cipher.final('hex')
    
    const authTag = cipher.getAuthTag()
    
    return iv.toString('hex') + ':' + authTag.toString('hex') + ':' + encrypted
  }
  
  async decrypt(encryptedData: string): Promise<string> {
    if (!this.key) throw new Error('Encryption not initialized')
    
    const parts = encryptedData.split(':')
    const iv = Buffer.from(parts[0], 'hex')
    const authTag = Buffer.from(parts[1], 'hex')
    const encrypted = parts[2]
    
    const decipher = createDecipheriv(this.algorithm, this.key, iv)
    decipher.setAuthTag(authTag)
    
    let decrypted = decipher.update(encrypted, 'hex', 'utf8')
    decrypted += decipher.final('utf8')
    
    return decrypted
  }
}

// Usage for sensitive data
const encryption = new DataEncryption()
await encryption.initialize(process.env.ENCRYPTION_KEY!, process.env.ENCRYPTION_SALT!)

// Encrypt sensitive data before storing
const encryptedSSN = await encryption.encrypt(driver.ssn)
```

### PII Handling

```typescript
// lib/security/pii-manager.ts
export class PIIManager {
  // Fields that contain PII
  private readonly piiFields = [
    'ssn', 'driverLicense', 'email', 'phone',
    'address', 'bankAccount', 'creditCard'
  ]
  
  // Mask PII for display
  maskPII(value: string, type: string): string {
    switch (type) {
      case 'ssn':
        return `***-**-${value.slice(-4)}`
      case 'email':
        const [name, domain] = value.split('@')
        return `${name[0]}***@${domain}`
      case 'phone':
        return `***-***-${value.slice(-4)}`
      case 'creditCard':
        return `****-****-****-${value.slice(-4)}`
      default:
        return '***'
    }
  }
  
  // Remove PII from objects before logging
  sanitizeForLogging(obj: any): any {
    const sanitized = { ...obj }
    
    for (const field of this.piiFields) {
      if (field in sanitized) {
        sanitized[field] = '[REDACTED]'
      }
    }
    
    return sanitized
  }
  
  // Check if user has permission to view PII
  canViewPII(user: User, dataOwner: string): boolean {
    if (user.role === Role.SUPER_ADMIN) return true
    if (user.role === Role.FLEET_MANAGER) return true
    if (user.id === dataOwner) return true
    return false
  }
}
```

## 5. Security Headers

### Next.js Security Configuration

```typescript
// next.config.ts
const securityHeaders = [
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'on'
  },
  {
    key: 'X-XSS-Protection',
    value: '1; mode=block'
  },
  {
    key: 'X-Frame-Options',
    value: 'SAMEORIGIN'
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff'
  },
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin'
  },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(self), interest-cohort=()'
  },
  {
    key: 'Content-Security-Policy',
    value: ContentSecurityPolicy.replace(/\s{2,}/g, ' ').trim()
  }
]

const ContentSecurityPolicy = `
  default-src 'self';
  script-src 'self' 'unsafe-eval' 'unsafe-inline' https://cdn.jsdelivr.net;
  style-src 'self' 'unsafe-inline';
  img-src 'self' blob: data: https:;
  font-src 'self' data:;
  connect-src 'self' https://api.fleetcopilots.com wss://ws.fleetcopilots.com;
  media-src 'none';
  object-src 'none';
  frame-src 'self';
  frame-ancestors 'none';
  base-uri 'self';
  form-action 'self';
  manifest-src 'self';
  upgrade-insecure-requests;
`

export default {
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
    ]
  },
}
```

## 6. Compliance & Regulations

### GDPR Compliance

```typescript
// lib/compliance/gdpr.ts
export class GDPRCompliance {
  // Data retention policies
  private retentionPolicies = {
    logs: 30, // days
    backups: 90,
    userActivity: 365,
    personalData: 1095, // 3 years
  }
  
  // Right to be forgotten
  async deleteUserData(userId: string): Promise<void> {
    // Delete from primary database
    await db.users.delete(userId)
    
    // Delete from all related tables
    await db.vehicles.deleteMany({ driverId: userId })
    await db.routes.deleteMany({ driverId: userId })
    
    // Delete from cache
    await cache.del(`user:${userId}`)
    
    // Queue deletion from backups
    await queue.add('delete-from-backups', { userId })
    
    // Log the deletion
    await auditLog.record({
      action: 'GDPR_DELETE',
      userId,
      timestamp: new Date(),
    })
  }
  
  // Data export for portability
  async exportUserData(userId: string): Promise<object> {
    const userData = await db.users.findById(userId)
    const vehicles = await db.vehicles.findByDriver(userId)
    const routes = await db.routes.findByDriver(userId)
    const activity = await db.activity.findByUser(userId)
    
    return {
      profile: userData,
      vehicles,
      routes,
      activity,
      exportDate: new Date(),
      format: 'JSON',
    }
  }
  
  // Consent management
  async updateConsent(
    userId: string, 
    consents: Record<string, boolean>
  ): Promise<void> {
    await db.consents.upsert({
      userId,
      consents,
      timestamp: new Date(),
      ip: request.ip,
    })
  }
}
```

### Audit Logging

```typescript
// lib/security/audit-logger.ts
export class AuditLogger {
  private queue: AuditEntry[] = []
  private flushInterval: NodeJS.Timeout
  
  constructor() {
    // Batch write logs every 5 seconds
    this.flushInterval = setInterval(() => {
      this.flush()
    }, 5000)
  }
  
  async log(entry: AuditEntry): Promise<void> {
    const sanitized = {
      ...entry,
      timestamp: new Date(),
      sessionId: getSessionId(),
      ip: getClientIP(),
      userAgent: getUserAgent(),
      // Remove sensitive data
      data: this.sanitizeData(entry.data),
    }
    
    this.queue.push(sanitized)
    
    // Immediate flush for critical events
    if (entry.severity === 'critical') {
      await this.flush()
    }
  }
  
  private async flush(): Promise<void> {
    if (this.queue.length === 0) return
    
    const entries = [...this.queue]
    this.queue = []
    
    try {
      // Write to immutable audit log
      await db.auditLogs.insertMany(entries)
      
      // Send critical events to SIEM
      const critical = entries.filter(e => e.severity === 'critical')
      if (critical.length > 0) {
        await siem.send(critical)
      }
    } catch (error) {
      // Re-queue on failure
      this.queue.unshift(...entries)
      console.error('Audit log flush failed:', error)
    }
  }
  
  private sanitizeData(data: any): any {
    // Remove passwords, tokens, etc.
    const sensitive = ['password', 'token', 'secret', 'key', 'ssn']
    const sanitized = { ...data }
    
    for (const key of Object.keys(sanitized)) {
      if (sensitive.some(s => key.toLowerCase().includes(s))) {
        sanitized[key] = '[REDACTED]'
      }
    }
    
    return sanitized
  }
}
```

## 7. Security Testing

### Automated Security Scanning

```typescript
// scripts/security-scan.ts
import { exec } from 'child_process'
import { promisify } from 'util'

const execAsync = promisify(exec)

async function runSecurityScans() {
  const results = []
  
  // Dependency vulnerabilities
  const npmAudit = await execAsync('npm audit --json')
  results.push({
    tool: 'npm-audit',
    output: JSON.parse(npmAudit.stdout)
  })
  
  // OWASP dependency check
  const owaspCheck = await execAsync(
    'dependency-check --project FleetCopilots --scan . --format JSON'
  )
  results.push({
    tool: 'owasp-dependency-check',
    output: JSON.parse(owaspCheck.stdout)
  })
  
  // Static code analysis
  const semgrep = await execAsync(
    'semgrep --config=auto --json --output=semgrep-results.json .'
  )
  
  // Secret scanning
  const trufflehog = await execAsync(
    'trufflehog git file://. --json'
  )
  
  return results
}

// Run as part of CI/CD
runSecurityScans().then(results => {
  const hasVulnerabilities = results.some(r => 
    r.output.vulnerabilities?.length > 0
  )
  
  if (hasVulnerabilities) {
    console.error('Security vulnerabilities detected!')
    process.exit(1)
  }
})
```

## 8. Incident Response

### Security Incident Handler

```typescript
// lib/security/incident-response.ts
export class IncidentResponse {
  async handleSecurityIncident(incident: SecurityIncident): Promise<void> {
    // 1. Immediate containment
    if (incident.type === 'BREACH') {
      await this.lockdownSystem()
    }
    
    // 2. Preserve evidence
    await this.preserveEvidence(incident)
    
    // 3. Notify stakeholders
    await this.notifyStakeholders(incident)
    
    // 4. Begin remediation
    await this.remediate(incident)
    
    // 5. Document everything
    await this.documentIncident(incident)
  }
  
  private async lockdownSystem(): Promise<void> {
    // Revoke all active sessions
    await db.sessions.deleteMany({})
    
    // Force password reset for all users
    await db.users.updateMany({}, { 
      $set: { requirePasswordReset: true }
    })
    
    // Enable read-only mode
    await cache.set('system:readonly', true)
    
    // Alert administrators
    await alerting.send('SYSTEM_LOCKDOWN', {
      timestamp: new Date(),
      reason: 'Security breach detected',
    })
  }
  
  private async preserveEvidence(incident: SecurityIncident): Promise<void> {
    // Create forensic snapshot
    const snapshot = {
      incident,
      logs: await this.collectLogs(incident.timeRange),
      activeUsers: await this.getActiveUsers(),
      systemState: await this.captureSystemState(),
    }
    
    // Store in immutable storage
    await forensicStorage.store(snapshot)
  }
}
```

## Security Checklist

### Authentication & Authorization
- [ ] Implement secure token management (httpOnly cookies)
- [ ] Add multi-factor authentication
- [ ] Implement session timeout
- [ ] Add brute-force protection
- [ ] Implement RBAC with granular permissions

### API Security
- [ ] Add request signing
- [ ] Implement CSRF protection
- [ ] Add rate limiting (client & server)
- [ ] Enable CORS properly
- [ ] Add API versioning

### Data Protection
- [ ] Encrypt sensitive data at rest
- [ ] Implement PII masking
- [ ] Add audit logging
- [ ] Implement data retention policies
- [ ] Add GDPR compliance tools

### Input Validation
- [ ] Add Zod validation for all inputs
- [ ] Implement XSS prevention
- [ ] Add SQL injection protection
- [ ] Sanitize file uploads
- [ ] Validate API responses

### Infrastructure
- [ ] Configure security headers
- [ ] Setup HTTPS everywhere
- [ ] Implement DDoS protection
- [ ] Add WAF rules
- [ ] Enable security monitoring

### Testing & Compliance
- [ ] Run dependency vulnerability scans
- [ ] Perform penetration testing
- [ ] Conduct security audits
- [ ] Document incident response
- [ ] Train team on security

## Conclusion

Security must be built into FleetCopilots from the ground up. These recommendations address critical vulnerabilities while establishing a robust security posture for handling sensitive fleet data.

**Priority Actions**:
1. Replace localStorage with secure token management
2. Implement proper input validation
3. Add security headers and CSRF protection
4. Setup audit logging and monitoring

**Compliance Requirements**:
- GDPR for EU operations
- CCPA for California operations
- DOT regulations for fleet management
- SOC 2 Type II certification recommended
