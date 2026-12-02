import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-[4px] border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
  {
    variants: {
      variant: {
        neutral:
          "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)]",
        brand:
          "border-[var(--color-primary-200)] bg-[var(--color-primary-50)] text-[var(--color-primary)]",
        success:
          "border-[#BBF7D0] bg-[var(--color-success-bg)] text-[var(--color-success)]",
        warning:
          "border-[#FDE68A] bg-[var(--color-warning-bg)] text-[var(--color-warning)]",
        error:
          "border-[#FECACA] bg-[var(--color-error-bg)] text-[var(--color-error)]",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
