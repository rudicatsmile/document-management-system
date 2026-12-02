import * as React from "react";
import { cn } from "@/lib/utils";

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={cn(
          "flex min-h-[88px] w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-page)] px-3 py-2 text-base text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] transition-colors duration-150 focus-visible:outline-none focus-visible:border-[var(--color-primary)] focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[var(--color-surface)] disabled:opacity-60 aria-[invalid=true]:border-[var(--color-error)] aria-[invalid=true]:focus-visible:ring-[var(--color-error)] md:text-sm",
          className,
        )}
        {...props}
      />
    );
  },
);
Textarea.displayName = "Textarea";

export { Textarea };
