import { useTranslations } from "next-intl";
import type { UserRole } from "@/types/api";

/**
 * Hook to translate user roles
 *
 * @example
 * ```tsx
 * const { translateRole, getRoleDescription } = useRoleTranslation();
 *
 * // Translate a role
 * const roleLabel = translateRole("DISPATCHER"); // "Disponent" (DE) or "Dispatcher" (EN)
 *
 * // Get role description for tooltips
 * const description = getRoleDescription("DISPATCHER"); // Full description in current locale
 * ```
 */
export function useRoleTranslation() {
  const t = useTranslations("roles");

  /**
   * Translate a role enum value to its localized string
   */
  const translateRole = (role: UserRole): string => {
    return t(role);
  };

  /**
   * Get the description for a role (useful for tooltips/help text)
   */
  const getRoleDescription = (role: UserRole): string => {
    return t(`descriptions.${role}`);
  };

  return {
    translateRole,
    getRoleDescription,
  };
}
