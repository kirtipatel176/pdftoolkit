import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@pdftoolkit/utils";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        primary:
          "bg-[var(--color-primary)] text-[var(--color-primary-foreground)] hover:bg-[var(--color-primary-hover)] rounded-[var(--radius-button)] h-10 px-3 text-sm",
        secondary:
          "bg-transparent text-[var(--color-body)] border border-[var(--color-border)] hover:bg-[var(--color-tertiary)]/50 rounded-[var(--radius-sm)] h-10 px-3 text-sm",
        tertiary:
          "bg-transparent text-[var(--color-body)] hover:text-[var(--color-heading)] rounded-none p-0 text-sm font-normal",
        ghost:
          "bg-transparent text-[var(--color-body)] hover:text-[var(--color-heading)] hover:bg-[var(--color-tertiary)]/50 rounded-[var(--radius-sm)] h-9 px-3 text-sm font-medium",
        subtle:
          "bg-[var(--color-primary-light)] text-[var(--color-primary)] hover:bg-[var(--color-primary)]/15 rounded-[var(--radius-button)] h-9 px-3 text-sm",
      },
      size: {
        default: "",
        sm: "h-9 px-3 text-xs",
        lg: "h-11 px-5 text-base",
        icon: "h-9 w-9 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = "button", ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
