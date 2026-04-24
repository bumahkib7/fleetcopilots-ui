// ============================================================================
// JWT Utilities - Token Parsing & Validation
// ============================================================================

/**
 * JWT payload structure from backend
 */
export interface JWTPayload {
  sub: string; // User ID
  email: string;
  role: string;
  companyId: string; // Organization ID
  iat: number; // Issued at
  exp: number; // Expiration
}

/**
 * Decode JWT token without verification (client-side)
 * Note: This is safe for reading claims, but NEVER trust without server validation
 */
export function decodeJWT(token: string): JWTPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3 || !parts[1]) {
      console.error("[JWT] Invalid token format");
      return null;
    }

    const payload = parts[1];
    const decoded = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));

    return decoded as JWTPayload;
  } catch (error) {
    console.error("[JWT] Failed to decode token:", error);
    return null;
  }
}

/**
 * Extract company ID from JWT token
 */
export function getCompanyIdFromToken(token: string): string | null {
  const payload = decodeJWT(token);
  if (!payload) return null;
  return payload.companyId ?? null;
}

/**
 * Check if JWT token is expired
 */
export function isTokenExpired(token: string): boolean {
  const payload = decodeJWT(token);
  if (!payload || !payload.exp) return true;

  const now = Math.floor(Date.now() / 1000);
  return payload.exp < now;
}

/**
 * Get JWT token from httpOnly cookie (via document.cookie)
 * Note: The actual auth token is httpOnly and inaccessible.
 * This is a fallback for scenarios where token is available in non-httpOnly cookie.
 */
export function getJWTFromCookie(cookieName = "jwt"): string | null {
  if (typeof window === "undefined") return null;

  const cookies = document.cookie.split(";");
  for (const cookie of cookies) {
    const [name, value] = cookie.trim().split("=");
    if (name === cookieName && value) {
      return decodeURIComponent(value);
    }
  }

  return null;
}

/**
 * Get company ID from cookie-stored JWT
 */
export function getCompanyIdFromCookie(): string | null {
  const token = getJWTFromCookie();
  if (!token) return null;
  return getCompanyIdFromToken(token);
}

/**
 * Time until token expiration in milliseconds
 */
export function getTimeToExpiry(token: string): number | null {
  const payload = decodeJWT(token);
  if (!payload?.exp) return null;

  const now = Math.floor(Date.now() / 1000);
  const secondsRemaining = payload.exp - now;

  return secondsRemaining > 0 ? secondsRemaining * 1000 : 0;
}
