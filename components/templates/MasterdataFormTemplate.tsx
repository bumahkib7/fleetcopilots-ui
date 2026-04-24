// ============================================================================
// Masterdata Form Template - Clean shadcn/Vercel-style
// ============================================================================
// Reusable template for all masterdata create/edit forms
// Features: Form validation, step indicator, action buttons, clean design
// ============================================================================

"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { SaveIcon, ArrowUndoIcon } from "@/components/icons/fluent-color-icons";

// ============================================================================
// Types
// ============================================================================

export type FieldType = "text" | "email" | "number" | "textarea" | "select" | "checkbox" | "custom";

export interface FormField {
  id: string;
  labelDE: string;
  labelEN: string;
  type: FieldType;
  placeholderDE?: string;
  placeholderEN?: string;
  descriptionDE?: string;
  descriptionEN?: string;
  required?: boolean;
  fullWidth?: boolean;
  options?: Array<{ value: string; labelDE: string; labelEN: string }>;
  customComponent?: React.ReactNode;
}

export interface FormSection {
  titleDE: string;
  titleEN: string;
  descriptionDE?: string;
  descriptionEN?: string;
  fields: FormField[];
}

export interface MasterdataFormTemplateProps {
  // Page metadata
  title: string;
  titleDE: string;
  description?: string;
  descriptionDE?: string;
  mode: "create" | "edit";

  // Icon component (Fluent Color Icon)
  icon: React.ComponentType<{ className?: string; width?: number; height?: number }>;

  // Form configuration
  sections: FormSection[];

  // Form state
  values: Record<string, unknown>;
  onChange: (field: string, value: unknown) => void;
  errors?: Record<string, string>;

  // Actions
  onBack?: () => void;
  onSubmit: () => void | Promise<void>;
  onCancel?: () => void;

  // Loading state
  isLoading?: boolean;
  isSubmitting?: boolean;

  // Info card (optional)
  infoCard?: {
    titleDE: string;
    titleEN: string;
    descriptionDE: string;
    descriptionEN: string;
    points?: Array<{ de: string; en: string }>;
  };
}

// ============================================================================
// Component
// ============================================================================

