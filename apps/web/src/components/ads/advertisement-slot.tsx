"use client";

import * as React from "react";
import { AD_PLACEMENTS, AD_SIZE_DIMENSIONS } from "@pdftoolkit/config";
import type { AdPlacementId } from "@pdftoolkit/types";

interface ErrorBoundaryState {
  hasError: boolean;
}

export class AdvertisementErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  override render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

interface ResponsiveAdvertisementProps {
  placement: AdPlacementId;
  className?: string;
}

/**
 * Reserves exact dimensions for configured ad placements to guarantee CLS <= 0.1.
 * In the homepage-only phase, live ad scripts are never loaded; development-only
 * previews render when NEXT_PUBLIC_AD_PREVIEW_MODE is enabled or NODE_ENV === "development".
 */
export function AdvertisementSlot({
  placement,
  className = "",
}: ResponsiveAdvertisementProps) {
  const config = AD_PLACEMENTS[placement];
  const isPreview =
    process.env.NODE_ENV === "development" ||
    process.env.NEXT_PUBLIC_AD_PREVIEW_MODE === "true";

  if (!config.enabled || !isPreview) {
    return null;
  }

  const desktopDims = AD_SIZE_DIMENSIONS[config.desktopSize];
  const mobileDims = AD_SIZE_DIMENSIONS[config.mobileSize];

  return (
    <AdvertisementErrorBoundary>
      <aside
        aria-label={`${config.label} (${placement})`}
        data-ad-placement={placement}
        className={`mx-auto flex w-full flex-col items-center justify-center ${className}`}
      >
        {/* Mobile reserved slot */}
        <div
          className="flex md:hidden items-center justify-center rounded-[var(--radius-card)] border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] text-center"
          style={{
            width: "100%",
            maxWidth: `${mobileDims.width}px`,
            minHeight: `${mobileDims.height}px`,
          }}
        >
          <div className="px-3 py-2">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--color-muted)]">
              {config.label} · Dev Preview
            </p>
            <p className="mt-0.5 text-xs text-[var(--color-body)]">
              {placement} ({config.mobileSize})
            </p>
          </div>
        </div>

        {/* Desktop / Tablet reserved slot */}
        <div
          className="hidden md:flex items-center justify-center rounded-[var(--radius-card)] border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] text-center"
          style={{
            width: "100%",
            maxWidth: `${desktopDims.width}px`,
            minHeight: `${desktopDims.height}px`,
          }}
        >
          <div className="px-4 py-2">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--color-muted)]">
              {config.label} · Dev Preview
            </p>
            <p className="mt-0.5 text-xs text-[var(--color-body)]">
              {placement} ({config.desktopSize})
            </p>
          </div>
        </div>
      </aside>
    </AdvertisementErrorBoundary>
  );
}

export const ResponsiveAdvertisement = AdvertisementSlot;
