"use client";

import * as React from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileText,
  Image as ImageIcon,
  Loader2,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { formatDecimalBytes } from "@pdftoolkit/config";
import type { FileItemProcessingStatus, WorkspaceFile } from "@pdftoolkit/types";
import { LinearProgressIndicator } from "./linear-progress";

interface ProcessingFileItemProps {
  file: WorkspaceFile;
  status?: FileItemProcessingStatus;
  progressPercent?: number | null;
  errorMessage?: string;
  onRetryFile?: (fileId: string) => void;
}

const STATUS_LABELS: Record<FileItemProcessingStatus, string> = {
  waiting: "Waiting",
  validating: "Validating",
  processing: "Processing",
  verifying: "Verifying",
  completed: "Completed",
  failed: "Failed",
  cancelled: "Cancelled",
};

export function ProcessingFileItem({
  file,
  status = file.processingStatus ?? "waiting",
  progressPercent = file.processingProgress ?? null,
  errorMessage = file.processingError,
  onRetryFile,
}: ProcessingFileItemProps) {
  const isImage =
    file.extension === "jpg" ||
    file.extension === "jpeg" ||
    file.extension === "png" ||
    file.extension === "webp" ||
    file.extension === "heic";

  const showProgressBar =
    status === "processing" || status === "validating" || status === "verifying";

  return (
    <li className="rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-surface)] p-3 space-y-2">
      <div className="flex items-center justify-between gap-2.5 min-w-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-primary-light)] text-[var(--color-primary)]">
            {isImage ? (
              <ImageIcon className="h-4 w-4" aria-hidden="true" />
            ) : (
              <FileText className="h-4 w-4" aria-hidden="true" />
            )}
          </span>

          <div className="min-w-0">
            <p
              className="truncate text-xs sm:text-sm font-medium text-[var(--color-heading)]"
              title={file.name}
            >
              {file.name}
            </p>
            <p className="text-[11px] text-[var(--color-muted)]">
              {formatDecimalBytes(file.sizeBytes)}
              {typeof file.pageCount === "number" && file.pageCount > 0
                ? ` · ${file.pageCount} ${file.pageCount === 1 ? "page" : "pages"}`
                : ""}
              {file.dimensions
                ? ` · ${file.dimensions.width}×${file.dimensions.height}`
                : ""}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`inline-flex items-center gap-1 text-[11px] font-medium ${
              status === "completed"
                ? "text-[var(--color-success)]"
                : status === "failed"
                ? "text-[var(--color-error)]"
                : status === "processing" ||
                  status === "validating" ||
                  status === "verifying"
                ? "text-[var(--color-primary)]"
                : "text-[var(--color-muted)]"
            }`}
          >
            {status === "completed" && (
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {(status === "processing" ||
              status === "validating" ||
              status === "verifying") && (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            )}
            {status === "failed" && (
              <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {status === "cancelled" && (
              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {status === "waiting" && (
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{STATUS_LABELS[status]}</span>
          </span>

          {status === "failed" && onRetryFile && (
            <button
              type="button"
              onClick={() => onRetryFile(file.id)}
              className="inline-flex min-h-[32px] items-center gap-1 rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] px-2 py-1 text-[11px] font-medium text-[var(--color-heading)] hover:bg-[var(--color-primary-light)] cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Retry</span>
            </button>
          )}
        </div>
      </div>

      {showProgressBar && (
        <LinearProgressIndicator
          percent={progressPercent}
          variant="file"
          status="active"
          label={`Progress for ${file.name}`}
        />
      )}

      {status === "failed" && errorMessage && (
        <p className="text-[11px] text-[var(--color-error)]">{errorMessage}</p>
      )}
    </li>
  );
}
