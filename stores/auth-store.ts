import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import { apiClient } from "@/lib/api/client";
import type { AuthResponse, User, Company } from "@/types/api";

interface AuthState {
  user: User | null;
  company: Company | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  hasHydrated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: User | null) => void;
  setCompany: (company: Company | null) => void;
  getEffectiveLocale: () => string;
  setHasHydrated: (state: boolean) => void;
}

/**
 * Normalize locale from backend format (de_DE) to frontend format (de)
 */
const normalizeLocale = (locale: string | undefined | null): string => {
  if (!locale) return "de";

  // Convert de_DE → de, en_US → en, etc.
  const normalized = locale.split("_")[0].toLowerCase();
  return ["en", "de"].includes(normalized) ? normalized : "de";
};

/**
 * Get browser locale, fallback to "de"
 */
const getBrowserLocale = (): string => {
  if (typeof window === "undefined") return "de";

  const browserLang = navigator.language?.split("-")[0] || "de";
  return ["en", "de"].includes(browserLang) ? browserLang : "de";
};

/**
 * Calculate effective locale based on priority:
 * User preference > Company default > Browser locale > "de"
 */
const getEffectiveLocaleFromData = (
  user: User | null,
  company: Company | null
): string => {
  // Priority 1: User's preferred locale
  if (user?.preferredLocale) {
    return normalizeLocale(user.preferredLocale);
  }

  // Priority 2: Company's default locale
  if (company?.defaultLocale) {
    return normalizeLocale(company.defaultLocale);
  }

  // Priority 3: Browser locale (if supported)
  const browserLocale = getBrowserLocale();
  const normalizedSupportedLocales = company?.supportedLocales?.map(normalizeLocale) || [];
  if (normalizedSupportedLocales.includes(browserLocale)) {
    return browserLocale;
  }

  // Priority 4: Fallback to "de"
  return "de";
};

export const useAuthStore = create<AuthState>()(
  devtools(
    persist(
      (set, get) => ({
        user: null,
        company: null,
        isAuthenticated: false,
        isLoading: false,
        hasHydrated: false,

        login: async (email: string, password: string) => {
          console.log("[AuthStore] Login called", { email });
          set({ isLoading: true });
          try {
            console.log("[AuthStore] Sending login request to backend...");
            const response = await apiClient.post<AuthResponse>("/auth/login", {
              email,
              password,
            });

            console.log("[AuthStore] Raw response:", response);
            console.log("[AuthStore] Type of response:", typeof response);
            console.log("[AuthStore] response keys:", Object.keys(response || {}));

            // Backend returns: { success, message, user, company, expiresIn, mfaRequired, mfaMethods }
            // API client expects: { data: T, success: boolean, message?: string }
            // But backend returns flat structure, so we access it directly
            const authData = response as any;

            console.log("[AuthStore] authData:", authData);
            console.log("[AuthStore] authData.user:", authData?.user);
            console.log("[AuthStore] authData.data:", authData?.data);

            // Try both response.data (if wrapped) and response directly (if not wrapped)
            const user = authData.data?.user || authData.user;
            const company = authData.data?.company || authData.company;

            console.log("[AuthStore] Extracted user:", user);
            console.log("[AuthStore] Extracted company:", company);

            if (!user) {
              throw new Error("User data not found in response");
            }

            // Backend sets httpOnly cookie, we just store user profile and company data
            set({
              user,
              company: company || null,
              isAuthenticated: true,
              isLoading: false,
            });

            console.log("[AuthStore] State updated successfully");
          } catch (error) {
            console.error("[AuthStore] Login error:", error);
            set({ isLoading: false });
            throw error;
          }
        },

        register: async (name: string, email: string, password: string) => {
          set({ isLoading: true });
          try {
            const response = await apiClient.post<AuthResponse>("/auth/register", {
              name,
              email,
              password,
            });

            const authData = response.data as any;

            // Backend sets httpOnly cookie, we just store user profile and company data
            set({
              user: authData.user,
              company: authData.company || null,
              isAuthenticated: true,
              isLoading: false,
            });
          } catch (error) {
            set({ isLoading: false });
            throw error;
          }
        },

        logout: async () => {
          try {
            // Call backend to clear httpOnly cookie
            await apiClient.post("/auth/logout", {});
          } finally {
            // Always clear local state, even if API call fails
            set({ user: null, company: null, isAuthenticated: false });
          }
        },

        setUser: (user) => {
          set({ user, isAuthenticated: !!user });
        },

        setCompany: (company) => {
          set({ company });
        },

        getEffectiveLocale: () => {
          const state = get();
          return getEffectiveLocaleFromData(state.user, state.company);
        },

        setHasHydrated: (state) => {
          set({ hasHydrated: state });
        },
      }),
      {
        name: "auth-storage",
        version: 1,
        partialize: (state) => ({
          user: state.user,
          company: state.company,
          isAuthenticated: state.isAuthenticated,
        }),
        onRehydrateStorage: () => (state) => {
          console.log("[AuthStore] Rehydrating from localStorage...");
          if (state) {
            state.setHasHydrated(true);
            console.log("[AuthStore] Hydration complete:", {
              isAuthenticated: state.isAuthenticated,
              hasUser: !!state.user,
            });
          }
        },
      }
    )
  )
);
