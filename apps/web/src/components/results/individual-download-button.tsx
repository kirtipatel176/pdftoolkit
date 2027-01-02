"use client";

import { useFileDownload } from "./use-file-download";
import { Download } from "lucide-react";
import { triggerBrowserDownload } from "@pdftoolkit/download-manager";
import { Button } from "@/components/ui/button";

interface IndividualDownloadButtonProps {
  file: { bytes: Uint8Array; filename: string; mimeType: string };
  expiresAt: number;
  compact?: boolean;
}

export function IndividualDownloadButton({
  file,
  expiresAt,
  compact = false,
}: IndividualDownloadButtonProps) {
  const { state, save } = useFileDownload(expiresAt);
  const expired = state === "expired";

  return (
    <div className="max-w-full">
      <Button
        type="button"
        variant="secondary"
        size="sm"
        className="min-h-11 max-w-full"
        aria-label={compact ? `Save ${file.filename}` : undefined}
        onClick={() =>
          save(() =>
            triggerBrowserDownload(file.bytes, file.filename, file.mimeType),
          )
        }
        disabled={expired}
      >
        <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="max-w-[200px] truncate">
          {expired ? "Expired" : compact ? "Save" : file.filename}
        </span>
      </Button>
      {state === "failed" && (
        <p role="alert" className="mt-1 max-w-48 text-xs text-red-700">
          Download didn’t start. Try saving again or download the ZIP.
        </p>
      )}
    </div>
  );
}
