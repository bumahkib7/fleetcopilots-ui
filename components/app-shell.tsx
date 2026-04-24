"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations, useLocale } from "next-intl";
import Link from "next/link";
import { businessGoals } from "@/lib/navigation";
import { ChevronRight, ChevronDown, LogOut, Settings, Command, Star, Globe, Moon, Sun } from "lucide-react";
import { VehicleTruckFilled, BuildingFilled } from "@fluentui/react-icons";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuthStore } from "@/stores/auth-store";
import { useTheme } from "next-themes";
import { useLocaleStore } from "@/stores/locale-store";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuGroup,
} from "@/components/ui/dropdown-menu";

interface AppShellProps {
  children: React.ReactNode;
}

// Keyboard shortcuts for quick navigation
const KEYBOARD_SHORTCUTS: Record<string, string> = {
  "/dashboard/planning/cockpit": "c",
  "/dashboard/planning/tours": "t",
  "/dashboard/stammdaten/customers": "k",
  "/dashboard/stammdaten/vehicles": "v",
  "/dashboard/stammdaten/drivers": "d",
  "/dashboard/fleet": "f",
};

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const t = useTranslations();
  const locale = useLocale();
  const { user, logout, isAuthenticated, hasHydrated } = useAuthStore();
  const { setTheme, theme } = useTheme();
  const { setLocale, getSupportedLocales } = useLocaleStore();
  const router = useRouter();
  const [isMounted, setIsMounted] = React.useState(false);
  const [isChangingLocale, setIsChangingLocale] = React.useState(false);

  // Track when component is mounted to prevent SSR issues
  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  React.useEffect(() => {
    // Only redirect if:
    // 1. Component is mounted (client-side)
    // 2. Store has hydrated from localStorage
    // 3. User is not authenticated
    // This prevents premature redirects during page navigation and 404 returns
    if (isMounted && hasHydrated && !isAuthenticated) {
      console.log("[AppShell] Redirecting to login - not authenticated");
      router.push(`/${locale}/auth/login`);
    }
  }, [isAuthenticated, hasHydrated, isMounted, locale, router]);

  const [selectedGoalId, setSelectedGoalId] = React.useState<string>("planning");
  const [openActions, setOpenActions] = React.useState<string[]>([]);
  // Initialize with unique favorites only
  const [favorites, setFavorites] = React.useState<string[]>([]);

  // Auto-select business goal based on current path for better UX
  React.useEffect(() => {
    const currentGoal = businessGoals.find((goal) =>
      goal.actions.some(
        (action) =>
          pathname.includes(action.href) ||
          action.children?.some((child) => pathname.includes(child.href))
      )
    );
    if (currentGoal) {
      setSelectedGoalId(currentGoal.id);
    }
  }, [pathname]);

  // Keyboard shortcuts handler - press Ctrl/Cmd + letter for quick navigation
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey) {
        const route = Object.entries(KEYBOARD_SHORTCUTS).find(([_, key]) => key === e.key)?.[0];
        if (route) {
          e.preventDefault();
          router.push(`/${locale}${route}`);
          toast.success(`Navigated to ${route.split('/').pop()}`);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [locale, router]);

  // Show loading state while store is hydrating or component is mounting
  if (!isMounted || !hasHydrated) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
            <VehicleTruckFilled className="size-5" />
          </div>
          <div className="text-sm text-muted-foreground">Loading...</div>
        </div>
      </div>
    );
  }

  // If we're here and not authenticated after hydration, don't render the shell
  // The redirect above will handle navigation to login
  if (!isAuthenticated) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
            <VehicleTruckFilled className="size-5" />
          </div>
          <div className="text-sm text-muted-foreground">Redirecting to login...</div>
        </div>
      </div>
    );
  }

  const selectedGoal = businessGoals.find((g) => g.id === selectedGoalId) || businessGoals[0];

  const toggleAction = (title: string) => {
    setOpenActions((prev) =>
      prev.includes(title) ? prev.filter((item) => item !== title) : [...prev, title]
    );
  };

  const toggleFavorite = (href: string) => {
    setFavorites((prev) => {
      if (prev.includes(href)) {
        return prev.filter((item) => item !== href);
      } else {
        // Limit to 5 favorites max
        if (prev.length >= 5) {
          toast.error("Maximum 5 favorites allowed");
          return prev;
        }
        return [...prev, href];
      }
    });
  };

  // Get all favorite pages with their details (deduplicated)
  const getFavoritePages = () => {
    const favoritePages: Array<{ href: string; title: string; icon: any }> = [];
    const seen = new Set<string>();

    businessGoals.forEach((goal) => {
      goal.actions.forEach((action) => {
        if (favorites.includes(action.href) && !seen.has(action.href)) {
          favoritePages.push({ href: action.href, title: action.translationKey, icon: action.icon });
          seen.add(action.href);
        }
        action.children?.forEach((child) => {
          if (favorites.includes(child.href) && !seen.has(child.href)) {
            favoritePages.push({ href: child.href, title: child.translationKey, icon: action.icon });
            seen.add(child.href);
          }
        });
      });
    });
    return favoritePages;
  };

  const handleLogout = async () => {
    await logout();
    toast.success(t("dashboard.logoutSuccess"));
    router.push(`/${locale}/auth/login`);
  };

  // Locale switcher
  const localeLabels: Record<string, { de: string; en: string }> = {
    de: { de: "Deutsch", en: "German" },
    en: { de: "Englisch", en: "English" },
  };

  const switchLocale = async (newLocale: string) => {
    if (newLocale === locale || isChangingLocale) return;

    setIsChangingLocale(true);

    try {
      if (isAuthenticated) {
        await setLocale(newLocale);
      }

      const pathWithoutLocale = pathname.replace(`/${locale}`, "");
      router.push(`/${newLocale}${pathWithoutLocale}`);

      const successMessages = {
        de: "Sprache erfolgreich geändert",
        en: "Language changed successfully",
      };
      toast.success(successMessages[newLocale as keyof typeof successMessages] || successMessages.en);
    } catch (error) {
      console.error("Failed to change locale:", error);
      const errorMessages = {
        de: "Fehler beim Ändern der Sprache",
        en: "Failed to change language",
      };
      toast.error(errorMessages[locale as keyof typeof errorMessages] || errorMessages.en);
    } finally {
      setIsChangingLocale(false);
    }
  };

  // Get user's full name from firstName and lastName
  const getUserName = () => {
    if (!user) return "Guest";
    return `${user.firstName} ${user.lastName}`.trim() || user.email || "Guest";
  };

  const getUserInitials = (name?: string) => {
    if (!name) {
      // Use firstName and lastName from user
      if (user?.firstName || user?.lastName) {
        const first = user.firstName?.[0] || "";
        const last = user.lastName?.[0] || "";
        return `${first}${last}`.toUpperCase() || "FC";
      }
      return "FC";
    }
    return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) || "FC";
  };

  return (
    <div className="flex h-screen w-full overflow-hidden">
      {/* SIDEBAR */}
      <aside className="flex h-full w-[320px] flex-col border-r bg-sidebar">
        {/* FAVORITES */}
        {getFavoritePages().length > 0 && (
          <div className="shrink-0 border-b bg-muted/20 px-3 py-2">
            <div className="mb-2 flex items-center gap-2 px-2 text-xs font-semibold text-muted-foreground">
              <Star className="size-3.5 fill-yellow-500 text-yellow-500" />
              <span>Favorites ({getFavoritePages().length}/5)</span>
            </div>
            <nav className="space-y-0.5">
              {getFavoritePages().map((page) => {
                const Icon = page.icon;
                const isActive = pathname.includes(page.href);
                return (
                  <Link
                    key={page.href}
                    href={`/${locale}${page.href}`}
                    className={cn(
                      "flex h-8 items-center gap-2.5 rounded-lg px-3 text-sm transition-colors group",
                      isActive
                        ? "bg-primary/10 text-primary"
                        : "text-foreground hover:bg-accent"
                    )}
                  >
                    <Icon className="size-3.5 shrink-0" />
                    <span className="flex-1 truncate text-xs">{t(page.title)}</span>
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        toggleFavorite(page.href);
                      }}
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Star className="size-3 fill-yellow-500 text-yellow-500" />
                    </button>
                  </Link>
                );
              })}
            </nav>
          </div>
        )}

        {/* NAVIGATION - Modules for selected business goal */}
        <div className="flex-1 overflow-y-auto p-3 min-h-0">
          <div className="mb-3 px-2 text-xs font-semibold text-muted-foreground">
            {t(selectedGoal.translationKey)}
          </div>

          <nav className="space-y-1">
            {selectedGoal.actions.map((action, index) => {
              const hasChildren = action.children && action.children.length > 0;
              const isOpen = openActions.includes(action.title);
              const isActive = pathname.includes(action.href);
              const Icon = action.icon;
              const shortcut = KEYBOARD_SHORTCUTS[action.href];

              return (
                <div key={action.title}>
                  {hasChildren ? (
                    <>
                      <div className="group relative flex h-10 w-full items-center">
                        <button
                          onClick={() => toggleAction(action.title)}
                          className={cn(
                            "flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
                            isActive
                              ? "bg-primary/10 text-primary"
                              : "text-foreground hover:bg-accent"
                          )}
                        >
                          <Icon className="size-4 shrink-0" />
                          <span className="flex-1 truncate text-left">{t(action.translationKey)}</span>
                          {shortcut && (
                            <kbd className="hidden lg:flex size-5 items-center justify-center rounded border bg-muted text-[10px] font-mono font-medium text-muted-foreground">
                              {shortcut}
                            </kbd>
                          )}
                          <ChevronRight
                            className={cn(
                              "size-4 text-muted-foreground transition-transform",
                              isOpen && "rotate-90"
                            )}
                          />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite(action.href);
                          }}
                          className="absolute right-8 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Star
                            className={cn(
                              "size-3.5",
                              favorites.includes(action.href)
                                ? "fill-yellow-500 text-yellow-500"
                                : "text-muted-foreground"
                            )}
                          />
                        </button>
                      </div>
                      {isOpen && (
                        <div className="ml-7 mt-1 space-y-1 border-l-2 border-border/50 pl-3 py-1">
                          {action.children!.map((child) => {
                            const childActive = pathname === `/${locale}${child.href}`;
                            return (
                              <Link
                                key={child.href}
                                href={`/${locale}${child.href}`}
                                className={cn(
                                  "flex h-9 items-center rounded-lg px-3 text-sm transition-colors",
                                  childActive
                                    ? "bg-primary/10 font-semibold text-primary"
                                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                                )}
                              >
                                {t(child.translationKey)}
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="group relative flex h-10 w-full items-center">
                      <Link
                        href={`/${locale}${action.href}`}
                        className={cn(
                          "flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
                          isActive
                            ? "bg-primary/10 text-primary"
                            : "text-foreground hover:bg-accent"
                        )}
                      >
                        <Icon className="size-4 shrink-0" />
                        <span className="flex-1 truncate">{t(action.translationKey)}</span>
                        {shortcut && (
                          <kbd className="hidden lg:flex size-5 items-center justify-center rounded border bg-muted text-[10px] font-mono font-medium text-muted-foreground">
                            {shortcut}
                          </kbd>
                        )}
                      </Link>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          toggleFavorite(action.href);
                        }}
                        className="absolute right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Star
                          className={cn(
                            "size-3.5",
                            favorites.includes(action.href)
                              ? "fill-yellow-500 text-yellow-500"
                              : "text-muted-foreground"
                          )}
                        />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </div>

        {/* BUSINESS GOALS - Scrollable section */}
        <div className="shrink-0 border-t bg-muted/10">
          <div className="sticky top-0 bg-muted/10 border-b px-3 py-2">
            <div className="flex items-center gap-2 px-2 text-xs font-semibold text-muted-foreground">
              <Command className="size-3.5 shrink-0" />
              <span>Business Goals</span>
            </div>
          </div>
          <div className="max-h-[280px] overflow-y-auto p-3">
            <div className="space-y-1">
              {businessGoals.map((goal) => {
                const Icon = goal.icon;
                const isSelected = selectedGoalId === goal.id;

                return (
                  <button
                    key={goal.id}
                    onClick={() => setSelectedGoalId(goal.id)}
                    className={cn(
                      "flex h-9 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
                      isSelected
                        ? "bg-primary/10 text-primary"
                        : "text-foreground hover:bg-accent"
                    )}
                  >
                    <Icon className="size-4 shrink-0" />
                    <span className="flex-1 truncate text-left text-xs">{t(goal.translationKey)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* KEYBOARD SHORTCUTS HINT */}
        <div className="shrink-0 border-t bg-muted/30 px-3 py-1.5">
          <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
            <kbd className="rounded bg-background px-1 py-0.5 font-mono text-[9px]">⌘</kbd>
            <span className="truncate">+C/T/K/V/D/F for quick nav</span>
          </div>
        </div>

        {/* USER PROFILE */}
        <div className="shrink-0 border-t p-3">
          <DropdownMenu>
            <DropdownMenuTrigger className="flex h-12 w-full items-center gap-3 rounded-lg px-3 transition-colors hover:bg-accent cursor-pointer">
              <Avatar className="size-9 rounded-lg border">
                <AvatarFallback className="rounded-lg bg-primary/10 text-sm font-bold text-primary">
                  {getUserInitials()}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-1 flex-col items-start">
                <span className="text-sm font-semibold leading-none">{getUserName()}</span>
                <span className="mt-1 text-xs text-muted-foreground">
                  {user?.role || "Dispatcher"}
                </span>
              </div>
              <ChevronRight className="size-4 text-muted-foreground" />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-52" align="end" side="right" sideOffset={8}>
              <DropdownMenuGroup>
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium">{getUserName()}</p>
                    <p className="text-xs text-muted-foreground">{user?.email}</p>
                  </div>
                </DropdownMenuLabel>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />

              {/* Theme Switcher */}
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <Sun className="mr-2 size-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                  <Moon className="absolute mr-2 size-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                  <span className="ml-6">{t("settings.theme.label")}</span>
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  <DropdownMenuItem onClick={() => setTheme("light")}>
                    <Sun className="mr-2 size-4" />
                    {t("settings.theme.light")}
                    {theme === "light" && " ✓"}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setTheme("dark")}>
                    <Moon className="mr-2 size-4" />
                    {t("settings.theme.dark")}
                    {theme === "dark" && " ✓"}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setTheme("system")}>
                    <Settings className="mr-2 size-4" />
                    {t("settings.theme.system")}
                    {theme === "system" && " ✓"}
                  </DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuSub>

              {/* Language Switcher */}
              <DropdownMenuSub>
                <DropdownMenuSubTrigger disabled={isChangingLocale}>
                  <Globe className="mr-2 size-4" />
                  <span>{t("settings.language.label")}</span>
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  {getSupportedLocales().map((loc) => {
                    const label = localeLabels[loc]?.[locale as keyof typeof localeLabels.de] || loc.toUpperCase();
                    return (
                      <DropdownMenuItem
                        key={loc}
                        onClick={() => switchLocale(loc)}
                        disabled={isChangingLocale}
                      >
                        {label}
                        {locale === loc && " ✓"}
                      </DropdownMenuItem>
                    );
                  })}
                </DropdownMenuSubContent>
              </DropdownMenuSub>

              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push(`/${locale}/dashboard/admin/settings/data-export`)}>
                <Settings className="mr-2 size-4" />
                <span>Settings</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push(`/${locale}/dashboard/admin/users`)}>
                <BuildingFilled className="mr-2 size-4" />
                <span>{t("nav.organizations")}</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                <LogOut className="mr-2 size-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 overflow-auto">{children}</div>
      </main>
    </div>
  );
}
