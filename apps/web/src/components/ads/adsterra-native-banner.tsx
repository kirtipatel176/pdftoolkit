"use client";

import * as React from "react";
import { ADSTERRA_NATIVE_BANNER } from "@pdftoolkit/config";
import type { AdPlacementId } from "@pdftoolkit/types";
import { useAdvertisementContext } from "./advertisement-provider";
import { loadAdScriptOnce } from "@/lib/ads/ad-script-loader";
import { trackAdEvent } from "@/lib/ads/ad-analytics";

interface AdsterraNativeBannerProps {
  placement: AdPlacementId;
  consentGranted: boolean;
  onStatusChange?: (status: "DISPLAYED" | "UNAVAILABLE" | "FAILED") => void;
}

export function AdsterraNativeBanner({
  placement,
  consentGranted,
  onStatusChange,
}: AdsterraNativeBannerProps) {
  const { claimContainerId, releaseContainerId } = useAdvertisementContext();

  React.useEffect(() => {
    const id = ADSTERRA_NATIVE_BANNER.containerId;
    if (!claimContainerId(id)) {
      onStatusChange?.("UNAVAILABLE");
      return;
    }

    let cancelled = false;
    loadAdScriptOnce({
      src: ADSTERRA_NATIVE_BANNER.scriptUrl,
      async: ADSTERRA_NATIVE_BANNER.async,
      fetchPriority: ADSTERRA_NATIVE_BANNER.fetchPriority,
      dataCfAsync: ADSTERRA_NATIVE_BANNER.dataCfAsync,
    })
      .then(() => {
        if (cancelled) return;
        onStatusChange?.("DISPLAYED");
        trackAdEvent({
          event: "ad_script_loaded",
          placement,
          consentGranted,
        });
      })
      .catch(() => {
        if (cancelled) return;
        onStatusChange?.("FAILED");
        trackAdEvent({
          event: "ad_error",
          placement,
          consentGranted,
          errorCode: "NATIVE_SCRIPT_FAILED",
        });
      });

    return () => {
      cancelled = true;
      releaseContainerId(id);
    };
  }, [
    claimContainerId,
    consentGranted,
    onStatusChange,
    placement,
    releaseContainerId,
  ]);

  return (
    <div
      id={ADSTERRA_NATIVE_BANNER.containerId}
      className="w-full max-w-full overflow-hidden"
    />
  );
}
