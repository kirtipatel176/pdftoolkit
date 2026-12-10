"use client";

import * as React from "react";
import { ExternalLink } from "lucide-react";
import { ADSTERRA_SMARTLINK } from "@pdftoolkit/config";
import { canRenderSmartlink } from "@/lib/ads/adsterra-provider";
import { isSafeAdsterraLinkUrl } from "@/lib/ads/ad-security";

export function AdsterraSmartlink({
  active,
  className = "",
}: {
  active: boolean;
  className?: string;
}) {
  if (
    !active ||
    !canRenderSmartlink() ||
    !isSafeAdsterraLinkUrl(ADSTERRA_SMARTLINK.url)
  ) {
    return null;
  }

  return (
    <a
      href={ADSTERRA_SMARTLINK.url}
      target="_blank"
      rel={ADSTERRA_SMARTLINK.rel}
      className={`inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-medium text-[var(--color-muted)] hover:text-[var(--color-heading)] ${className}`}
    >
      <span>{ADSTERRA_SMARTLINK.label}</span>
      <ExternalLink className="h-3 w-3" aria-hidden="true" />
    </a>
  );
}
