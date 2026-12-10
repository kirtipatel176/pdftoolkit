"use client";

import * as React from "react";
import { Loader2, Tv } from "lucide-react";
import type { VideoAdOutcome } from "@pdftoolkit/advertisement-manager";
import { DOWNLOAD_AD_CONFIG } from "@pdftoolkit/config";
import { Button } from "@/components/ui/button";
import { AdvertisementErrorBoundary } from "./advertisement-slot";

interface AdvertisementTransitionPageProps {
  open: boolean;
  onOutcome: (outcome: VideoAdOutcome) => void;
}

/**
 * Responsive video advertisement transition interface.
 * Strictly isolated from document contents, filenames, passwords, and object URLs.
 * Never initiates a file download automatically.
 */
export function AdvertisementTransitionPage({
  open,
  onOutcome,
}: AdvertisementTransitionPageProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const previousFocusRef = React.useRef<HTMLElement | null>(null);
  const isDev = process.env.NODE_ENV === "development";

  React.useEffect(() => {
    if (!open) return;
    previousFocusRef.current =
      typeof document !== "undefined"
        ? (document.activeElement as HTMLElement | null)
        : null;
    containerRef.current?.focus();

    return () => {
      previousFocusRef.current?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  return (
    <AdvertisementErrorBoundary>
      <section
        ref={containerRef}
        tabIndex={-1}
        role="region"
        aria-label="Advertisement"
        className="mx-auto w-full max-w-[720px] rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6 shadow-xs space-y-4 pb-[calc(1rem+env(safe-area-inset-bottom))]"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-background)] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
            <Tv className="h-3 w-3" aria-hidden="true" />
            <span>Advertisement</span>
          </span>
          <span className="text-xs text-[var(--color-muted)]">
            Preparing your download link...
          </span>
        </div>

        {/* Provider-controlled 16:9 responsive video ad container */}
        <div className="relative w-full aspect-video overflow-hidden rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[#18181B] flex flex-col items-center justify-center p-4 text-center text-white">
          <Loader2
            className="h-7 w-7 animate-spin text-white/80 mb-2"
            aria-hidden="true"
          />
          <p className="text-sm font-medium">
            Sponsored video player container
          </p>
          <p className="mt-1 text-xs text-white/70 max-w-sm">
            {DOWNLOAD_AD_CONFIG.providerApprovedForGating
              ? "Watch the short video advertisement to unlock your download."
              : "An eligible video advertisement may play before downloading."}
          </p>
        </div>

        {/* Development-only test harness for verifying manual post-ad unlock */}
        {isDev && (
          <div className="rounded-[var(--radius-button)] border border-dashed border-[var(--color-border)] bg-[var(--color-background)] p-3 space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
              Development-Only Provider Event Harness
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="primary"
                size="sm"
                onClick={() => onOutcome("completed")}
              >
                Simulate Ad Completed
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onOutcome("dismissed")}
              >
                Simulate Ad Dismissed
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onOutcome("unavailable")}
              >
                Simulate Unavailable
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onOutcome("failed")}
              >
                Simulate Failed
              </Button>
            </div>
          </div>
        )}
      </section>
    </AdvertisementErrorBoundary>
  );
}
