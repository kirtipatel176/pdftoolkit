"use client";

import * as React from "react";
import { AD_PLACEMENTS, AD_SIZE_DIMENSIONS } from "@pdftoolkit/config";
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
  const [renderState, setRenderState] = React.useState<
    "IDLE" | "DISPLAYED" | "UNAVAILABLE" | "FAILED"
  >("IDLE");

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
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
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
  }, [config.lazyLoad, inView, shouldMeasure, selectedSize]);

  if (!config.enabled || isWorkspace) {
    return null;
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

  if (!hasConsent || lifecycleState === "BLOCKED" || !activeSize) {
    return null;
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

  if (renderState === "UNAVAILABLE" || renderState === "FAILED") {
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
            onStatusChange={(s) => {
              setRenderState(s);
              setLifecycleState(s);
            }}
          />
        )}
        {inView && canRenderBanner && isAdsterraBannerUnitId(activeSize) && (
          <AdsterraBanner
            unitId={activeSize}
            placement={placement}
            consentGranted={consentGranted}
            onStatusChange={(s) => {
              setRenderState(s);
              setLifecycleState(s);
            }}
          />
        )}
      </div>
    </aside>
  );
}
