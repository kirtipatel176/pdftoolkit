import type { AnalyticsEventPayload } from "@pdftoolkit/types";

declare global {
  interface Window {
    gtag?: (
      command: "event" | "config" | "consent",
      targetOrName: string,
      params?: Record<string, unknown>
    ) => void;
  }
}

/**
 * Privacy-safe analytics dispatcher. Never accepts or forwards filenames,
 * passwords, document contents, private identifiers, or download tokens.
 */
export function trackEvent(
  payload: AnalyticsEventPayload,
  consentGranted: boolean
): void {
  if (!consentGranted || typeof window === "undefined") {
    return;
  }

  if (typeof window.gtag === "function") {
    const { event, ...params } = payload;
    window.gtag("event", event, params);
  }
}
