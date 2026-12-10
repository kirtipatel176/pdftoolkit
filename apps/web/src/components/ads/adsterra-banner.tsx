"use client";

import * as React from "react";
import type { AdPlacementId, AdsterraBannerUnitId } from "@pdftoolkit/types";
import { buildIsolatedBannerSrcDoc } from "@/lib/ads/ad-security";
import { recordAdDebugEvent } from "@/lib/ads/ad-debugger";
import { getAdsterraBanner } from "@/lib/ads/adsterra-provider";
import { trackAdEvent } from "@/lib/ads/ad-analytics";

interface AdsterraBannerProps {
  unitId: AdsterraBannerUnitId;
  placement: AdPlacementId;
  consentGranted: boolean;
  onStatusChange?: (status: "DISPLAYED" | "UNAVAILABLE" | "FAILED") => void;
}

export function AdsterraBanner({
  unitId,
  placement,
  consentGranted,
  onStatusChange,
}: AdsterraBannerProps) {
  const banner = getAdsterraBanner(unitId);
  const srcDoc = React.useMemo(
    () => buildIsolatedBannerSrcDoc(banner),
    [banner]
  );

  React.useEffect(() => {
    if (!srcDoc) {
      onStatusChange?.("UNAVAILABLE");
      recordAdDebugEvent(placement, "unavailable", {
        detail: "INCOMPLETE_BANNER_SCRIPT",
      });
      trackAdEvent({
        event: "ad_unavailable",
        placement,
        consentGranted,
        errorCode: "INCOMPLETE_BANNER_SCRIPT",
      });
    }
  }, [consentGranted, onStatusChange, placement, srcDoc]);

  if (!srcDoc) {
    return null;
  }

  return (
    <iframe
      title={`Advertisement ${banner.width}x${banner.height}`}
      srcDoc={srcDoc}
      width={banner.width}
      height={banner.height}
      sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
      scrolling="no"
      referrerPolicy="no-referrer-when-downgrade"
      style={{
        width: `${banner.width}px`,
        height: `${banner.height}px`,
        border: 0,
        overflow: "hidden",
        maxWidth: "100%",
      }}
      onLoad={() => {
        onStatusChange?.("DISPLAYED");
        recordAdDebugEvent(placement, "iframeCreated", { detail: unitId });
        recordAdDebugEvent(placement, "scriptLoaded", { detail: unitId });
        trackAdEvent({
          event: "ad_script_loaded",
          placement,
          consentGranted,
        });
      }}
      onError={() => {
        onStatusChange?.("FAILED");
        recordAdDebugEvent(placement, "scriptFailed", {
          detail: "IFRAME_LOAD_FAILED",
        });
        trackAdEvent({
          event: "ad_error",
          placement,
          consentGranted,
          errorCode: "IFRAME_LOAD_FAILED",
        });
      }}
    />
  );
}
