"use client";

import * as React from "react";
import type { ProcessingResult } from "@pdftoolkit/types";
import {
  ADSTERRA_SMARTLINK,
  requiresAdvertisingConsentForDownload,
} from "@pdftoolkit/config";
import { triggerObjectUrlDownload } from "@pdftoolkit/download-manager";
import { useDownloadStore } from "@/stores/download-store";
import { ProcessingSuccessCard } from "@/components/results/result-summary";
import { useAdvertisementContext } from "@/components/ads/advertisement-provider";
import { canRenderSmartlink } from "@/lib/ads/adsterra-provider";
import { formatProcessingError } from "@/lib/processing/error-messages";

interface DownloadAdControllerViewProps {
  result: ProcessingResult;
  adEligible: boolean;
  onDownloaded: () => void;
  onProcessAnother: () => void;
  onCleanup: () => void;
  onChangeSettings?: () => void;
  relatedTools?: readonly { id: string; name: string; slug: string }[];
  originalPreviewUrl?: string;
  generatedPreviewUrl?: string;
}

export function DownloadAdControllerView({
  result,
  adEligible,
  onDownloaded,
  onProcessAnother,
  onCleanup,
  onChangeSettings,
  relatedTools = [],
  originalPreviewUrl,
  generatedPreviewUrl,
}: DownloadAdControllerViewProps) {
  const transactionId = useDownloadStore((s) => s.transactionId);
  const hasDownloadedOnce = useDownloadStore((s) => s.hasDownloadedOnce);
  const errorMessage = useDownloadStore((s) => s.errorMessage);
  const markFileReady = useDownloadStore((s) => s.markFileReady);
  const executeManualDownload = useDownloadStore((s) => s.executeManualDownload);
  const resetDownload = useDownloadStore((s) => s.resetDownload);
  const detachOutput = useDownloadStore((s) => s.detachOutput);
  const { consentGranted, region, openConsentPrompt } =
    useAdvertisementContext();
  const sponsorAttempt = React.useRef<string | null>(null);
  const [sponsorAttemptJobId, setSponsorAttemptJobId] = React.useState<
    string | null
  >(null);
  const [consentBlockedJobId, setConsentBlockedJobId] = React.useState<
    string | null
  >(null);
  const [expiredJobId, setExpiredJobId] = React.useState<string | null>(null);

  const registered = transactionId === result.jobId;
  const ready = registered && Boolean(result.objectUrl);
  const expired = expiredJobId === result.jobId;
  const consentRequiredForDownload =
    requiresAdvertisingConsentForDownload(region);
  const offerSponsor =
    ready &&
    !expired &&
    adEligible &&
    !result.isMockPreview &&
    consentGranted &&
    canRenderSmartlink() &&
    sponsorAttemptJobId !== result.jobId &&
    !hasDownloadedOnce;

  React.useEffect(() => {
    markFileReady({
      transactionId: result.jobId,
      jobId: result.jobId,
      adEligible,
      expiresAt: result.expiresAt,
      objectUrl: result.objectUrl,
    });
    const timer = window.setTimeout(
      () => setExpiredJobId(result.jobId),
      Math.max(0, result.expiresAt - Date.now())
    );
    return () => {
      window.clearTimeout(timer);
      // The processing workspace owns the URL across result renders.
      detachOutput(result.jobId, result.objectUrl);
    };
  }, [
    markFileReady,
    detachOutput,
    result.jobId,
    result.expiresAt,
    result.objectUrl,
    adEligible,
  ]);

  function downloadFile() {
    if (!ready || expired || !result.objectUrl) return;
    if (Date.now() >= result.expiresAt) {
      setExpiredJobId(result.jobId);
      return;
    }

    const { objectUrl, outputFilename } = result;
    executeManualDownload(
      result.jobId,
      () => {
        const initiated = triggerObjectUrlDownload(objectUrl, outputFilename);
        if (initiated) onDownloaded();
        return initiated;
      },
      true
    );
  }

  function handlePrimaryClick() {
    if (!ready || expired) return;
    if (Date.now() >= result.expiresAt) {
      setExpiredJobId(result.jobId);
      return;
    }

    if (consentRequiredForDownload && !consentGranted) {
      setConsentBlockedJobId(result.jobId);
      openConsentPrompt();
      return;
    }

    if (!offerSponsor || sponsorAttempt.current === result.jobId) {
      downloadFile();
      return;
    }

    // Record the attempt before opening a tab. A blocked popup still leaves
    // the same button available for the file, and no focus tracking is needed.
    sponsorAttempt.current = result.jobId;
    setSponsorAttemptJobId(result.jobId);
    try {
      window.open(ADSTERRA_SMARTLINK.url, "_blank", "noopener,noreferrer");
    } catch {
      downloadFile();
    }
  }

  const unavailable = registered && !result.objectUrl;
  const issue =
    expired || unavailable
      ? formatProcessingError("DOWNLOAD_EXPIRED")
      : errorMessage
        ? formatProcessingError("DOWNLOAD_FAILED")
        : undefined;

  let statusMessage: string | undefined;
  if (
    consentRequiredForDownload &&
    !consentGranted &&
    consentBlockedJobId === result.jobId
  ) {
    statusMessage =
      "Please accept advertising cookies in the privacy prompt to download your file.";
  } else if (!issue && hasDownloadedOnce) {
    statusMessage = "Download requested. Check your browser’s downloads.";
  } else if (!issue && sponsorAttemptJobId === result.jobId) {
    statusMessage = "Click the button again to save your file.";
  }

  const sponsorNotice =
    !issue && offerSponsor
      ? "The first click opens a sponsor in a new tab. Click again to save your file."
      : undefined;

  return (
    <ProcessingSuccessCard
      result={result}
      downloadDisabled={!ready || expired}
      onPrimaryDownloadClick={handlePrimaryClick}
      downloadIssue={issue}
      sponsorNotice={sponsorNotice}
      statusMessage={statusMessage}
      onProcessAnother={() => {
        resetDownload(result.objectUrl);
        onProcessAnother();
      }}
      onDeleteFile={() => {
        resetDownload(result.objectUrl);
        onCleanup();
      }}
      onChangeSettings={() => {
        resetDownload(result.objectUrl);
        onChangeSettings?.();
      }}
      relatedTools={relatedTools}
      originalPreviewUrl={originalPreviewUrl}
      generatedPreviewUrl={generatedPreviewUrl}
    />
  );
}
