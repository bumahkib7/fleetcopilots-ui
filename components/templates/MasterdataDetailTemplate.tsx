// ============================================================================
// Masterdata Detail Template - Clean shadcn/Vercel-style
// ============================================================================
// Reusable template for all masterdata detail/view pages
// Features: Tabs, action buttons, info cards, clean design
// ============================================================================

"use client";

import { ArrowLeft, Edit, Trash2, MoreHorizontal } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";

// ============================================================================
// Types
// ============================================================================

export interface DetailField {
  labelDE: string;
  labelEN: string;
  value: string | number | React.ReactNode;
  fullWidth?: boolean;
}

export interface DetailSection {
  titleDE: string;
  titleEN: string;
  descriptionDE?: string;
  descriptionEN?: string;
  fields: DetailField[];
}

export interface TabSection {
  id: string;
  labelDE: string;
  labelEN: string;
  content: React.ReactNode;
}

export interface MasterdataDetailTemplateProps {
  // Page metadata
  title: string;
  titleDE: string;
  subtitle?: string;
  subtitleDE?: string;

  // Icon component (Fluent Color Icon)
  icon: React.ComponentType<{ className?: string; width?: number; height?: number }>;

  // Status badge (optional)
  status?: {
    labelDE: string;
    labelEN: string;
    variant?: "default" | "secondary" | "destructive" | "outline";
  };

  // Actions
  onBack?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  additionalActions?: Array<{
    labelDE: string;
    labelEN: string;
    onClick: () => void;
    icon?: React.ComponentType<{ className?: string }>;
  }>;

  // Content
  sections?: DetailSection[];
  tabs?: TabSection[];

  // Loading state
  isLoading?: boolean;
}

// ============================================================================
// Component
// ============================================================================

export function MasterdataDetailTemplate({
  title,
  titleDE,
  subtitle,
  subtitleDE,
  icon: Icon,
  status,
  onBack,
  onEdit,
  onDelete,
  additionalActions = [],
  sections = [],
  tabs = [],
  isLoading = false,
}: MasterdataDetailTemplateProps) {
  const router = useRouter();
  const locale = "de"; // TODO: Get from LocalizationContext when available

  // Localized content
  const pageTitle = locale === "de" ? titleDE : title;
  const pageSubtitle = subtitle && (locale === "de" ? subtitleDE : subtitle);
  const statusLabel = status && (locale === "de" ? status.labelDE : status.labelEN);

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      router.back();
    }
  };

  if (isLoading) {
    return <MasterdataDetailSkeleton />;
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 md:p-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <Button variant="ghost" size="icon" onClick={handleBack} className="mt-1">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex items-start gap-3">
            <Icon width={48} height={48} className="mt-1" />
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h1 className="text-3xl font-semibold tracking-tight">{pageTitle}</h1>
                {status && (
                  <Badge variant={status.variant || "default"}>{statusLabel}</Badge>
                )}
              </div>
              {pageSubtitle && (
                <p className="text-sm text-muted-foreground">{pageSubtitle}</p>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {onEdit && (
            <Button variant="outline" onClick={onEdit} className="gap-2">
              <Edit className="h-4 w-4" />
              {locale === "de" ? "Bearbeiten" : "Edit"}
            </Button>
          )}
          {onDelete && (
            <Button variant="destructive" onClick={onDelete} className="gap-2">
              <Trash2 className="h-4 w-4" />
              {locale === "de" ? "Löschen" : "Delete"}
            </Button>
          )}
          {additionalActions.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {additionalActions.map((action, index) => (
                  <DropdownMenuItem key={index} onClick={action.onClick}>
                    {action.icon && <action.icon className="mr-2 h-4 w-4" />}
                    {locale === "de" ? action.labelDE : action.labelEN}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      {/* Content - Tabs or Sections */}
      {tabs.length > 0 ? (
        <Tabs defaultValue={tabs[0]?.id} className="w-full">
          <TabsList>
            {tabs.map((tab) => (
              <TabsTrigger key={tab.id} value={tab.id}>
                {locale === "de" ? tab.labelDE : tab.labelEN}
              </TabsTrigger>
            ))}
          </TabsList>
          {tabs.map((tab) => (
            <TabsContent key={tab.id} value={tab.id} className="mt-6">
              {tab.content}
            </TabsContent>
          ))}
        </Tabs>
      ) : (
        <div className="space-y-6">
          {sections.map((section, sectionIndex) => (
            <Card key={sectionIndex} className="shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">
                  {locale === "de" ? section.titleDE : section.titleEN}
                </CardTitle>
                {section.descriptionDE && section.descriptionEN && (
                  <CardDescription>
                    {locale === "de" ? section.descriptionDE : section.descriptionEN}
                  </CardDescription>
                )}
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2">
                  {section.fields.map((field, fieldIndex) => (
                    <div
                      key={fieldIndex}
                      className={field.fullWidth ? "md:col-span-2" : ""}
                    >
                      <div className="space-y-1">
                        <p className="text-sm font-medium text-muted-foreground">
                          {locale === "de" ? field.labelDE : field.labelEN}
                        </p>
                        <p className="text-sm font-medium">{field.value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// Loading Skeleton
// ============================================================================

function MasterdataDetailSkeleton() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-4 md:p-8">
      {/* Header Skeleton */}
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-4">
          <Skeleton className="h-10 w-10" />
          <div className="flex items-start gap-3">
            <Skeleton className="h-12 w-12 rounded-lg" />
            <div className="space-y-2">
              <Skeleton className="h-8 w-[300px]" />
              <Skeleton className="h-4 w-[200px]" />
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-10 w-[100px]" />
          <Skeleton className="h-10 w-[100px]" />
        </div>
      </div>

      {/* Content Skeleton */}
      <div className="space-y-6">
        <Card className="shadow-sm">
          <CardHeader>
            <Skeleton className="h-6 w-[200px]" />
            <Skeleton className="h-4 w-[300px]" />
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-4 w-[120px]" />
                  <Skeleton className="h-5 w-full" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
