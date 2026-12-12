"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { ADS_FEATURE_FLAGS } from "@pdftoolkit/config";
import { useAdvertisementContext } from "./advertisement-provider";
import { isWorkspaceRoute } from "@/lib/ads/ad-security";

export function AdvertisementConsentBanner() {
  const pathname = usePathname();
  const {
    consentAnswered,
    consentGranted,
    analyticsConsentGranted,
    consentPromptOpen,
    closeConsentPrompt,
    acceptAll,
    rejectOptional,
    savePreferences,
  } = useAdvertisementContext();

  const [showPreferences, setShowPreferences] = React.useState(false);
  const [advertisingEnabled, setAdvertisingEnabled] =
    React.useState(consentGranted);
  const [analyticsEnabled, setAnalyticsEnabled] = React.useState(
    analyticsConsentGranted
  );

  const shouldShowForPublicPage =
    !isWorkspaceRoute(pathname) &&
    !ADS_FEATURE_FLAGS.emergencyKillSwitch &&
    ADS_FEATURE_FLAGS.enabled &&
    ADS_FEATURE_FLAGS.consentRequiredWhereApplicable &&
    !consentAnswered;

  if (!consentPromptOpen && !shouldShowForPublicPage) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement privacy consent"
      className="fixed bottom-2 left-2 right-2 z-50 sm:left-auto sm:bottom-4 sm:right-4 sm:w-[400px] rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5 sm:p-4 shadow-md"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-semibold text-[var(--color-heading)]">
          Privacy &amp; Cookie Preferences
        </p>
        {consentPromptOpen && (
          <button
            type="button"
            aria-label="Close privacy prompt"
            onClick={closeConsentPrompt}
            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded text-xs text-[var(--color-muted)] hover:text-[var(--color-heading)] cursor-pointer"
          >
            ✕
          </button>
        )}
      </div>
      <p className="mt-1 text-xs leading-5 text-[var(--color-muted)]">
        All PDF tools work without accepting optional cookies. Your PDF files,
        filenames, and passwords never leave your device.
      </p>

      {showPreferences && (
        <div className="mt-3 space-y-2 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 text-xs">
          <label className="flex items-center justify-between gap-2 text-[var(--color-body)]">
            <span>Optional Analytics (GA4)</span>
            <input
              type="checkbox"
              checked={analyticsEnabled}
              onChange={(e) => setAnalyticsEnabled(e.target.checked)}
              className="h-4 w-4 accent-[var(--color-primary)]"
            />
          </label>
          <label className="flex items-center justify-between gap-2 text-[var(--color-body)]">
            <span>Advertising (Adsterra)</span>
            <input
              type="checkbox"
              checked={advertisingEnabled}
              onChange={(e) => setAdvertisingEnabled(e.target.checked)}
              className="h-4 w-4 accent-[var(--color-primary)]"
            />
          </label>
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => setShowPreferences((prev) => !prev)}
          className="inline-flex h-9 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border)] px-3 text-xs font-medium text-[var(--color-muted)] hover:text-[var(--color-heading)] cursor-pointer"
        >
          Manage Preferences
        </button>
        <button
          type="button"
          onClick={() => {
            rejectOptional();
            closeConsentPrompt();
          }}
          className="inline-flex h-9 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border)] px-3 text-xs font-semibold text-[var(--color-body)] hover:bg-[var(--color-tertiary)]/50 cursor-pointer"
        >
          Reject Optional
        </button>
        {showPreferences ? (
          <button
            type="button"
            onClick={() => {
              savePreferences({
                advertising: advertisingEnabled,
                analytics: analyticsEnabled,
              });
              closeConsentPrompt();
            }}
            className="inline-flex h-9 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-primary)] px-3 text-xs font-semibold text-white hover:bg-[var(--color-primary-hover)] cursor-pointer"
          >
            Save Preferences
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              acceptAll();
              closeConsentPrompt();
            }}
            className="inline-flex h-9 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-primary)] px-3 text-xs font-semibold text-white hover:bg-[var(--color-primary-hover)] cursor-pointer"
          >
            Accept All
          </button>
        )}
      </div>
    </aside>
  );
}
