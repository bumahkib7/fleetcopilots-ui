# Locale System Documentation

## Overview

The FleetCopilots application implements a hierarchical locale system that prioritizes user preferences while respecting company defaults and browser settings.

## Locale Priority Hierarchy

The system determines the effective locale using the following priority order:

1. **User Preference** (highest priority)
   - User's explicitly set `preferredLocale` field
   - Persisted to backend when changed
   - Syncs across all user devices

2. **Company Default**
   - Company-wide `defaultLocale` setting
   - Set during company registration
   - Applies to all users without a preference

3. **Browser Locale**
   - Detected from `navigator.language`
   - Only used if supported by the company's `supportedLocales`

4. **System Default** (fallback)
   - Falls back to "de" (German) if none of the above apply

## Implementation

### Frontend Architecture

#### 1. Type Definitions (`/types/api.ts`)

```typescript
export interface User {
  id: string;
  preferredLocale?: string | null; // User's locale override
  // ... other fields
}

export interface Company {
  id: string;
  name: string;
  defaultLocale: string;              // e.g., "de"
  supportedLocales: string[];         // e.g., ["de", "en"]
  // ... other fields
}

export interface AuthResponse {
  success: boolean;
  message: string;
  user: User;
  company?: Company; // Included in auth response
}

export interface UpdateUserLocaleRequest {
  locale: string;
}
```

#### 2. Auth Store (`/stores/auth-store.ts`)

The auth store manages both user and company data:

```typescript
interface AuthState {
  user: User | null;
  company: Company | null;
  getEffectiveLocale: () => string;
  setUser: (user: User | null) => void;
  setCompany: (company: Company | null) => void;
}
```

**Key Functions:**
- `getEffectiveLocale()`: Implements the priority hierarchy
- Stores both user and company data from login/register responses
- Persists to localStorage for cross-session continuity

#### 3. Locale Store (`/stores/locale-store.ts`)

Centralized locale management:

```typescript
interface LocaleState {
  currentLocale: string;
  isChangingLocale: boolean;
  setLocale: (locale: string) => Promise<void>;
  getEffectiveLocale: () => string;
  getSupportedLocales: () => string[];
}
```

**Key Features:**
- `setLocale()`: Updates user preference and persists to backend
- Validates locale against company's `supportedLocales`
- Handles API errors gracefully

#### 4. User API Client (`/lib/api/user.ts`)

```typescript
export async function updateUserLocale(
  userId: string,
  locale: string
): Promise<User>
```

**Endpoint:** `PATCH /users/{userId}/locale`

#### 5. Language Switcher Component

Enhanced to:
- Display company's supported locales
- Persist changes to backend for authenticated users
- Show loading state during locale change
- Display success/error messages in appropriate language

#### 6. Login Flow

Updated to:
- Redirect to effective locale after login
- Use `getEffectiveLocale()` instead of current URL locale
- Handle locale mismatch between URL and user preference

## User Experience Examples

### Example 1: New User Login
- **Company default:** `de`
- **User preference:** `null`
- **Result:** Uses `de` (company default)

### Example 2: User Changes Language
1. User selects English from language switcher
2. Frontend calls `PATCH /users/{userId}/locale` with `{ locale: "en" }`
3. Backend updates `user.preferredLocale = "en"`
4. Frontend updates auth store and redirects to `/en/...`
5. **Company default:** `de`
6. **User preference:** `en`
7. **Result:** Uses `en` (user override)

### Example 3: Multi-Device Consistency
- User sets preference to `en` on desktop
- Logs in on mobile device
- Backend returns `user.preferredLocale = "en"` in auth response
- Mobile automatically uses `en`

### Example 4: Browser Locale Detection (Unauthenticated)
- Browser locale: `en`
- Company supported locales: `["de", "en"]`
- User not logged in
- **Result:** Uses `en` (browser locale, since supported)

## Backend Requirements

The backend must implement the following to support this system:

### 1. Database Schema

#### Company Table
```kotlin
data class Company(
    val id: UUID,
    val name: String,
    val defaultLocale: String = "de",
    val supportedLocales: List<String> = listOf("de", "en"),
    // ... other fields
)
```

#### User Table
```kotlin
data class User(
    val id: UUID,
    val firstName: String,
    val lastName: String,
    val email: String,
    val companyId: UUID,
    val preferredLocale: String? = null, // null = use company default
    // ... other fields
)
```

