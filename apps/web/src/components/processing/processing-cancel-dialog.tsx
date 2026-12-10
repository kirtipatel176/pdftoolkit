"use client";

import * as React from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ProcessingCancellationDialogProps {
  open: boolean;
  onContinue: () => void;
  onConfirmCancel: () => void;
}

export function ProcessingCancellationDialog({
  open,
  onContinue,
  onConfirmCancel,
}: ProcessingCancellationDialogProps) {
  const continueBtnRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    if (open) {
      continueBtnRef.current?.focus();
    }
  }, [open]);

  React.useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onContinue();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onContinue]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cancel-processing-title"
      aria-describedby="cancel-processing-desc"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
    >
      <div className="w-full max-w-md rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6 shadow-lg">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-warning-bg)] text-[var(--color-warning)]">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <h3
              id="cancel-processing-title"
              className="text-base font-bold text-[var(--color-heading)]"
            >
              Cancel processing?
            </h3>
            <p
              id="cancel-processing-desc"
              className="text-sm text-[var(--color-body)]"
            >
              Your current processing operation will stop. You can select your
              files and try again.
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
          <Button
            ref={continueBtnRef}
            variant="secondary"
            className="min-h-[44px] w-full sm:w-auto"
            onClick={onContinue}
          >
            Continue Processing
          </Button>
          <Button
            variant="primary"
            className="min-h-[44px] w-full sm:w-auto"
            onClick={onConfirmCancel}
          >
            Cancel Processing
          </Button>
        </div>
      </div>
    </div>
  );
}
