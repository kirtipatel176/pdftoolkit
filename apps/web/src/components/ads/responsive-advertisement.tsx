"use client";

import * as React from "react";
import { AD_PLACEMENTS, AD_SIZE_DIMENSIONS, ADS_FEATURE_FLAGS } from "@pdftoolkit/config";
import type { AdPlacementId, AdSize } from "@pdftoolkit/types";
import { useAdvertisement } from "@/hooks/use-advertisement";
import { useResponsiveAd } from "@/hooks/use-responsive-ad";
import { recordAdDebugEvent } from "@/lib/ads/ad-debugger";
import { isAdsterraBannerUnitId } from "@/lib/ads/ad-lifecycle-manager";
import {
  canRenderAdsterraBannerSize,
  canRenderAdsterraNativeBanner,
} from "@/lib/ads/adsterra-provider";
import { AdsterraBanner } from "./adsterra-banner";
import { AdsterraNativeBanner } from "./adsterra-native-banner";
import { DirectSponsor } from "./direct-sponsor";

export interface ResponsiveAdvertisementProps {
  placement: AdPlacementId;
  className?: string;
}

function isLiveAdSizeAvailable(size: AdSize): boolean {
  if (size === "native-4x1") {
    return canRenderAdsterraNativeBanner();
  }
  if (isAdsterraBannerUnitId(size)) {
    return canRenderAdsterraBannerSize(size);
  }
  return false;
}

export function ResponsiveAdvertisement({
  placement,
  className = "",
}: ResponsiveAdvertisementProps) {
  const config = AD_PLACEMENTS[placement];
  const asideRef = React.useRef<HTMLElement | null>(null);
  const {
    lifecycleState,
    setLifecycleState,
    isPreviewMode,
    liveActive,
    hasConsent,
    isWorkspace,
    consentGranted,
    isPublicAllowed,
  } = useAdvertisement(placement);

  const shouldMeasure =
    config.enabled && !isWorkspace && (isPreviewMode || (liveActive && hasConsent));

  const sizeAvailabilityCheck = React.useCallback(
    (size: AdSize) => (liveActive ? isLiveAdSizeAvailable(size) : true),
    [liveActive]
  );

  const { selectedSize } = useResponsiveAd(placement, asideRef, {
    enabled: shouldMeasure,
    isSizeAvailable: sizeAvailabilityCheck,
  });

  const [inView, setInView] = React.useState(!config.lazyLoad);
  const [failedSize, setFailedSize] = React.useState<AdSize | null>(null);
  const handleStatusChange = React.useCallback(
    (status: "DISPLAYED" | "UNAVAILABLE" | "FAILED") => {
      setFailedSize(status === "DISPLAYED" ? null : selectedSize);
      setLifecycleState(status);
    },
    [selectedSize, setLifecycleState]
  );

  React.useEffect(() => {
    if (!shouldMeasure) return;
    recordAdDebugEvent(placement, "containerMounted", {
      enabled: config.enabled && liveActive,
      detail: `size=${selectedSize ?? "measuring"}`,
    });
    return () => {
      recordAdDebugEvent(placement, "cleanup");
    };
  }, [config.enabled, liveActive, placement, selectedSize, shouldMeasure]);

  React.useEffect(() => {
    if (!config.lazyLoad || inView || !shouldMeasure) return;
    const el = asideRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      const timer = window.setTimeout(() => setInView(true), 0);
      return () => window.clearTimeout(timer);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [config.lazyLoad, inView, shouldMeasure]);

  if (!config.enabled || isWorkspace) {
    return null;
  }

  if (
    !hasConsent &&
    isPublicAllowed &&
    ADS_FEATURE_FLAGS.enabled &&
    !ADS_FEATURE_FLAGS.emergencyKillSwitch &&
    (placement === "HOME_CONTENT" || placement === "TOOL_CONTENT")
  ) {
    return <DirectSponsor placement={placement} />;
  }

  // In production when live ads are disabled or unavailable, hide cleanly.
  if (!liveActive && !isPreviewMode) {
    return null;
  }

  const activeSize =
    selectedSize ?? (liveActive ? null : config.mobileSize);

  // Dev / Preview Mode: reserve dimensions and display slot + resolved size without firing real impressions.
  if (!liveActive && isPreviewMode && activeSize) {
    const dims = AD_SIZE_DIMENSIONS[activeSize];
    return (
      <aside
        ref={asideRef}
        aria-label={`${config.label} (${placement})`}
        data-ad-placement={placement}
        data-ad-lifecycle={lifecycleState}
        className={`mx-auto flex w-full max-w-full flex-col items-center justify-center overflow-hidden ${className}`}
      >
        <div
          className="flex items-center justify-center rounded-[var(--radius-card)] border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] text-center"
          style={{
            width: "100%",
            maxWidth: `${dims.width}px`,
            minHeight: `${dims.height}px`,
          }}
        >
          <div className="px-3 py-2">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--color-muted)]">
              {config.label} · Dev Preview
            </p>
            <p className="mt-0.5 text-xs text-[var(--color-body)]">
              {placement} ({activeSize})
            </p>
          </div>
        </div>
      </aside>
    );
  }

  if (!hasConsent || lifecycleState === "BLOCKED") {
    return null;
  }

  // Keep a real measurement target mounted when no configured unit fits.
  // ResizeObserver can then select an ad when the container grows.
  if (!activeSize || activeSize === failedSize) {
    return <aside ref={asideRef} className="w-full" />;
  }

  const dims = AD_SIZE_DIMENSIONS[activeSize];
  const canRenderNative =
    activeSize === "native-4x1" && canRenderAdsterraNativeBanner();
  const canRenderBanner =
    isAdsterraBannerUnitId(activeSize) &&
    canRenderAdsterraBannerSize(activeSize);

  if (!canRenderNative && !canRenderBanner) {
    return null;
  }

  return (
    <aside
      ref={asideRef}
      aria-label={`${config.label} (${placement})`}
      data-ad-placement={placement}
      data-ad-lifecycle={lifecycleState}
      className={`mx-auto flex w-full max-w-full flex-col items-center justify-center overflow-hidden ${className}`}
    >
      <span className="mb-1 text-[10px] font-medium uppercase tracking-wider text-[var(--color-muted)]">
        {config.label}
      </span>
      <div
        className="flex items-center justify-center overflow-hidden"
        style={{
          width: "100%",
          maxWidth: `${dims.width}px`,
          minHeight: `${dims.height}px`,
        }}
      >
        {inView && canRenderNative && (
          <AdsterraNativeBanner
            placement={placement}
            consentGranted={consentGranted}
            onStatusChange={handleStatusChange}
          />
        )}
        {inView && canRenderBanner && isAdsterraBannerUnitId(activeSize) && (
          <AdsterraBanner
            unitId={activeSize}
            placement={placement}
            consentGranted={consentGranted}
            onStatusChange={handleStatusChange}
          />
        )}
      </div>
    </aside>
  );
}
