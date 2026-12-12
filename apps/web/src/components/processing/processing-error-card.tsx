"use client";

import { FolderOpen, RefreshCw, SlidersHorizontal } from "lucide-react";
import type { ProcessingErrorInfo } from "@pdftoolkit/types";
import { Button } from "@/components/ui/button";
import { ProcessingNotice } from "./processing-notice";

export function ProcessingErrorCard({
  error,
  onRetry,
  onChangeSettings,
  onSelectAnotherFile,
}: {
  error: ProcessingErrorInfo;
  onRetry?: () => void;
  onChangeSettings?: () => void;
  onSelectAnotherFile?: () => void;
}) {
  const retry = error.recoverable && onRetry;
  const hasActions = Boolean(retry || onChangeSettings || onSelectAnotherFile);
  return (
    <div className="mx-auto w-full max-w-[720px]">
      <ProcessingNotice {...error}>
        {hasActions && (
          <>
            {retry && (
              <Button variant="primary" className="min-h-11 bg-[var(--color-action)]" onClick={onRetry}>
                <RefreshCw className="size-4" aria-hidden="true" /> Try again
              </Button>
            )}
            {onChangeSettings && (
              <Button variant="secondary" className="min-h-11" onClick={onChangeSettings}>
                <SlidersHorizontal className="size-4" aria-hidden="true" /> Change settings
              </Button>
            )}
            {onSelectAnotherFile && (
              <Button variant="secondary" className="min-h-11" onClick={onSelectAnotherFile}>
                <FolderOpen className="size-4" aria-hidden="true" /> Choose another file
              </Button>
            )}
          </>
        )}
      </ProcessingNotice>
    </div>
  );
}
