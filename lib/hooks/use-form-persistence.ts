// ============================================================================
// Form Persistence Hook
// ============================================================================
// Provides automatic localStorage-based form draft saving/restoration

import { useEffect, useRef, useCallback } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { toast } from 'sonner';

interface FormPersistenceOptions<T extends Record<string, any>> {
  exclude?: (keyof T)[];
  debounceMs?: number;
  maxAgeHours?: number;
}

interface CachedFormData<T> {
  data: Partial<T>;
  timestamp: number;
}

export function useFormPersistence<T extends Record<string, any>>(
  form: UseFormReturn<T>,
  storageKey: string,
  options: FormPersistenceOptions<T> = {}
) {
  const {
    exclude = [],
    debounceMs = 1000,
    maxAgeHours = 24,
  } = options;

  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const hasLoadedRef = useRef(false);
  const hasNotifiedRef = useRef(false);

  // Get namespaced storage key (could add user ID later)
  const getStorageKey = useCallback(() => {
    // TODO: Add user ID from auth context for multi-user support
    return `form-draft:${storageKey}`;
  }, [storageKey]);

  // Check if cache exists and is valid
  const hasCache = useCallback((): boolean => {
    try {
      const key = getStorageKey();
      const cached = localStorage.getItem(key);
      if (!cached) return false;

      const parsed: CachedFormData<T> = JSON.parse(cached);
      const ageHours = (Date.now() - parsed.timestamp) / (1000 * 60 * 60);

      return ageHours < maxAgeHours;
    } catch (error) {
      console.error('Error checking cache:', error);
      return false;
    }
  }, [getStorageKey, maxAgeHours]);

  // Clear cache from localStorage
  const clearCache = useCallback(() => {
    try {
      const key = getStorageKey();
      localStorage.removeItem(key);
      // Success notification will be shown by caller
    } catch (error) {
      console.error('Error clearing cache:', error);
      toast.error('Fehler beim Löschen', {
        description: 'Entwurf konnte nicht gelöscht werden',
      });
    }
  }, [getStorageKey]);

  // Load cached data on mount
  useEffect(() => {
    if (hasLoadedRef.current) return;
    hasLoadedRef.current = true;

    try {
      const key = getStorageKey();
      const cached = localStorage.getItem(key);
      if (!cached) return;

      const parsed: CachedFormData<T> = JSON.parse(cached);
      const ageHours = (Date.now() - parsed.timestamp) / (1000 * 60 * 60);

      // Auto-expire old cache
      if (ageHours >= maxAgeHours) {
        localStorage.removeItem(key);
        return;
      }

      // Restore form values (excluding specified fields)
      Object.entries(parsed.data).forEach(([field, value]) => {
        if (!exclude.includes(field as keyof T)) {
          form.setValue(field as any, value, { shouldValidate: false });
        }
      });

      // Mark that we restored data (caller will show notification)
      hasNotifiedRef.current = true;
    } catch (error) {
      console.error('Error loading cached form data:', error);
      // Silently fail - don't disrupt user experience
    }
  }, [form, getStorageKey, exclude, maxAgeHours]);

  // Save to localStorage (debounced)
  useEffect(() => {
    const subscription = form.watch((values) => {
      // Clear existing timer
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      // Set new debounced save
      debounceTimerRef.current = setTimeout(() => {
        try {
          const key = getStorageKey();

          // Filter out excluded fields
          const filteredData: Partial<T> = {};
          Object.entries(values).forEach(([field, value]) => {
            if (!exclude.includes(field as keyof T)) {
              filteredData[field as keyof T] = value;
            }
          });

          const cacheData: CachedFormData<T> = {
            data: filteredData,
            timestamp: Date.now(),
          };

          localStorage.setItem(key, JSON.stringify(cacheData));
        } catch (error) {
          // Handle quota exceeded or other errors
          if (error instanceof Error && error.name === 'QuotaExceededError') {
            console.error('localStorage quota exceeded');
            toast.error('Speicher voll', {
              description: 'Entwurf konnte nicht gespeichert werden',
            });
          } else {
            console.error('Error saving form data:', error);
          }
        }
      }, debounceMs);
    });

    return () => {
      subscription.unsubscribe();
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [form, getStorageKey, exclude, debounceMs]);

  return {
    hasCache: hasCache(),
    clearCache,
    wasRestored: hasNotifiedRef.current,
  };
}