export function MasterdataFormTemplate({
  title,
  titleDE,
  description,
  descriptionDE,
  mode,
  icon: Icon,
  sections,
  values,
  onChange,
  errors = {},
  onBack,
  onSubmit,
  onCancel,
  isLoading = false,
  isSubmitting = false,
  infoCard,
}: MasterdataFormTemplateProps) {
  const router = useRouter();
  const locale = "de"; // TODO: Get from LocalizationContext when available

  // Localized content
  const pageTitle = locale === "de" ? titleDE : title;
  const pageDescription = description && (locale === "de" ? descriptionDE : description);
  const submitButtonText =
    locale === "de"
      ? mode === "create"
        ? "Erstellen"
        : "Speichern"
      : mode === "create"
        ? "Create"
        : "Save";
  const cancelButtonText = locale === "de" ? "Abbrechen" : "Cancel";

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      router.back();
    }
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    } else {
      router.back();
    }
  };

  if (isLoading) {
    return <MasterdataFormSkeleton />;
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 md:p-8">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Button variant="ghost" size="icon" onClick={handleBack} className="mt-1">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex items-start gap-3 flex-1">
          <Icon width={48} height={48} className="mt-1" />
          <div className="space-y-1 flex-1">
            <h1 className="text-3xl font-semibold tracking-tight">{pageTitle}</h1>
            {pageDescription && (
              <p className="text-sm text-muted-foreground">{pageDescription}</p>
            )}
          </div>
        </div>
      </div>

      {/* Info Card (Optional) */}
      {infoCard && (
        <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900 shadow-sm">
          <CardHeader>
            <CardTitle className="text-blue-900 dark:text-blue-100">
              {locale === "de" ? infoCard.titleDE : infoCard.titleEN}
            </CardTitle>
            <CardDescription className="text-blue-800 dark:text-blue-200">
              {locale === "de" ? infoCard.descriptionDE : infoCard.descriptionEN}
            </CardDescription>
          </CardHeader>
          {infoCard.points && infoCard.points.length > 0 && (
            <CardContent>
              <ul className="space-y-2 text-sm text-blue-900 dark:text-blue-100">
                {infoCard.points.map((point, index) => (
                  <li key={index}>• {locale === "de" ? point.de : point.en}</li>
                ))}
              </ul>
            </CardContent>
          )}
        </Card>
      )}

      {/* Form Sections */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        className="space-y-6"
      >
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
              <div className="grid gap-6 md:grid-cols-2">
                {section.fields.map((field) => (
                  <div
                    key={field.id}
                    className={field.fullWidth ? "md:col-span-2" : ""}
                  >
                    <FormFieldRenderer
                      field={field}
                      value={values[field.id]}
                      onChange={(value) => onChange(field.id, value)}
                      error={errors[field.id]}
                      locale={locale}
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}

        {/* Action Buttons */}
        <Card className="shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                disabled={isSubmitting}
                className="gap-2"
              >
                <ArrowUndoIcon width={16} height={16} />
                {cancelButtonText}
              </Button>
              <Button type="submit" disabled={isSubmitting} className="gap-2">
                <SaveIcon width={16} height={16} />
                {isSubmitting
                  ? locale === "de"
                    ? "Wird gespeichert..."
                    : "Saving..."
                  : submitButtonText}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}

// ============================================================================
// Form Field Renderer
// ============================================================================

interface FormFieldRendererProps {
  field: FormField;
  value: unknown;
  onChange: (value: unknown) => void;
  error: string | undefined;
  locale: string;
}

function FormFieldRenderer({
  field,
  value,
  onChange,
  error,
  locale,
}: FormFieldRendererProps) {
  const label = locale === "de" ? field.labelDE : field.labelEN;
  const placeholder =
    field.placeholderDE && field.placeholderEN
      ? locale === "de"
        ? field.placeholderDE
        : field.placeholderEN
      : undefined;
  const description =
    field.descriptionDE && field.descriptionEN
      ? locale === "de"
        ? field.descriptionDE
        : field.descriptionEN
      : undefined;

  if (field.type === "custom" && field.customComponent) {
    return <>{field.customComponent}</>;
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={field.id}>
        {label}
        {field.required && <span className="text-destructive ml-1">*</span>}
      </Label>

      {field.type === "text" || field.type === "email" || field.type === "number" ? (
        <Input
          id={field.id}
          type={field.type}
          value={(value as string | number) || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={field.required}
          className={error ? "border-destructive" : ""}
        />
      ) : field.type === "textarea" ? (
        <Textarea
          id={field.id}
          value={(value as string) || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={field.required}
          className={error ? "border-destructive" : ""}
          rows={4}
        />
      ) : field.type === "select" && field.options ? (
        <Select value={(value as string) || ""} onValueChange={onChange}>
          <SelectTrigger id={field.id} className={error ? "border-destructive" : ""}>
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent>
            {field.options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {locale === "de" ? option.labelDE : option.labelEN}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : field.type === "checkbox" ? (
        <div className="flex items-center space-x-2">
          <Checkbox
            id={field.id}
            checked={!!value}
            onCheckedChange={onChange}
          />
          <Label htmlFor={field.id} className="font-normal cursor-pointer">
            {description}
          </Label>
        </div>
      ) : null}

      {description && field.type !== "checkbox" && (
        <p className="text-sm text-muted-foreground">{description}</p>
      )}

      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}

// ============================================================================
// Loading Skeleton
// ============================================================================

function MasterdataFormSkeleton() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-4 md:p-8">
      {/* Header Skeleton */}
      <div className="flex items-start gap-4">
        <Skeleton className="h-10 w-10" />
        <div className="flex items-start gap-3 flex-1">
          <Skeleton className="h-12 w-12 rounded-lg" />
          <div className="space-y-2 flex-1">
            <Skeleton className="h-8 w-[300px]" />
            <Skeleton className="h-4 w-[400px]" />
          </div>
        </div>
      </div>

      {/* Form Skeleton */}
      <Card className="shadow-sm">
        <CardHeader>
          <Skeleton className="h-6 w-[200px]" />
          <Skeleton className="h-4 w-[300px]" />
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-4 w-[120px]" />
                <Skeleton className="h-10 w-full" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons Skeleton */}
      <Card className="shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-center justify-end gap-3">
            <Skeleton className="h-10 w-[100px]" />
            <Skeleton className="h-10 w-[100px]" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
