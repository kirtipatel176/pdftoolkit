"use client";

import * as React from "react";
import type { ProcessingResult } from "@pdftoolkit/types";
import { triggerObjectUrlDownload } from "@pdftoolkit/download-manager";
import { useDownloadStore } from "@/stores/download-store";
import { ProcessingSuccessCard } from "@/components/results/result-summary";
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
  const [expiredJobId, setExpiredJobId] = React.useState<string | null>(null);

  const registered = transactionId === result.jobId;
  const ready = registered && Boolean(result.objectUrl);
  const expired = expiredJobId === result.jobId;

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

  const unavailable = registered && !result.objectUrl;
  const issue =
    expired || unavailable
      ? formatProcessingError("DOWNLOAD_EXPIRED")
      : errorMessage
        ? formatProcessingError("DOWNLOAD_FAILED")
        : undefined;

  const statusMessage =
    !issue && hasDownloadedOnce
      ? "Download requested. Check your browser’s downloads."
      : undefined;

  return (
    <ProcessingSuccessCard
      result={result}
      downloadDisabled={!ready || expired}
      onPrimaryDownloadClick={downloadFile}
      downloadIssue={issue}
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
