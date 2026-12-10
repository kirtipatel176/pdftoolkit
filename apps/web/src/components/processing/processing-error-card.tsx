"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  FolderOpen,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import type { ProcessingErrorInfo, WorkspaceFile } from "@pdftoolkit/types";
import { Button } from "@/components/ui/button";

interface ProcessingErrorCardProps {
  error: ProcessingErrorInfo & { hint?: string };
  successfulFiles?: readonly WorkspaceFile[];
  failedFiles?: readonly WorkspaceFile[];
  onRetry?: () => void;
  onChangeSettings?: () => void;
  onSelectAnotherFile?: () => void;
  onRetryFailedFiles?: () => void;
  onDownloadSuccessfulFiles?: () => void;
}

function formatErrorTitle(title: string): string {
  if (/^[A-Z0-9_]+$/.test(title)) {
    return title
      .toLowerCase()
      .split("_")
      .filter(Boolean)
      .map((w) => (w === "pdf" || w === "zip" ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1)))
      .join(" ");
  }
  return title;
}

export function ProcessingErrorCard({
  error,
  successfulFiles = [],
  failedFiles = [],
  onRetry,
  onChangeSettings,
  onSelectAnotherFile,
  onRetryFailedFiles,
  onDownloadSuccessfulFiles,
}: ProcessingErrorCardProps) {
  const isPartial = successfulFiles.length > 0 && failedFiles.length > 0;
  const displayTitle = isPartial
    ? "Processing Partially Completed"
    : formatErrorTitle(error.title);

  return (
    <div
      role="alert"
      className="mx-auto w-full max-w-[720px] rounded-[var(--radius-card)] border border-[var(--color-error)]/25 bg-[var(--color-surface)] p-4 sm:p-6 shadow-xs space-y-4"
    >
      <div className="flex items-start gap-3">
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-error-bg)] text-[var(--color-error)]">
          <AlertCircle className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 space-y-1">
          <h2 className="text-base sm:text-lg font-bold text-[var(--color-heading)]">
            {displayTitle}
          </h2>
          <p className="text-sm text-[var(--color-body)]">{error.message}</p>
          {error.hint && (
            <p className="text-xs text-[var(--color-muted)]">{error.hint}</p>
          )}
        </div>
      </div>

      {isPartial && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-success-bg)] p-3 space-y-1.5">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-success)]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>Succeeded ({successfulFiles.length})</span>
            </p>
            <ul className="space-y-1 text-xs text-[var(--color-body)]">
              {successfulFiles.map((f) => (
                <li key={f.id} className="truncate" title={f.name}>
                  {f.name}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-error-bg)] p-3 space-y-1.5">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-error)]">
              <AlertCircle className="h-4 w-4" aria-hidden="true" />
              <span>Failed ({failedFiles.length})</span>
            </p>
            <ul className="space-y-1 text-xs text-[var(--color-body)]">
              {failedFiles.map((f) => (
                <li key={f.id} className="truncate" title={f.name}>
                  {f.name}
                  {f.processingError ? ` — ${f.processingError}` : ""}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 pt-1">
        {isPartial && onDownloadSuccessfulFiles && (
          <Button
            variant="primary"
            className="min-h-[42px]"
            onClick={onDownloadSuccessfulFiles}
          >
            <span>Download Successful Files</span>
          </Button>
        )}

        {isPartial && onRetryFailedFiles && (
          <Button
            variant="secondary"
            className="min-h-[42px]"
            onClick={onRetryFailedFiles}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Retry Failed Files</span>
          </Button>
        )}

        {!isPartial && error.recoverable && onRetry && (
          <Button variant="primary" className="min-h-[42px]" onClick={onRetry}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Try Again</span>
          </Button>
        )}

        {onChangeSettings && (
          <Button
            variant="secondary"
            className="min-h-[42px]"
            onClick={onChangeSettings}
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            <span>Change Settings</span>
          </Button>
        )}

        {onSelectAnotherFile && (
          <Button
            variant="secondary"
            className="min-h-[42px]"
            onClick={onSelectAnotherFile}
          >
            <FolderOpen className="h-4 w-4" aria-hidden="true" />
            <span>Select Another File</span>
          </Button>
        )}

        <Link
          href="/tools"
          className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-[var(--radius-button)] px-3 py-2 text-sm font-medium text-[var(--color-muted)] hover:bg-[var(--color-background)] hover:text-[var(--color-heading)] sm:ml-auto transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>All Tools</span>
        </Link>
      </div>
    </div>
  );
}
