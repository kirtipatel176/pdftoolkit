"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { ADS_FEATURE_FLAGS } from "@pdftoolkit/config";
import { useAdvertisementContext } from "./advertisement-provider";
import { isWorkspaceRoute } from "@/lib/ads/ad-security";

export function AdvertisementConsentBanner() {
  const pathname = usePathname();
  const { consentAnswered, grantConsent, declineConsent } =
    useAdvertisementContext();

  if (
    isWorkspaceRoute(pathname) ||
    ADS_FEATURE_FLAGS.emergencyKillSwitch ||
    !ADS_FEATURE_FLAGS.enabled ||
    !ADS_FEATURE_FLAGS.consentRequiredWhereApplicable ||
    consentAnswered
  ) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement privacy consent"
      className="fixed bottom-4 right-4 z-50 w-[min(380px,calc(100vw-2rem))] rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-md"
    >
      <p className="text-sm font-semibold text-[var(--color-heading)]">
        Support free PDF tools
      </p>
      <p className="mt-1 text-xs leading-5 text-[var(--color-muted)]">
        PDFToolkit displays non-intrusive ads on public pages to stay free.
        Your PDF files, filenames, and passwords are never shared with ad
        networks.
      </p>
      <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={declineConsent}
          className="inline-flex h-9 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border)] px-3 text-xs font-semibold text-[var(--color-body)] hover:bg-[var(--color-tertiary)]/50 cursor-pointer"
        >
          Decline Ads
        </button>
        <button
          type="button"
          onClick={grantConsent}
          className="inline-flex h-9 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-primary)] px-3 text-xs font-semibold text-white hover:bg-[var(--color-primary-hover)] cursor-pointer"
        >
          Allow Ads
        </button>
      </div>
    </aside>
  );
}