### 2. Auth Endpoints

#### POST `/auth/login`
**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "user": {
    "id": "uuid",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "companyId": "company-uuid",
    "preferredLocale": "en"
  },
  "company": {
    "id": "company-uuid",
    "name": "FleetCopilot GmbH",
    "defaultLocale": "de",
    "supportedLocales": ["de", "en"]
  }
}
```

#### POST `/auth/register`
Same response structure as login.

### 3. User Locale Endpoint

#### PATCH `/users/{userId}/locale`

**Request:**
```json
{
  "locale": "en"
}
```

**Validation:**
- Verify locale exists in company's `supportedLocales`
- Return 400 if locale not supported

**Response:**
```json
{
  "data": {
    "id": "uuid",
    "preferredLocale": "en",
    // ... other user fields
  }
}
```

**Kotlin Implementation Example:**
```kotlin
@PatchMapping("/{userId}/locale")
fun updateUserLocale(
    @PathVariable userId: UUID,
    @RequestBody request: UpdateLocaleRequest,
    @AuthenticationPrincipal principal: UserPrincipal
): ResponseEntity<UserDTO> {
    // Verify user can update their own locale
    if (principal.userId != userId) {
        throw ForbiddenException("Cannot update other user's locale")
    }

    val user = userService.findById(userId)
    val company = companyService.findById(user.companyId)

    // Validate locale is supported
    if (!company.supportedLocales.contains(request.locale)) {
        throw BadRequestException(
            "Locale '${request.locale}' not supported. " +
            "Supported locales: ${company.supportedLocales}"
        )
    }

    val updatedUser = userService.updateLocale(userId, request.locale)
    return ResponseEntity.ok(updatedUser.toDTO())
}

data class UpdateLocaleRequest(
    val locale: String
)
```

## Testing Scenarios

### 1. First-Time User
1. Company default is `de`
2. New user registers
3. User has no `preferredLocale` set
4. **Expected:** App uses `de`

### 2. Locale Persistence
1. User sets locale to `en`
2. Logs out
3. Logs in on different device
4. **Expected:** App uses `en`

### 3. Company with Single Locale
1. Company supports only `["de"]`
2. User tries to switch to `en`
3. **Expected:** Error message, locale stays `de`

### 4. Invalid Locale Change
1. User is authenticated
2. API call to update locale fails (network error)
3. **Expected:** Error message, UI reverts to previous locale

### 5. Browser Locale Fallback (No Auth)
1. User not logged in
2. Browser locale is `en-US`
3. Company supports `["de", "en"]`
4. **Expected:** App uses `en`

## Migration Plan

### Phase 1: Backend Schema Update
1. Add `defaultLocale` and `supportedLocales` to Company table
2. Add `preferredLocale` to User table
3. Set default values for existing companies: `defaultLocale = "de"`, `supportedLocales = ["de", "en"]`

### Phase 2: Backend API
1. Update `AuthResponse` to include company data
2. Implement `PATCH /users/{userId}/locale` endpoint
3. Add validation for supported locales

### Phase 3: Frontend Deployment
1. Deploy frontend changes (already implemented)
2. Test with existing backend (graceful degradation)
3. Once backend is ready, locale system activates automatically

## Monitoring

### Metrics to Track
- Locale distribution across users
- Locale change frequency
- Failed locale updates (unsupported locales)
- Locale mismatch between URL and user preference

### Logging
Backend should log:
- Locale changes: `User {userId} changed locale from {old} to {new}`
- Invalid locale attempts: `User {userId} attempted unsupported locale: {locale}`

## Future Enhancements

1. **Regional Locale Variants**
   - Support `de-AT`, `de-CH`, `en-US`, `en-GB`

2. **Admin Locale Management**
   - UI for company admins to manage supported locales
   - Preview mode for new locales before enabling

3. **Locale-Specific Preferences**
   - Date format preferences
   - Timezone settings per locale

4. **Analytics Dashboard**
   - Locale usage statistics
   - Locale change trends

## Support

For issues or questions about the locale system:
- Frontend: Check `/stores/locale-store.ts` and `/stores/auth-store.ts`
- Backend: Implement endpoints as documented above
- Integration: Ensure `AuthResponse` includes company data

## Summary

The locale system provides a robust, user-friendly way to manage language preferences while respecting organizational defaults. The priority hierarchy ensures users always see content in their preferred language, with sensible fallbacks for new users and unauthenticated browsing.
