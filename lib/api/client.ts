// ============================================================================
// API Client - Type-safe HTTP client with interceptors
// ============================================================================

import type { ApiResponse } from "@/types/api";
import { parseApiError, isRetryableError } from "./errors";

// ----------------------------------------------------------------------------
// Configuration
// ----------------------------------------------------------------------------

interface ApiClientConfig {
  baseURL: string;
  timeout?: number;
  headers?: Record<string, string>;
  withCredentials?: boolean;
}

const DEFAULT_CONFIG: Required<Omit<ApiClientConfig, "baseURL">> = {
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
};

// ----------------------------------------------------------------------------
// Request/Response Types
// ----------------------------------------------------------------------------

interface RequestConfig extends RequestInit {
  timeout?: number;
  skipAuth?: boolean;
  retries?: number;
}

type RequestInterceptor = (config: RequestInit) => RequestInit | Promise<RequestInit>;
type ResponseInterceptor = (response: Response) => Response | Promise<Response>;
type ErrorInterceptor = (error: unknown) => unknown;

// ----------------------------------------------------------------------------
// API Client Class
// ----------------------------------------------------------------------------

class ApiClient {
  private config: Required<ApiClientConfig>;
  private requestInterceptors: RequestInterceptor[] = [];
  private responseInterceptors: ResponseInterceptor[] = [];
  private errorInterceptors: ErrorInterceptor[] = [];

