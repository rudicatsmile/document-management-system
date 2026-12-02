import * as React from "react";
import { cn } from "@/lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-10 w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-page)] px-3 py-2 text-base text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] transition-colors duration-150 focus-visible:outline-none focus-visible:border-[var(--color-primary)] focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[var(--color-surface)] disabled:opacity-60 aria-[invalid=true]:border-[var(--color-error)] aria-[invalid=true]:focus-visible:ring-[var(--color-error)] md:text-sm",
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export { Input };
