// ============================================================================
// API Error Handling Utilities
// ============================================================================

import type { ApiError } from "@/types/api";

// ----------------------------------------------------------------------------
// Error Classes
// ----------------------------------------------------------------------------

export class ApiClientError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public code: string,
    public field?: string,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = "ApiClientError";
    Object.setPrototypeOf(this, ApiClientError.prototype);
  }
}

export class NetworkError extends Error {
  constructor(message: string = "Network error occurred") {
    super(message);
    this.name = "NetworkError";
    Object.setPrototypeOf(this, NetworkError.prototype);
  }
}

export class AuthenticationError extends ApiClientError {
  constructor(message: string = "Authentication failed") {
    super(message, 401, "AUTHENTICATION_FAILED");
    this.name = "AuthenticationError";
    Object.setPrototypeOf(this, AuthenticationError.prototype);
  }
}

export class AuthorizationError extends ApiClientError {
  constructor(message: string = "Access denied") {
    super(message, 403, "AUTHORIZATION_FAILED");
    this.name = "AuthorizationError";
    Object.setPrototypeOf(this, AuthorizationError.prototype);
  }
}

export class ValidationError extends ApiClientError {
  constructor(
    message: string = "Validation failed",
    public validationErrors: Array<{ field: string; message: string }> = []
  ) {
    super(message, 422, "VALIDATION_ERROR");
    this.name = "ValidationError";
    Object.setPrototypeOf(this, ValidationError.prototype);
  }
}

export class NotFoundError extends ApiClientError {
  constructor(message: string = "Resource not found") {
    super(message, 404, "NOT_FOUND");
    this.name = "NotFoundError";
    Object.setPrototypeOf(this, NotFoundError.prototype);
  }
}

export class ServerError extends ApiClientError {
  constructor(message: string = "Internal server error") {
    super(message, 500, "SERVER_ERROR");
    this.name = "ServerError";
    Object.setPrototypeOf(this, ServerError.prototype);
  }
}

export class TimeoutError extends Error {
  constructor(message: string = "Request timeout") {
    super(message);
    this.name = "TimeoutError";
    Object.setPrototypeOf(this, TimeoutError.prototype);
  }
}

// ----------------------------------------------------------------------------
// Error Parsing
// ----------------------------------------------------------------------------

interface ErrorResponse {
  message?: string;
  error?: string | { message: string; code?: string; field?: string };
  errors?: ApiError[];
  code?: string;
}

export function parseApiError(error: unknown): ApiClientError {
  // Already parsed error
  if (error instanceof ApiClientError) {
    return error;
  }

  // Network errors
  if (error instanceof TypeError && error.message.includes("fetch")) {
    return new ApiClientError("Unable to connect to server", 0, "NETWORK_ERROR");
  }

  // Timeout errors
  if (error instanceof Error && error.name === "AbortError") {
    return new ApiClientError("Request timeout", 0, "TIMEOUT_ERROR");
  }

  // Parse response error
  if (error && typeof error === "object" && "response" in error) {
    const response = error.response as {
      status?: number;
      data?: ErrorResponse;
    };

    const status = response.status ?? 500;
    const data = response.data;

    const message =
      data?.message ??
      (typeof data?.error === "string" ? data.error : data?.error?.message) ??
      "An unexpected error occurred";

    const code = data?.code ?? (typeof data?.error === "object" ? data.error.code : undefined) ?? "UNKNOWN_ERROR";

    const field = typeof data?.error === "object" ? data.error.field : undefined;

    switch (status) {
      case 401:
        return new AuthenticationError(message);
      case 403:
        return new AuthorizationError(message);
      case 404:
        return new NotFoundError(message);
      case 422: {
        const validationErrors =
          data?.errors?.map((err) => ({
            field: err.field ?? "",
            message: err.message,
          })) ?? [];
        return new ValidationError(message, validationErrors);
      }
      case 500:
      case 502:
      case 503:
      case 504:
        return new ServerError(message);
      default:
        return new ApiClientError(message, status, code, field);
    }
  }

  // Generic error
  if (error instanceof Error) {
    return new ApiClientError(error.message, 500, "UNKNOWN_ERROR");
  }

  return new ApiClientError("An unexpected error occurred", 500, "UNKNOWN_ERROR");
}

// ----------------------------------------------------------------------------
// Error Formatting
// ----------------------------------------------------------------------------

export function formatErrorMessage(error: unknown): string {
  const parsedError = parseApiError(error);

  if (parsedError instanceof ValidationError && parsedError.validationErrors.length > 0) {
    return parsedError.validationErrors.map((err) => `${err.field}: ${err.message}`).join(", ");
  }

  return parsedError.message;
}

// ----------------------------------------------------------------------------
// Error Type Guards
// ----------------------------------------------------------------------------

export function isAuthenticationError(error: unknown): error is AuthenticationError {
  return error instanceof AuthenticationError;
}

export function isAuthorizationError(error: unknown): error is AuthorizationError {
  return error instanceof AuthorizationError;
}

export function isValidationError(error: unknown): error is ValidationError {
  return error instanceof ValidationError;
}

export function isNotFoundError(error: unknown): error is NotFoundError {
  return error instanceof NotFoundError;
}

export function isNetworkError(error: unknown): error is NetworkError {
  return error instanceof NetworkError;
}

export function isServerError(error: unknown): error is ServerError {
  return error instanceof ServerError;
}

export function isTimeoutError(error: unknown): error is TimeoutError {
  return error instanceof TimeoutError;
}

// ----------------------------------------------------------------------------
// Error Response Type Guards
// ----------------------------------------------------------------------------

export function isRetryableError(error: unknown): boolean {
  const parsedError = parseApiError(error);

  // Network errors are retryable (statusCode 0)
  if (parsedError.statusCode === 0) {
    return true;
  }

  // Server errors (5xx) are retryable
  if (parsedError.statusCode >= 500 && parsedError.statusCode < 600) {
    return true;
  }

  // 429 (Too Many Requests) is retryable
  if (parsedError.statusCode === 429) {
    return true;
  }

  return false;
}

export function shouldRefreshToken(error: unknown): boolean {
  return isAuthenticationError(error);
}
