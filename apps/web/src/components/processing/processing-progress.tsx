"use client";

import * as React from "react";
import { Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ProcessingProgressProps {
  stageLabel: string;
  progressPercent: number | null;
  fileCount: number;
  onCancel: () => void;
}

export function ProcessingProgress({
  stageLabel,
  progressPercent,
  fileCount,
  onCancel,
}: ProcessingProgressProps) {
  const isIndeterminate = progressPercent === null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Loader2
            className="h-5 w-5 animate-spin text-[var(--color-primary)]"
            aria-hidden="true"
          />
          <div>
            <p className="text-sm font-semibold text-[var(--color-heading)]">
              {stageLabel || "Processing files..."}
            </p>
            <p className="text-xs text-[var(--color-muted)]">
              {fileCount} {fileCount === 1 ? "file" : "files"} in queue
            </p>
          </div>
        </div>

        <Button variant="secondary" size="sm" onClick={onCancel}>
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Cancel</span>
        </Button>
      </div>

      <div
        aria-label="Processing progress"
        className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[var(--color-background)]"
      >
        {isIndeterminate ? (
          <div className="h-full w-1/3 animate-pulse rounded-full bg-[var(--color-primary)]" />
        ) : (
          <div
            className="h-full rounded-full bg-[var(--color-primary)] transition-all"
            style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
          />
        )}
      </div>
    </div>
  );
}
