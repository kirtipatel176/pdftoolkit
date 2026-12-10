"use client";

import * as React from "react";
import { CheckCircle2, Unlock } from "lucide-react";
import { formatDecimalBytes } from "@pdftoolkit/config";
import type { ProcessingResult } from "@pdftoolkit/types";
import {
  ManualDownloadButton,
  getDownloadButtonLabel,
} from "./manual-download-button";

interface DownloadReadyCardProps {
  result: ProcessingResult;
  fallbackMessage?: string | null;
  hasDownloadedOnce: boolean;
  onManualDownloadClick: () => void;
}

export function DownloadReadyCard({
  result,
  fallbackMessage,
  hasDownloadedOnce,
  onManualDownloadClick,
}: DownloadReadyCardProps) {
  const buttonLabel = getDownloadButtonLabel({
    outputFormat: result.outputFormat,
    isZipBundle: result.isZipBundle,
    isUnlockedNow: true,
    fileCount: result.fileCount,
  });

  return (
    <div
      role="region"
      aria-label="Download ready"
      className="rounded-[var(--radius-card)] border border-[var(--color-success)]/30 bg-[var(--color-success-bg)] p-4 sm:p-5 space-y-4"
    >
      <div className="flex items-start gap-3">
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[var(--color-success)] border border-[var(--color-success)]/20">
          <Unlock className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 space-y-0.5">
          <h3 className="text-base font-bold text-[var(--color-heading)]">
            Your download is ready!
          </h3>
          <p className="text-xs sm:text-sm text-[var(--color-body)]">
            {fallbackMessage || "Click below to download your processed file."}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-xs">
        <span
          className="font-medium text-[var(--color-heading)] truncate max-w-[260px] sm:max-w-sm"
          title={result.outputFilename}
        >
          {result.outputFilename}
        </span>
        <span className="text-[var(--color-muted)] shrink-0">
          {formatDecimalBytes(result.generatedTotalBytes)} ·{" "}
          {result.isZipBundle ? "ZIP Archive" : result.outputFormat.toUpperCase()}
        </span>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <ManualDownloadButton
          label={buttonLabel}
          isZipBundle={result.isZipBundle}
          onClick={onManualDownloadClick}
        />

        {hasDownloadedOnce && (
          <span
            role="status"
            aria-live="polite"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-success)]"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Download initiated. Check your downloads folder.</span>
          </span>
        )}
      </div>
    </div>
  );
}
