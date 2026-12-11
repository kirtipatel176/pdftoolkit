"use client";

import * as React from "react";
import { ExternalLink } from "lucide-react";
import { ADSTERRA_SMARTLINK } from "@pdftoolkit/config";
import { canRenderSmartlink } from "@/lib/ads/adsterra-provider";
import { useAdvertisementContext } from "./advertisement-provider";

export function AdsterraSmartlink({ active }: { active: boolean }) {
  const { consentGranted } = useAdvertisementContext();
  if (!active || !consentGranted || !canRenderSmartlink()) {
    return null;
  }

  return (
    <div className="space-y-2 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-background)] p-3">
      <p className="text-xs text-[var(--color-muted)]">
        Sponsors help keep PDFToolkit free. Your file stays ready in this tab.
      </p>
      <a
        href={ADSTERRA_SMARTLINK.url}
        target="_blank"
        rel={ADSTERRA_SMARTLINK.rel}
        className="inline-flex min-h-9 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-medium text-[var(--color-heading)] hover:border-[var(--color-primary)]"
      >
        <span>{ADSTERRA_SMARTLINK.label}</span>
        <ExternalLink className="h-3 w-3" aria-hidden="true" />
      </a>
    </div>
  );
}
