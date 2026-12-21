import * as React from "react";
import { FileText } from "lucide-react";
import Link from "next/link";

interface BrandLogoProps {
  className?: string;
  fullNavigation?: boolean;
}

export function BrandLogo({
  className = "",
  fullNavigation = false,
}: BrandLogoProps) {
  const LogoLink = fullNavigation ? "a" : Link;
  return (
    <LogoLink
      {...(fullNavigation ? {} : { prefetch: false })}
      href="/"
      className={`inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] rounded-md ${className}`}
      aria-label="PDFToolkit — Every file. Made simple."
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-primary)] text-[var(--color-primary-foreground)]">
        <FileText className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-lg font-bold tracking-tight text-[var(--color-heading)]">
          PDFToolkit
        </span>
        <span className="hidden 2xl:block text-[11px] font-medium text-[var(--color-muted)]">
          Every file. Made simple.
        </span>
      </span>
    </LogoLink>
  );
}
