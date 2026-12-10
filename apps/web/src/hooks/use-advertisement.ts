"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { ADS_FEATURE_FLAGS } from "@pdftoolkit/config";
import type { AdLifecycleState, AdPlacementId } from "@pdftoolkit/types";
import { useAdvertisementContext } from "@/components/ads/advertisement-provider";
import {
  isAllowedPublicAdRoute,
  isWorkspaceRoute,
} from "@/lib/ads/ad-security";
import { trackAdEvent } from "@/lib/ads/ad-analytics";

export function useAdvertisement(placement: AdPlacementId) {
  const pathname = usePathname();
  const ctx = useAdvertisementContext();
  const [asyncState, setAsyncState] = React.useState<AdLifecycleState | null>(
    null
  );

  const isPreviewMode =
    process.env.NODE_ENV === "development" ||
    process.env.NEXT_PUBLIC_AD_PREVIEW_MODE === "true";

  const isWorkspace = isWorkspaceRoute(pathname);
  const isPublicAllowed = isAllowedPublicAdRoute(pathname);
  const liveActive =
    !isWorkspace &&
    isPublicAllowed &&
    !ADS_FEATURE_FLAGS.emergencyKillSwitch &&
    ADS_FEATURE_FLAGS.enabled &&
    ADS_FEATURE_FLAGS.provider === "adsterra";

  const hasConsent =
    !ADS_FEATURE_FLAGS.consentRequiredWhereApplicable || ctx.consentGranted;

  const baseState: AdLifecycleState = React.useMemo(() => {
    if (isWorkspace || !isPublicAllowed) return "BLOCKED";
    if (ADS_FEATURE_FLAGS.emergencyKillSwitch) return "UNAVAILABLE";
    if (!ADS_FEATURE_FLAGS.enabled) {
      return isPreviewMode ? "INITIALIZING" : "UNAVAILABLE";
    }
    if (!hasConsent) return "CONSENT_REQUIRED";
    return "LOADING";
  }, [hasConsent, isPreviewMode, isPublicAllowed, isWorkspace]);

  React.useEffect(() => {
    if (baseState !== "LOADING") return;

    const claimed = ctx.claimDisplaySlot(placement);
    if (!claimed) {
      queueMicrotask(() => setAsyncState("BLOCKED"));
      return;
    }

    trackAdEvent({
      event: "ad_slot_requested",
      placement,
      consentGranted: ctx.consentGranted,
    });

    return () => {
      ctx.releaseDisplaySlot(placement);
    };
  }, [baseState, ctx, placement]);

  const lifecycleState = asyncState ?? baseState;

  return {
    lifecycleState,
    setLifecycleState: setAsyncState,
    isPreviewMode,
    liveActive,
    hasConsent,
    isWorkspace,
    consentGranted: ctx.consentGranted,
  };
}
