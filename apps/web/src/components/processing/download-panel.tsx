"use client";

import * as React from "react";
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  Download,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { formatDecimalBytes } from "@pdftoolkit/config";
import type { DownloadLifecycleState, ProcessingResult } from "@pdftoolkit/types";
import { Button } from "@/components/ui/button";

export function DownloadFallbackButton({
  onManualDownload,
}: {
  onManualDownload: () => void;
}) {
  return (
    <Button variant="primary" onClick={onManualDownload}>
      <Download className="h-4 w-4" aria-hidden="true" />
      <span>Download Now</span>
    </Button>
  );
}

export function DownloadAgainButton({
  disabled,
  onDownloadAgain,
}: {
  disabled?: boolean;
  onDownloadAgain: () => void;
}) {
  return (
    <Button
      variant="secondary"
      disabled={disabled}
      onClick={onDownloadAgain}
    >
      <Download className="h-4 w-4" aria-hidden="true" />
      <span>Download Again</span>
    </Button>
  );
}

export function DownloadErrorDialog({
  message,
  onRetryManual,
}: {
  message: string;
  onRetryManual: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-button)] border border-[var(--color-warning)]/40 bg-[#FFFBEB] p-3 text-xs"
    >
      <p className="font-medium text-[var(--color-heading)]">{message}</p>
      <DownloadFallbackButton onManualDownload={onRetryManual} />
    </div>
  );
}

interface DownloadResultPanelProps {
  result: ProcessingResult;
  downloadState: DownloadLifecycleState;
  hasDownloadedOnce: boolean;
  errorMessage: string | null;
  onPrimaryDownload: () => void;
  onDownloadAgain: () => void;
  onManualFallback: () => void;
  onProcessAnother: () => void;
  onDeleteFile: () => void;
}

export function DownloadResultPanel({
  result,
  downloadState,
  hasDownloadedOnce,
  errorMessage,
  onPrimaryDownload,
  onDownloadAgain,
  onManualFallback,
  onProcessAnother,
  onDeleteFile,
}: DownloadResultPanelProps) {
  const isBusy =
    downloadState === "DOWNLOAD_REQUESTED" ||
    downloadState === "AD_ELIGIBILITY_CHECK" ||
    downloadState === "AD_REQUIRED" ||
    downloadState === "AD_IN_PROGRESS";

  return (
    <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <CheckCircle2
            className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-success)]"
            aria-hidden="true"
          />
          <div>
            <h2 className="text-base font-bold text-[var(--color-heading)]">
              {result.isMockPreview
                ? "Development Preview Ready"
                : "Processing Completed"}
            </h2>
            <p className="text-xs text-[var(--color-muted)]">
              {result.outputFilename} · {result.outputFormat.toUpperCase()}
              {result.isZipBundle ? " (ZIP Archive)" : ""}
            </p>
          </div>
        </div>
      </div>

      {result.isMockPreview && (
        <div className="flex items-start gap-2 rounded-[var(--radius-button)] border border-[var(--color-warning)]/30 bg-[#FFFBEB] p-3 text-xs text-[var(--color-body)]">
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-warning)]"
            aria-hidden="true"
          />
          <span>
            <strong>Preview Only:</strong> Processing engine for this tool is
            scheduled for an upcoming release.
          </span>
        </div>
      )}

      {result.targetAchieved === false && (
        <div className="flex items-start gap-2 rounded-[var(--radius-button)] border border-[var(--color-warning)]/30 bg-[#FFFBEB] p-3 text-xs text-[var(--color-body)]">
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-warning)]"
            aria-hidden="true"
          />
          <span>
            Requested target size could not be reached without unacceptable
            quality loss. Closest optimized output is ready.
          </span>
        </div>
      )}

      <dl className="grid grid-cols-3 gap-3 rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] p-3 text-xs">
        <div>
          <dt className="text-[var(--color-muted)]">Original</dt>
          <dd className="mt-0.5 font-semibold text-[var(--color-heading)]">
            {formatDecimalBytes(result.originalTotalBytes)}
          </dd>
        </div>
        <div>
          <dt className="text-[var(--color-muted)]">Generated</dt>
          <dd className="mt-0.5 font-semibold text-[var(--color-heading)]">
            {formatDecimalBytes(result.generatedTotalBytes)}
          </dd>
        </div>
        <div>
          <dt className="text-[var(--color-muted)]">Reduction</dt>
          <dd className="mt-0.5 font-semibold text-[var(--color-success)]">
            {result.reductionPercent}%
          </dd>
        </div>
      </dl>

      {downloadState === "DOWNLOAD_INITIATED" && (
        <p
          role="status"
          aria-live="polite"
          className="text-xs font-medium text-[var(--color-success)]"
        >
          Download initiated. Check your browser downloads folder.
        </p>
      )}

      {downloadState === "AWAITING_USER_CLICK" && (
        <DownloadErrorDialog
          message="Your file is ready. Click below to start your download."
          onRetryManual={onManualFallback}
        />
      )}

      {errorMessage && (
        <DownloadErrorDialog
          message={errorMessage}
          onRetryManual={onManualFallback}
        />
      )}

      <div className="flex flex-wrap items-center gap-2.5">
        {!hasDownloadedOnce ? (
          <Button
            variant="primary"
            disabled={isBusy}
            onClick={onPrimaryDownload}
          >
            {result.isZipBundle ? (
              <Archive className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Download className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {isBusy
                ? "Preparing Download..."
                : result.isZipBundle
                ? "Download All (ZIP)"
                : "Download"}
            </span>
          </Button>
        ) : (
          <DownloadAgainButton
            disabled={isBusy}
            onDownloadAgain={onDownloadAgain}
          />
        )}

        <Button variant="secondary" onClick={onProcessAnother}>
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          <span>Process Another File</span>
        </Button>

        <Button variant="ghost" onClick={onDeleteFile}>
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          <span>Delete File</span>
        </Button>
      </div>
    </div>
  );
}
