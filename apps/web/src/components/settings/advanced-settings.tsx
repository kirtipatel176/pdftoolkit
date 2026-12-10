"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";

export function AdvancedSettingsAccordion({
  title = "Advanced Settings",
  defaultOpen = false,
  children,
}: {
  title?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  return (
    <details
      open={defaultOpen}
      className="group rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] p-3"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-semibold text-[var(--color-heading)]">
        <span>{title}</span>
        <ChevronDown
          className="h-4 w-4 text-[var(--color-muted)] transition-transform group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>
      <div className="mt-3 space-y-3 border-t border-[var(--color-border)] pt-3">
        {children}
      </div>
    </details>
  );
}