  constructor(config: ApiClientConfig) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.setupDefaultInterceptors();
  }

  // --------------------------------------------------------------------------
  // Interceptors
  // --------------------------------------------------------------------------

  addRequestInterceptor(interceptor: RequestInterceptor): void {
    this.requestInterceptors.push(interceptor);
  }

  addResponseInterceptor(interceptor: ResponseInterceptor): void {
    this.responseInterceptors.push(interceptor);
  }

  addErrorInterceptor(interceptor: ErrorInterceptor): void {
    this.errorInterceptors.push(interceptor);
  }

  private setupDefaultInterceptors(): void {
    // Request logger
    this.addRequestInterceptor((config) => {
      if (process.env.NODE_ENV === "development") {
        console.log("[API Request]", config.method ?? "GET", config);
      }
      return config;
    });

    // Response logger
    this.addResponseInterceptor((response) => {
      if (process.env.NODE_ENV === "development") {
        console.log("[API Response]", response.status, response.url);
      }
      return response;
    });

    // Error logger
    this.addErrorInterceptor((error) => {
      if (process.env.NODE_ENV === "development") {
        // parseApiError will extract the status code if it's an API error
        const parsedError = parseApiError(error);
        if (parsedError.statusCode === 401) {
          console.warn("[API Auth Error] 401 Unauthorized:", parsedError.message);
        } else {
          console.error("[API Error]", error);
        }
      }
      return error;
    });
  }

  // --------------------------------------------------------------------------
  // Core Request Method
  // --------------------------------------------------------------------------

  private async request<T>(
    endpoint: string,
    config: RequestConfig = {}
  ): Promise<ApiResponse<T>> {
    const { timeout = this.config.timeout, skipAuth = false, retries = 1, ...fetchConfig } = config;

    const url = `${this.config.baseURL}${endpoint}`;

    let requestConfig: RequestInit = {
      ...fetchConfig,
      headers: this.addCsrfToken(
        {
          ...this.config.headers,
          ...fetchConfig.headers,
        },
        fetchConfig.method ?? "GET"
      ),
      credentials: this.config.withCredentials ? "include" : "same-origin",
    };

    // Apply request interceptors
    for (const interceptor of this.requestInterceptors) {
      requestConfig = await interceptor(requestConfig);
    }

    // Auth is handled via httpOnly cookies set by the backend
    // No need to add Authorization header - cookies are sent automatically with credentials: 'include'

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      let response = await fetch(url, {
        ...requestConfig,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      // Apply response interceptors
      for (const interceptor of this.responseInterceptors) {
        response = await interceptor(response);
      }

      // Handle non-OK responses
      if (!response.ok) {
        const errorData = await this.parseResponse(response);
        const error = parseApiError({
          response: {
            status: response.status,
            data: errorData,
          },
        });

        // Retry logic for retryable errors
        if (retries > 0 && isRetryableError(error)) {
          await this.delay(1000);
          return this.request<T>(endpoint, { ...config, retries: retries - 1 });
        }

        // Apply error interceptors
        let processedError: unknown = error;
        for (const interceptor of this.errorInterceptors) {
          processedError = interceptor(processedError);
        }

        throw processedError;
      }

      const data = await this.parseResponse<ApiResponse<T>>(response);
      return data;
    } catch (error) {
      clearTimeout(timeoutId);

      // Apply error interceptors
      let processedError: unknown = error;
      for (const interceptor of this.errorInterceptors) {
        processedError = interceptor(processedError);
      }

      throw processedError;
    }
  }

  // --------------------------------------------------------------------------
  // HTTP Methods
  // --------------------------------------------------------------------------

  async get<T>(endpoint: string, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      ...config,
      method: "GET",
    });
  }

  async post<T>(endpoint: string, data?: unknown, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      ...config,
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async put<T>(endpoint: string, data?: unknown, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      ...config,
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async patch<T>(endpoint: string, data?: unknown, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      ...config,
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  async delete<T>(endpoint: string, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      ...config,
      method: "DELETE",
    });
  }

  // --------------------------------------------------------------------------
  // Utilities
  // --------------------------------------------------------------------------

  private async parseResponse<T>(response: Response): Promise<T> {
    const contentType = response.headers.get("content-type");
    if (contentType?.includes("application/json")) {
      return response.json();
    }
    return response.text() as T;
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  // --------------------------------------------------------------------------
  // Auth Token Management (for compatibility)
  // --------------------------------------------------------------------------

  setAuthToken(_token: string): void {
    // Token is managed via httpOnly cookies by backend
    // This method exists for compatibility but doesn't need to do anything
  }

  clearAuthToken(): void {
    // Token is managed via httpOnly cookies by backend
    // This method exists for compatibility but doesn't need to do anything
  }

  // --------------------------------------------------------------------------
  // CSRF Token Management (if backend requires CSRF protection)
  // --------------------------------------------------------------------------

  private getCsrfToken(): string | null {
    if (typeof window === "undefined") return null;

    // Try to get CSRF token from meta tag (common pattern)
    const metaTag = document.querySelector('meta[name="csrf-token"]');
    if (metaTag) {
      return metaTag.getAttribute("content");
    }

    // Or from cookie (another common pattern)
    const cookies = document.cookie.split(";");
    for (const cookie of cookies) {
      const [name, value] = cookie.trim().split("=");
      if (name === "XSRF-TOKEN" || name === "csrf-token") {
        return decodeURIComponent(value);
      }
    }

    return null;
  }

  // Add CSRF token to state-changing requests
  private addCsrfToken(headers: HeadersInit | undefined, method: string): HeadersInit {
    const stateMutatingMethods = ["POST", "PUT", "PATCH", "DELETE"];

    if (stateMutatingMethods.includes(method.toUpperCase())) {
      const csrfToken = this.getCsrfToken();
      if (csrfToken) {
        return {
          ...headers,
          "X-XSRF-TOKEN": csrfToken,
          "X-CSRF-TOKEN": csrfToken, // Some backends use this name
        };
      }
    }

    return headers ?? {};
  }
}

// ----------------------------------------------------------------------------
// Create Client Instance
// ----------------------------------------------------------------------------

const apiBaseURL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api/v1";

export const apiClient = new ApiClient({
  baseURL: apiBaseURL,
  timeout: 30000,
  withCredentials: true,
});

// ----------------------------------------------------------------------------
// Setup Auth Interceptor
// ----------------------------------------------------------------------------

// This interceptor handles auth errors
apiClient.addErrorInterceptor((error) => {
  const parsedError = parseApiError(error);

  // If authentication failed (401), the httpOnly cookie is invalid/expired
  // The backend should handle cookie clearing on logout
  // The frontend just needs to redirect to login (handled by the app)
  if (parsedError.statusCode === 401) {
    if (typeof window !== "undefined") {
      // Clear any client-side state (but NOT the httpOnly cookie - backend manages that)
      // The app's auth store will detect the 401 and redirect to login
      console.warn("[Auth] Session expired or invalid. Please log in again.");
    }
  }

  return error;
});

export default apiClient;
