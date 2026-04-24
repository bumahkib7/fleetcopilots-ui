// ============================================================================
// Authentication API Hooks
// ============================================================================

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "../client";
import type {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  RefreshTokenRequest,
  User,
  ChangePasswordRequest,
} from "@/types/api";
import { parseApiError } from "../errors";

// ----------------------------------------------------------------------------
// Query Keys
// ----------------------------------------------------------------------------

export const authKeys = {
  all: ["auth"] as const,
  user: () => [...authKeys.all, "user"] as const,
  session: () => [...authKeys.all, "session"] as const,
};

// ----------------------------------------------------------------------------
// Queries
// ----------------------------------------------------------------------------

export function useCurrentUser() {
  return useQuery({
    queryKey: authKeys.user(),
    queryFn: async () => {
      const response = await apiClient.get<User>("/auth/me");
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: false,
  });
}

export function useSession() {
  return useQuery({
    queryKey: authKeys.session(),
    queryFn: async () => {
      const response = await apiClient.get<{ isValid: boolean }>("/auth/session");
      return response.data;
    },
    staleTime: 60 * 1000, // 1 minute
    retry: false,
  });
}

// ----------------------------------------------------------------------------
// Mutations
// ----------------------------------------------------------------------------

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: LoginRequest) => {
      const response = await apiClient.post<AuthResponse>("/auth/login", data);
      return response.data;
    },
    onSuccess: (data) => {
      // Set auth token
      if (data.tokens.accessToken) {
        apiClient.setAuthToken(data.tokens.accessToken);
      }

      // Update cache with user data
      queryClient.setQueryData(authKeys.user(), data.user);

      // Invalidate session
      void queryClient.invalidateQueries({ queryKey: authKeys.session() });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Login failed:", parsedError.message);
    },
  });
}

export function useRegister() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: RegisterRequest) => {
      const response = await apiClient.post<AuthResponse>("/auth/register", data);
      return response.data;
    },
    onSuccess: (data) => {
      // Set auth token
      if (data.tokens.accessToken) {
        apiClient.setAuthToken(data.tokens.accessToken);
      }

      // Update cache with user data
      queryClient.setQueryData(authKeys.user(), data.user);

      // Invalidate session
      void queryClient.invalidateQueries({ queryKey: authKeys.session() });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Registration failed:", parsedError.message);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const response = await apiClient.post("/auth/logout");
      return response.data;
    },
    onSuccess: () => {
      // Clear auth token
      apiClient.clearAuthToken();

      // Clear all cached data
      queryClient.clear();
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Logout failed:", parsedError.message);

      // Even if logout fails on server, clear local state
      apiClient.clearAuthToken();
      queryClient.clear();
    },
  });
}

export function useRefreshToken() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: RefreshTokenRequest) => {
      const response = await apiClient.post<AuthResponse>("/auth/refresh", data, {
        skipAuth: true,
      });
      return response.data;
    },
    onSuccess: (data) => {
      // Set new auth token
      if (data.tokens.accessToken) {
        apiClient.setAuthToken(data.tokens.accessToken);
      }

      // Update cache with user data
      queryClient.setQueryData(authKeys.user(), data.user);

      // Invalidate session
      void queryClient.invalidateQueries({ queryKey: authKeys.session() });
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Token refresh failed:", parsedError.message);

      // Clear auth on refresh failure
      apiClient.clearAuthToken();
      queryClient.clear();
    },
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: async (data: ChangePasswordRequest) => {
      const response = await apiClient.post("/auth/change-password", data);
      return response.data;
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Password change failed:", parsedError.message);
    },
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: async (email: string) => {
      const response = await apiClient.post("/auth/forgot-password", { email });
      return response.data;
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Forgot password failed:", parsedError.message);
    },
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: async (data: { token: string; password: string }) => {
      const response = await apiClient.post("/auth/reset-password", data);
      return response.data;
    },
    onError: (error) => {
      const parsedError = parseApiError(error);
      console.error("Reset password failed:", parsedError.message);
    },
  });
}
