import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@pdftoolkit/utils";

export const badgeVariants = cva(
  "inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium tracking-tight border",
  {
    variants: {
      variant: {
        neutral:
          "bg-[var(--color-background)] text-[var(--color-muted)] border-[var(--color-border)]",
        pdf: "bg-[#fef2f2] text-[#e5322d] border-[#e5322d]/20",
        image: "bg-[#EFF6FF] text-[#2563EB] border-[#2563EB]/20",
        compression: "bg-[#F5F3FF] text-[#7C3AED] border-[#7C3AED]/20",
        conversion: "bg-[#F0F9FF] text-[#0369A1] border-[#0369A1]/20",
        security: "bg-[#F4F4F5] text-[#3F3F46] border-[#3F3F46]/20",
        application: "bg-[#FFF7ED] text-[#C2410C] border-[#C2410C]/20",
        success: "bg-[#F0FDF4] text-[#15803D] border-[#15803D]/20",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant, className }))} {...props} />;
}
