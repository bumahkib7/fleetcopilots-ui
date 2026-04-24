// ============================================================================
// LoadingSpinner - Reusable loading indicator with size variants
// ============================================================================

import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const spinnerVariants = cva("animate-spin rounded-full border-primary border-t-transparent", {
  variants: {
    size: {
      sm: "h-4 w-4 border-2",
      md: "h-8 w-8 border-4",
      lg: "h-12 w-12 border-4",
      xl: "h-16 w-16 border-4",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

interface LoadingSpinnerProps extends VariantProps<typeof spinnerVariants> {
  className?: string;
  label?: string;
}

export function LoadingSpinner({ size, className, label }: LoadingSpinnerProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-2">
      <div className={cn(spinnerVariants({ size }), className)} />
      {label && <p className="text-sm text-muted-foreground">{label}</p>}
    </div>
  );
}
