"use client";

import { ADSTERRA_SMARTLINK } from "@pdftoolkit/config";
import { ExternalLink } from "lucide-react";
import { usePathname } from "next/navigation";
import {
  canRenderSmartlink,
  isLiveAdsterraActive,
} from "@/lib/ads/adsterra-provider";
import { useAdvertisementContext } from "./advertisement-provider";

export function SponsoredToolLink() {
  const pathname = usePathname();
  const { consentGranted } = useAdvertisementContext();

  if (
    !canRenderSmartlink() ||
    !isLiveAdsterraActive({ pathname, consentGranted })
  ) {
    return null;
  }

  return (
    <aside
      aria-label="Sponsored link"
      className="mx-auto my-2 flex max-w-[780px] flex-wrap items-center justify-center gap-x-3 text-sm"
    >
      <span className="text-xs text-[var(--color-muted)]">Sponsored</span>
      <a
        href={ADSTERRA_SMARTLINK.url}
        target="_blank"
        rel={ADSTERRA_SMARTLINK.rel}
        className="inline-flex min-h-11 items-center gap-1.5 font-medium underline underline-offset-4"
      >
        Visit sponsor <span className="sr-only">(opens in a new tab)</span>
        <ExternalLink className="size-3.5" aria-hidden="true" />
      </a>
    </aside>
  );
}
