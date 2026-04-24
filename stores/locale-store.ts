import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { useAuthStore } from "./auth-store";
import { updateUserLocale } from "@/lib/api/user";

interface LocaleState {
  currentLocale: string;
  isChangingLocale: boolean;
  setLocale: (locale: string) => Promise<void>;
  getEffectiveLocale: () => string;
  getSupportedLocales: () => string[];
}

/**
 * Normalize locale from backend format (de_DE) to frontend format (de)
 */
const normalizeLocale = (locale: string): string => {
  // Convert de_DE → de, en_US → en, etc.
  const normalized = locale.split("_")[0].toLowerCase();
  return ["en", "de"].includes(normalized) ? normalized : "de";
};

/**
 * Normalize array of locales from backend
 */
const normalizeSupportedLocales = (locales: string[] | undefined): string[] => {
  if (!locales || locales.length === 0) return ["de", "en"];
  return locales.map(normalizeLocale);
};

export const useLocaleStore = create<LocaleState>()(
  devtools((set) => ({
    currentLocale: "de",
    isChangingLocale: false,

    /**
     * Change user locale and persist to backend
     */
    setLocale: async (locale: string) => {
      const authStore = useAuthStore.getState();
      const { user, company } = authStore;

      // Validate locale against company's supported locales (normalized)
      const supportedLocales = normalizeSupportedLocales(company?.supportedLocales);
      if (!supportedLocales.includes(locale)) {
        throw new Error(
          `Locale "${locale}" is not supported. Supported locales: ${supportedLocales.join(", ")}`
        );
      }

      set({ isChangingLocale: true });

      try {
        // If user is authenticated, persist to backend
        if (user?.id) {
          // Backend expects de_DE format, so convert de → de_DE, en → en_US
          const backendLocale = locale === "de" ? "de_DE" : "en_US";
          await updateUserLocale(user.id, backendLocale);

          // Update user in auth store with backend format
          authStore.setUser({
            ...user,
            preferredLocale: backendLocale,
          });
        }

        // Update current locale (frontend format)
        set({ currentLocale: locale, isChangingLocale: false });
      } catch (error) {
        set({ isChangingLocale: false });
        throw error;
      }
    },

    /**
     * Get effective locale based on priority hierarchy
     * User preference > Company default > Browser locale > "de"
     */
    getEffectiveLocale: () => {
      const authStore = useAuthStore.getState();
      return authStore.getEffectiveLocale();
    },

    /**
     * Get list of supported locales from company settings (normalized to frontend format)
     */
    getSupportedLocales: () => {
      const authStore = useAuthStore.getState();
      return normalizeSupportedLocales(authStore.company?.supportedLocales);
    },
  }))
);
