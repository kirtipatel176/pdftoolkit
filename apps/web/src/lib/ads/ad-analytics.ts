import { trackEvent } from "@pdftoolkit/analytics";
import type { AdPlacementId, AnalyticsEventName } from "@pdftoolkit/types";

/**
 * Privacy-safe advertisement analytics helper. Never accepts or forwards
 * document contents, filenames, passwords, or private tokens.
 */
export function trackAdEvent(params: {
  event: Extract<
    AnalyticsEventName,
    | "ad_slot_requested"
    | "ad_script_loaded"
    | "ad_unavailable"
    | "ad_error"
    | "download_requested"
    | "manual_download_clicked"
    | "download_initiated"
    | "download_fallback"
  >;
  placement?: AdPlacementId;
  toolId?: string;
  consentGranted: boolean;
  errorCode?: string;
}): void {
  trackEvent(
    {
      event: params.event,
      placement: params.placement,
      toolId: params.toolId,
      errorCode: params.errorCode,
    },
    params.consentGranted
  );
}
