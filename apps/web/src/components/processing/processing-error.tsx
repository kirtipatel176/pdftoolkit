"use client";

import * as React from "react";
import { RotateCcw } from "lucide-react";
import type { ProcessingErrorInfo } from "@pdftoolkit/types";
import { SecurityWarning } from "@/components/security/security-warning";
import { Button } from "@/components/ui/button";

export function ProcessingError({
  error,
  onRetry,
}: {
  error: ProcessingErrorInfo;
  onRetry?: () => void;
}) {
  return (
    <div className="space-y-3">
      <SecurityWarning error={error} />
      {error.recoverable && onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Dismiss &amp; Try Again</span>
        </Button>
      )}
    </div>
  );
}
