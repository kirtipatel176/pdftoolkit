"use client";

import * as React from "react";
import { ADSTERRA_NATIVE_BANNER } from "@pdftoolkit/config";
import type { AdPlacementId } from "@pdftoolkit/types";
import { useAdvertisementContext } from "./advertisement-provider";
import { trackAdEvent } from "@/lib/ads/ad-analytics";
import { recordAdDebugEvent } from "@/lib/ads/ad-debugger";
import { loadAdScriptOnce } from "@/lib/ads/ad-script-loader";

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
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const target = containerRef.current;
    if (!target) return;
    const id = ADSTERRA_NATIVE_BANNER.containerId;
    if (!claimContainerId(id)) {
      onStatusChange?.("UNAVAILABLE");
      recordAdDebugEvent(placement, "unavailable", {
        detail: `duplicate container ${id}`,
      });
      return;
    }

    let cancelled = false;
    recordAdDebugEvent(placement, "scriptRequested", {
      detail: ADSTERRA_NATIVE_BANNER.scriptUrl,
    });

    loadAdScriptOnce({
      src: ADSTERRA_NATIVE_BANNER.scriptUrl,
      async: ADSTERRA_NATIVE_BANNER.async,
      fetchPriority: ADSTERRA_NATIVE_BANNER.fetchPriority,
      dataCfAsync: ADSTERRA_NATIVE_BANNER.dataCfAsync,
      targetElement: target,
    })
      .then(() => {
        if (cancelled) return;
        onStatusChange?.("DISPLAYED");
        recordAdDebugEvent(placement, "scriptLoaded");
        trackAdEvent({
          event: "ad_script_loaded",
          placement,
          consentGranted,
        });
      })
      .catch(() => {
        if (cancelled) return;
        onStatusChange?.("FAILED");
        recordAdDebugEvent(placement, "scriptFailed", {
          detail: "NATIVE_SCRIPT_FAILED",
        });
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
      ref={containerRef}
      id={ADSTERRA_NATIVE_BANNER.containerId}
      className="w-full max-w-full overflow-hidden"
    />
  );
}
