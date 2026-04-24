"use client";

import { useRouter, usePathname } from "next/navigation";
import { useLocale } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Globe } from "lucide-react";
import { useLocaleStore } from "@/stores/locale-store";
import { useAuthStore } from "@/stores/auth-store";
import { toast } from "sonner";
import { useState } from "react";

const localeLabels: Record<string, { de: string; en: string }> = {
  de: { de: "Deutsch", en: "German" },
  en: { de: "Englisch", en: "English" },
};

export function LanguageSwitcher() {
  const router = useRouter();
  const pathname = usePathname();
  const currentLocale = useLocale();
  const { isAuthenticated } = useAuthStore();
  const { setLocale, getSupportedLocales } = useLocaleStore();
  const [isChanging, setIsChanging] = useState(false);

  const supportedLocales = getSupportedLocales();

  const switchLocale = async (newLocale: string) => {
    if (newLocale === currentLocale || isChanging) return;

    setIsChanging(true);

    try {
      // If user is authenticated, persist locale preference to backend
      if (isAuthenticated) {
        await setLocale(newLocale);

        // Show success message in the NEW locale
        const successMessages = {
          de: "Sprache erfolgreich geändert",
          en: "Language changed successfully",
        };
        toast.success(successMessages[newLocale as keyof typeof successMessages] || successMessages.en);
      }

      // Navigate to new locale path
      const pathWithoutLocale = pathname.replace(`/${currentLocale}`, "");
      router.push(`/${newLocale}${pathWithoutLocale}`);
    } catch (error) {
      console.error("Failed to change locale:", error);

      const errorMessages = {
        de: "Fehler beim Ändern der Sprache",
        en: "Failed to change language",
      };
      toast.error(errorMessages[currentLocale as keyof typeof errorMessages] || errorMessages.en);
    } finally {
      setIsChanging(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" size="icon" disabled={isChanging} />}>
        <Globe className="h-5 w-5" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {supportedLocales.map((locale) => {
          const label = localeLabels[locale]?.[currentLocale as keyof typeof localeLabels.de] || locale.toUpperCase();

          return (
            <DropdownMenuItem
              key={locale}
              onClick={() => switchLocale(locale)}
              className={currentLocale === locale ? "font-semibold" : ""}
              disabled={isChanging}
            >
              {label}
              {currentLocale === locale && " ✓"}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
