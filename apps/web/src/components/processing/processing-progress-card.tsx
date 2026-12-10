"use client";

import * as React from "react";
import { ShieldCheck, X } from "lucide-react";
import type {
  ProcessingStageItem,
  WorkspaceFile,
} from "@pdftoolkit/types";
import { Button } from "@/components/ui/button";
import {
  CircularProgressIndicator,
  type CircularProgressState,
} from "./circular-progress";
import { LinearProgressIndicator } from "./linear-progress";
import { ProcessingStageIndicator } from "./processing-stage-indicator";
import { ProcessingFileList } from "./processing-file-list";

interface ProcessingProgressCardProps {
  title: string;
  operationDescription: string;
  percent: number | null;
  progressState?: CircularProgressState;
  files: readonly WorkspaceFile[];
  completedFiles?: number;
  stages?: readonly ProcessingStageItem[];
  onRequestCancel: () => void;
  isCancelling?: boolean;
}

export function SecureProcessingIndicator() {
  return (
    <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-1 text-xs font-medium text-[var(--color-body)]">
      <ShieldCheck
        className="h-3.5 w-3.5 text-[var(--color-success)]"
        aria-hidden="true"
      />
      <span>Local Browser Processing · No Server Upload</span>
    </div>
  );
}

export function ProcessingProgressCard({
  title,
  operationDescription,
  percent,
  progressState,
  files,
  completedFiles,
  stages,
  onRequestCancel,
  isCancelling = false,
}: ProcessingProgressCardProps) {
  const totalFiles = files.length;
  const resolvedCompleted =
    typeof completedFiles === "number" ? completedFiles : undefined;

  return (
    <section
      role="status"
      aria-live="polite"
      aria-label={title}
      className="mx-auto w-full max-w-[720px] rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6 lg:p-8 shadow-xs"
    >
      <div className="flex flex-col items-center text-center space-y-5">
        <SecureProcessingIndicator />

        <CircularProgressIndicator
          percent={percent}
          state={progressState}
          label={title}
        />

        <div className="space-y-1.5 max-w-md">
          <h2 className="text-[24px] sm:text-[28px] lg:text-[30px] font-bold tracking-tight text-[var(--color-heading)] leading-tight">
            {title}
          </h2>
          {percent !== null && (
            <p className="text-sm font-semibold text-[var(--color-primary)] tabular-nums">
              {Math.min(100, Math.max(0, Math.round(percent)))}% completed
            </p>
          )}
          <p className="text-sm text-[var(--color-body)]">
            {operationDescription || "Processing your document..."}
          </p>
          {resolvedCompleted !== undefined && totalFiles > 1 && (
            <p className="text-xs font-medium text-[var(--color-muted)]">
              {resolvedCompleted} of {totalFiles} files completed
            </p>
          )}
        </div>

        <div className="w-full space-y-2">
          <LinearProgressIndicator
            percent={percent}
            variant="overall"
            status={
              progressState === "completed"
                ? "completed"
                : progressState === "failed"
                ? "failed"
                : progressState === "cancelled"
                ? "cancelled"
                : "active"
            }
            label={title}
          />
        </div>

        {stages && stages.length > 0 && (
          <ProcessingStageIndicator stages={stages} />
        )}

        {files.length > 0 && (
          <div className="w-full text-left">
            <ProcessingFileList files={files} overallStatus="processing" />
          </div>
        )}

        <div className="w-full pt-1 flex flex-col items-center gap-3">
          <Button
            variant="secondary"
            disabled={isCancelling}
            onClick={onRequestCancel}
            className="min-h-[48px] w-full sm:w-auto sm:min-w-[200px]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            <span>
              {isCancelling ? "Cancelling..." : "Cancel Processing"}
            </span>
          </Button>

          <p className="text-xs text-[var(--color-muted)]">
            Please keep this tab open while your files are being processed.
          </p>
        </div>
      </div>
    </section>
  );
}
