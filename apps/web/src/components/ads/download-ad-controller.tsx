"use client";

import * as React from "react";
import type { ProcessingResult } from "@pdftoolkit/types";
import { DOWNLOAD_AD_CONFIG } from "@pdftoolkit/config";
import { useDownloadStore } from "@/stores/download-store";
import { ProcessingSuccessCard } from "@/components/results/result-summary";
import { DownloadReadyCard } from "@/components/results/download-ready-card";
import { AdvertisementTransitionPage } from "@/components/ads/advertisement-transition";
import { DownloadErrorDialog } from "@/components/processing/download-panel";

interface DownloadAdControllerViewProps {
  result: ProcessingResult;
  adEligible: boolean;
  onDownloaded: () => void;
  onProcessAnother: () => void;
  onCleanup: () => void;
  relatedTools?: readonly { id: string; name: string; slug: string }[];
}

/**
 * Orchestrates the manual post-advertisement download workflow:
 * 1. Result displayed (OUTPUT_READY) with Download button + disclosure.
 * 2. First Download click checks ad eligibility (DOWNLOAD_REQUESTED -> AD_ELIGIBILITY_CHECK).
 * 3. If eligible & provider available, renders AdvertisementTransitionPage (AD_IN_PROGRESS).
 * 4. Ad completion or fallback unlocks DownloadReadyCard (AWAITING_USER_CLICK).
 * 5. ONLY manual user click on Download Now initiates the browser download.
 */
export function DownloadAdControllerView({
  result,
  adEligible,
  onDownloaded,
  onProcessAnother,
  onCleanup,
  relatedTools = [],
}: DownloadAdControllerViewProps) {
  const downloadState = useDownloadStore((s) => s.state);
  const hasDownloadedOnce = useDownloadStore((s) => s.hasDownloadedOnce);
  const fallbackMessage = useDownloadStore((s) => s.fallbackMessage);
  const errorMessage = useDownloadStore((s) => s.errorMessage);
  const markFileReady = useDownloadStore((s) => s.markFileReady);
  const requestDownload = useDownloadStore((s) => s.requestDownload);
  const completeAdTransition = useDownloadStore((s) => s.completeAdTransition);
  const executeManualDownload = useDownloadStore((s) => s.executeManualDownload);
  const resetDownload = useDownloadStore((s) => s.resetDownload);

  React.useEffect(() => {
    markFileReady({
      transactionId: result.jobId,
      jobId: result.jobId,
      adEligible,
      expiresAt: result.expiresAt,
      objectUrl: result.objectUrl,
    });
  }, [markFileReady, result.jobId, result.expiresAt, result.objectUrl, adEligible]);

  const triggerBrowserDownload = React.useCallback((): boolean => {
    if (!result.objectUrl || typeof document === "undefined") {
      return false;
    }
    try {
      const anchor = document.createElement("a");
      anchor.href = result.objectUrl;
      anchor.download = result.outputFilename;
      anchor.rel = "noopener noreferrer";
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      onDownloaded();
      return true;
    } catch {
      return false;
    }
  }, [onDownloaded, result.objectUrl, result.outputFilename]);

  const handleFirstDownloadClick = React.useCallback(() => {
    void requestDownload({
      transactionId: result.jobId,
      adEligible,
      adsEnabled: DOWNLOAD_AD_CONFIG.enabled,
      isReplay: false,
      providerAvailable: false,
    });
  }, [adEligible, requestDownload, result.jobId]);

  const handleManualDownloadNow = React.useCallback(() => {
    executeManualDownload(result.jobId, triggerBrowserDownload);
  }, [executeManualDownload, result.jobId, triggerBrowserDownload]);

  const isChecking =
    downloadState === "DOWNLOAD_REQUESTED" ||
    downloadState === "AD_ELIGIBILITY_CHECK";

  const isShowingAd =
    downloadState === "AD_REQUIRED" || downloadState === "AD_IN_PROGRESS";

  const isDownloadUnlocked =
    downloadState === "DOWNLOAD_READY" ||
    downloadState === "AWAITING_USER_CLICK" ||
    downloadState === "DOWNLOAD_INITIATED" ||
    downloadState === "DOWNLOAD_FAILED";

  if (isShowingAd) {
    return (
      <AdvertisementTransitionPage
        open={true}
        onOutcome={(outcome) => completeAdTransition(result.jobId, outcome)}
      />
    );
  }

  return (
    <ProcessingSuccessCard
      result={result}
      isBusy={isChecking}
      onPrimaryDownloadClick={handleFirstDownloadClick}
      onProcessAnother={() => {
        resetDownload(result.objectUrl);
        onProcessAnother();
      }}
      onDeleteFile={() => {
        resetDownload(result.objectUrl);
        onCleanup();
      }}
      relatedTools={relatedTools}
    >
      {isDownloadUnlocked ? (
        <div className="space-y-3">
          <DownloadReadyCard
            result={result}
            fallbackMessage={fallbackMessage}
            hasDownloadedOnce={hasDownloadedOnce}
            onManualDownloadClick={handleManualDownloadNow}
          />
          {errorMessage && (
            <DownloadErrorDialog
              message={errorMessage}
              onRetryManual={handleManualDownloadNow}
            />
          )}
        </div>
      ) : null}
    </ProcessingSuccessCard>
  );
}
