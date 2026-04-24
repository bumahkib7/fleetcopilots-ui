"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { useTranslations, useLocale } from "next-intl";
import Link from "next/link";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import { businessGoals } from "@/lib/navigation";
import { ChevronRight, Building2, LogOut, ChevronDown, Truck } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuthStore } from "@/stores/auth-store";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export function DashboardSidebar() {
  const pathname = usePathname();
  const t = useTranslations();
  const locale = useLocale();
  const { user, logout } = useAuthStore();
  const router = useRouter();
  
  // 1. DERIVE SELECTED GOAL FROM URL (Source of Truth)
  const selectedGoalId = React.useMemo(() => {
    const parts = pathname.split('/').filter(Boolean);
    // Path: /[locale]/dashboard/[goal] or /[locale]/execution
    if (parts.length >= 3 && parts[1] === 'dashboard') {
      const goal = parts[2];
      // Map some legacy/specific paths to business goals
      if (goal === 'cockpit') return 'planning';
      if (goal === 'settings') return 'admin';
      if (goal === 'billing') return 'finance';
      if (goal === 'maintenance') return 'compliance';
      if (goal === 'analytics') return 'analytics';
      return goal;
    }
    if (parts.length >= 2 && parts[1] === 'execution') return 'execution';
    return 'planning'; // Default fallback
  }, [pathname]);

  const [openActions, setOpenActions] = React.useState<string[]>([]);
  const [openGroups, setOpenGroups] = React.useState<string[]>(["business-partners", "fleet-management", "operations", "catalog"]);

  const selectedGoal = businessGoals.find(g => g.id === selectedGoalId) || businessGoals[0];

  const toggleAction = (title: string) => {
    setOpenActions((prev) =>
      prev.includes(title) ? prev.filter((item) => item !== title) : [...prev, title]
    );
  };

  const toggleGroup = (groupId: string) => {
    setOpenGroups((prev) =>
      prev.includes(groupId) ? prev.filter((id) => id !== groupId) : [...prev, groupId]
    );
  };

  const handleLogout = () => {
    logout();
    toast.success(t("dashboard.logoutSuccess"));
    router.push(`/${locale}`);
  };

  const getUserInitials = (name: string) => {
    return name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) || "FC";
  };

  return (
    <Sidebar 
      collapsible="none" 
      className="border-r w-[280px] bg-sidebar flex flex-col h-full"
    >
      <SidebarHeader className="border-b h-16 justify-center px-6 shrink-0">
        <Link href={`/${locale}/dashboard/cockpit`} className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
            <Truck className="size-5" strokeWidth={2.5} />
          </div>
          <div className="flex flex-col">
            <span className="text-base font-bold leading-tight tracking-tight">FleetCopilots</span>
            <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-[0.1em] mt-0.5">
              {t("nav.tagline")}
            </span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent className="flex-1 flex flex-col overflow-hidden">
        {/* UPPER PART: DYNAMIC ACTIONS (Derives from URL-based goal) */}
        <SidebarGroup className="flex-1 overflow-auto py-4 px-2">
          <div className="px-4 mb-3">
            <h2 className="text-[11px] font-bold text-muted-foreground/50 uppercase tracking-[0.2em]">
              {t(selectedGoal.translationKey)}
            </h2>
          </div>
          <SidebarGroupContent>
            <SidebarMenu>
              {selectedGoalId === 'masterdata' ? (
                // Organized Masterdata Groups
                <>
                  {/* Business Partners Group */}
                  <div className="mb-4">
                    <div
                      onClick={() => toggleGroup('business-partners')}
                      className="px-4 py-1.5 mb-1 flex items-center justify-between cursor-pointer group hover:bg-sidebar-accent/30 rounded-md transition-all duration-200"
                    >
                      <span className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-[0.15em]">
                        Business Partners
                      </span>
                      <ChevronDown className={`size-3.5 text-muted-foreground/50 transition-transform duration-300 ${openGroups.includes('business-partners') ? "rotate-180" : ""}`} />
                    </div>
                    {openGroups.includes('business-partners') && (
                      <div className="space-y-0.5 overflow-hidden animate-in slide-in-from-top-1 duration-300">
                        {selectedGoal.actions.filter(a => ['Business Partners'].includes(a.title)).map((action) => (
                          <SidebarMenuItem key={action.title} className="px-1">
                            {action.children ? (
                              <>
                                <SidebarMenuButton
                                  onClick={() => toggleAction(action.title)}
                                  isActive={pathname === `/${locale}${action.href}` || pathname.startsWith(`/${locale}${action.href}/`)}
                                  className="w-full justify-between hover:bg-sidebar-accent/50 h-10 px-3 rounded-lg transition-all duration-200 data-[active=true]:bg-primary/10 data-[active=true]:border-l-2 data-[active=true]:border-primary"
                                >
                                  <div className="flex items-center gap-3">
                                    <action.icon className="size-5" width={20} height={20} />
                                    <span className="font-semibold text-sm">{t(action.translationKey)}</span>
                                  </div>
                                  <ChevronDown className={`size-4 transition-transform duration-300 ${openActions.includes(action.title) ? "rotate-180" : ""}`} />
                                </SidebarMenuButton>
                                {openActions.includes(action.title) && (
                                  <SidebarMenuSub className="ml-5 mt-1 border-l-2 border-sidebar-border/30 pl-3 gap-0.5 overflow-hidden animate-in slide-in-from-top-1 duration-200">
                                    {action.children.map((child) => (
                                      <SidebarMenuSubItem key={child.href}>
                                        <SidebarMenuSubButton
                                          asChild
                                          isActive={pathname === `/${locale}${child.href}`}
                                          className="text-[13px] py-2 h-9 font-medium hover:bg-sidebar-accent/50 rounded-md transition-all duration-200 data-[active=true]:bg-primary/10 data-[active=true]:text-primary data-[active=true]:font-semibold"
                                        >
                                          <Link href={`/${locale}${child.href}`}>
                                            {t(child.translationKey)}
                                          </Link>
                                        </SidebarMenuSubButton>
                                      </SidebarMenuSubItem>
                                    ))}
                                  </SidebarMenuSub>
                                )}
                              </>
                            ) : (
                              <SidebarMenuButton
                                asChild
                                isActive={pathname === `/${locale}${action.href}`}
                                className="hover:bg-sidebar-accent/50 h-10 px-3 rounded-lg transition-all duration-200 data-[active=true]:bg-primary/10 data-[active=true]:border-l-2 data-[active=true]:border-primary"
                              >
                                <Link href={`/${locale}${action.href}`} className="flex items-center gap-3">
                                  <action.icon className="size-5" width={20} height={20} />
                                  <span className="font-semibold text-sm">{t(action.translationKey)}</span>
                                </Link>
                              </SidebarMenuButton>
                            )}
                          </SidebarMenuItem>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Fleet Management Group */}
                  <div className="mb-4">
                    <div
                      onClick={() => toggleGroup('fleet-management')}
                      className="px-4 py-1.5 mb-1 flex items-center justify-between cursor-pointer group hover:bg-sidebar-accent/30 rounded-md transition-all duration-200"
                    >
                      <span className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-[0.15em]">
                        Fleet Management
                      </span>
                      <ChevronDown className={`size-3.5 text-muted-foreground/50 transition-transform duration-300 ${openGroups.includes('fleet-management') ? "rotate-180" : ""}`} />
                    </div>
                    {openGroups.includes('fleet-management') && (
                      <div className="space-y-0.5 overflow-hidden animate-in slide-in-from-top-1 duration-300">
                        {selectedGoal.actions.filter(a => ['Drivers', 'Vehicles', 'Equipment'].includes(a.title)).map((action) => (
                          <SidebarMenuItem key={action.title} className="px-1">
                            {action.children ? (
                              <>
                                <SidebarMenuButton
                                  onClick={() => toggleAction(action.title)}
                                  isActive={pathname === `/${locale}${action.href}` || pathname.startsWith(`/${locale}${action.href}/`)}
                                  className="w-full justify-between hover:bg-sidebar-accent/50 h-10 px-3 rounded-lg transition-all duration-200 data-[active=true]:bg-primary/10 data-[active=true]:border-l-2 data-[active=true]:border-primary"
                                >
                                  <div className="flex items-center gap-3">
                                    <action.icon className="size-5" width={20} height={20} />
                                    <span className="font-semibold text-sm">{t(action.translationKey)}</span>
                                  </div>
                                  <ChevronDown className={`size-4 transition-transform duration-300 ${openActions.includes(action.title) ? "rotate-180" : ""}`} />
                                </SidebarMenuButton>
                                {openActions.includes(action.title) && (
                                  <SidebarMenuSub className="ml-5 mt-1 border-l-2 border-sidebar-border/30 pl-3 gap-0.5 overflow-hidden animate-in slide-in-from-top-1 duration-200">
                                    {action.children.map((child) => (
                                      <SidebarMenuSubItem key={child.href}>
                                        <SidebarMenuSubButton
                                          asChild
                                          isActive={pathname === `/${locale}${child.href}`}
                                          className="text-[13px] py-2 h-9 font-medium hover:bg-sidebar-accent/50 rounded-md transition-all duration-200 data-[active=true]:bg-primary/10 data-[active=true]:text-primary data-[active=true]:font-semibold"
                                        >
                                          <Link href={`/${locale}${child.href}`}>
                                            {t(child.translationKey)}
                                          </Link>
                                        </SidebarMenuSubButton>
                                      </SidebarMenuSubItem>
                                    ))}
                                  </SidebarMenuSub>
                                )}
                              </>
                            ) : (
                              <SidebarMenuButton
                                asChild
                                isActive={pathname === `/${locale}${action.href}`}
                                className="hover:bg-sidebar-accent/50 h-10 px-3 rounded-lg transition-all duration-200 data-[active=true]:bg-primary/10 data-[active=true]:border-l-2 data-[active=true]:border-primary"
                              >
                                <Link href={`/${locale}${action.href}`} className="flex items-center gap-3">
                                  <action.icon className="size-5" width={20} height={20} />
                                  <span className="font-semibold text-sm">{t(action.translationKey)}</span>
                                </Link>
                              </SidebarMenuButton>
                            )}
                          </SidebarMenuItem>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Operations Group */}
                  <div className="mb-4">
                    <div
                      onClick={() => toggleGroup('operations')}
                      className="px-4 py-1.5 mb-1 flex items-center justify-between cursor-pointer group hover:bg-sidebar-accent/30 rounded-md transition-all duration-200"
                    >
                      <span className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-[0.15em]">
                        Operations
                      </span>
                      <ChevronDown className={`size-3.5 text-muted-foreground/50 transition-transform duration-300 ${openGroups.includes('operations') ? "rotate-180" : ""}`} />
                    </div>
                    {openGroups.includes('operations') && (
                      <div className="space-y-0.5 overflow-hidden animate-in slide-in-from-top-1 duration-300">
                        {selectedGoal.actions.filter(a => ['Locations', 'Operating Hours'].includes(a.title)).map((action) => (
                          <SidebarMenuItem key={action.title} className="px-1">
                            <SidebarMenuButton
                              asChild
                              isActive={pathname === `/${locale}${action.href}`}
                              className="hover:bg-sidebar-accent/50 h-10 px-3 rounded-lg transition-all duration-200 data-[active=true]:bg-primary/10 data-[active=true]:border-l-2 data-[active=true]:border-primary"
                            >
                              <Link href={`/${locale}${action.href}`} className="flex items-center gap-3">
                                <action.icon className="size-5" width={20} height={20} />
                                <span className="font-semibold text-sm">{t(action.translationKey)}</span>
                              </Link>
                            </SidebarMenuButton>
                          </SidebarMenuItem>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Catalog Group */}
                  <div className="mb-2">
                    <div
                      onClick={() => toggleGroup('catalog')}
                      className="px-4 py-1.5 mb-1 flex items-center justify-between cursor-pointer group hover:bg-sidebar-accent/30 rounded-md transition-all duration-200"
                    >
                      <span className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-[0.15em]">
                        Catalog
                      </span>
                      <ChevronDown className={`size-3.5 text-muted-foreground/50 transition-transform duration-300 ${openGroups.includes('catalog') ? "rotate-180" : ""}`} />
                    </div>
                    {openGroups.includes('catalog') && (
                      <div className="space-y-0.5 overflow-hidden animate-in slide-in-from-top-1 duration-300">
                        {selectedGoal.actions.filter(a => ['Product Catalog', 'Rate Cards'].includes(a.title)).map((action) => (
                          <SidebarMenuItem key={action.title} className="px-1">
                            <SidebarMenuButton
                              asChild
                              isActive={pathname === `/${locale}${action.href}`}
                              className="hover:bg-sidebar-accent/50 h-10 px-3 rounded-lg transition-all duration-200 data-[active=true]:bg-primary/10 data-[active=true]:border-l-2 data-[active=true]:border-primary"
                            >
                              <Link href={`/${locale}${action.href}`} className="flex items-center gap-3">
                                <action.icon className="size-5" width={20} height={20} />
                                <span className="font-semibold text-sm">{t(action.translationKey)}</span>
                              </Link>
                            </SidebarMenuButton>
                          </SidebarMenuItem>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              ) : (
                // Default rendering for other sections
                <>
                  {selectedGoal.actions.map((action) => {
                    const hasChildren = action.children && action.children.length > 0;
                    const isOpen = openActions.includes(action.title);
                    const isActive = pathname === `/${locale}${action.href}` || pathname.startsWith(`/${locale}${action.href}/`);

                    return (
                      <SidebarMenuItem key={action.title} className="px-1 mb-0.5">
                        {hasChildren ? (
                          <>
                            <SidebarMenuButton
                              onClick={() => toggleAction(action.title)}
                              isActive={isActive}
                              className="w-full justify-between hover:bg-sidebar-accent/50 h-10 px-3 rounded-lg transition-all duration-200 data-[active=true]:bg-primary/10 data-[active=true]:border-l-2 data-[active=true]:border-primary"
                            >
                              <div className="flex items-center gap-3">
                                <action.icon className="size-5" width={20} height={20} />
                                <span className="font-semibold text-sm">{t(action.translationKey)}</span>
                              </div>
                              <ChevronDown className={`size-4 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
                            </SidebarMenuButton>
                            {isOpen && (
                              <SidebarMenuSub className="ml-5 mt-1 border-l-2 border-sidebar-border/30 pl-3 gap-0.5 overflow-hidden animate-in slide-in-from-top-1 duration-200">
                                {action.children!.map((child) => (
                                  <SidebarMenuSubItem key={child.href}>
                                    <SidebarMenuSubButton
                                      asChild
                                      isActive={pathname === `/${locale}${child.href}`}
                                      className="text-[13px] py-2 h-9 font-medium hover:bg-sidebar-accent/50 rounded-md transition-all duration-200 data-[active=true]:bg-primary/10 data-[active=true]:text-primary data-[active=true]:font-semibold"
                                    >
                                      <Link href={`/${locale}${child.href}`}>
                                        {t(child.translationKey)}
                                      </Link>
                                    </SidebarMenuSubButton>
                                  </SidebarMenuSubItem>
                                ))}
                              </SidebarMenuSub>
                            )}
                          </>
                        ) : (
                          <SidebarMenuButton
                            asChild
                            isActive={isActive}
                            className="hover:bg-sidebar-accent/50 h-10 px-3 rounded-lg transition-all duration-200 data-[active=true]:bg-primary/10 data-[active=true]:border-l-2 data-[active=true]:border-primary"
                          >
                            <Link href={`/${locale}${action.href}`} className="flex items-center gap-3">
                              <action.icon className="size-5" width={20} height={20} />
                              <span className="font-semibold text-sm">{t(action.translationKey)}</span>
                            </Link>
                          </SidebarMenuButton>
                        )}
                      </SidebarMenuItem>
                    );
                  })}
                </>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* LOWER PART: STATIC BUSINESS GOALS (Navigation-based) */}
        <SidebarGroup className="mt-auto border-t bg-sidebar-accent/5 p-4 shrink-0">
          <div className="flex items-center gap-3 mb-4 px-1">
            <span className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-[0.2em] whitespace-nowrap">
              Business Goals
            </span>
            <div className="h-px w-full bg-sidebar-border/50" />
          </div>
          <div className="grid grid-cols-5 gap-2">
            <TooltipProvider delayDuration={0}>
              {businessGoals.map((goal) => {
                const isActiveGoal = selectedGoalId === goal.id;
                // Navigate to the first action's href when clicking the goal icon
                const defaultHref = goal.actions[0]?.href || "/dashboard";

                return (
                  <Tooltip key={goal.id}>
                    <TooltipTrigger asChild>
                      <Link
                        href={`/${locale}${defaultHref}`}
                        className={`flex items-center justify-center aspect-square rounded-xl transition-all duration-300 ${
                          isActiveGoal
                            ? "bg-primary text-primary-foreground shadow-lg shadow-primary/30 scale-110 z-10" 
                            : "bg-background border border-sidebar-border/60 text-muted-foreground/60 hover:border-primary/40 hover:text-primary hover:bg-sidebar-accent/80"
                        }`}
                      >
                        <goal.icon className="size-5" />
                      </Link>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="font-bold py-1.5 px-3">
                      {t(goal.translationKey)}
                    </TooltipContent>
                  </Tooltip>
                );
              })}
            </TooltipProvider>
          </div>
        </SidebarGroup>
      </SidebarContent>

      {/* FOOTER: USER PROFILE */}
      <SidebarFooter className="border-t bg-sidebar-accent/10 p-3 shrink-0">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton size="lg" className="px-2 h-14 hover:bg-sidebar-accent/50 rounded-xl transition-all">
              <Avatar className="size-10 rounded-xl border-2 border-background shadow-sm">
                <AvatarFallback className="rounded-xl bg-primary/10 text-primary text-sm font-bold">
                  {getUserInitials(user?.name || "")}
                </AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight ml-3">
                <span className="truncate font-bold text-[13px]">{user?.name || "Guest"}</span>
                <span className="truncate text-[11px] text-muted-foreground font-medium">{user?.role || "Dispatcher"}</span>
              </div>
              <ChevronRight className="ml-auto size-4 text-muted-foreground/30" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-64 p-2 rounded-xl" align="end" side="right" sideOffset={16}>
            <DropdownMenuLabel className="p-2 font-normal">
              <div className="flex items-center gap-3 px-1 py-1 text-sm">
                <Avatar className="size-10 rounded-lg border">
                  <AvatarFallback className="rounded-lg bg-primary/10 text-primary text-sm font-bold">
                    {getUserInitials(user?.name || "")}
                  </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-bold">{user?.name}</span>
                  <span className="truncate text-xs text-muted-foreground">{user?.email}</span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="my-2" />
            <DropdownMenuItem onClick={() => router.push(`/${locale}/dashboard/admin`)} className="rounded-lg py-2.5 cursor-pointer font-medium">
              <Building2 className="mr-3 size-4 text-muted-foreground" />
              <span>{t("nav.organizations")}</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="my-2" />
            <DropdownMenuItem onClick={handleLogout} className="rounded-lg py-2.5 cursor-pointer font-semibold text-destructive focus:text-destructive focus:bg-destructive/10">
              <LogOut className="mr-3 size-4" />
              <span>{t("common.logout")}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
