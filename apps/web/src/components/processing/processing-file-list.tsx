"use client";

import * as React from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { FileItemProcessingStatus, WorkspaceFile } from "@pdftoolkit/types";
import { ProcessingFileItem } from "./processing-file-item";

interface ProcessingFileListProps {
  files: readonly WorkspaceFile[];
  overallStatus?: FileItemProcessingStatus;
  onRetryFile?: (fileId: string) => void;
  collapseThreshold?: number;
}

export function ProcessingFileList({
  files,
  overallStatus,
  onRetryFile,
  collapseThreshold = 4,
}: ProcessingFileListProps) {
  const [expanded, setExpanded] = React.useState(files.length <= collapseThreshold);

  if (files.length === 0) return null;

  const visibleFiles = expanded ? files : files.slice(0, 3);
  const hiddenCount = files.length - visibleFiles.length;

  return (
    <div className="w-full space-y-2">
      <ul aria-label="Files being processed" className="space-y-2">
        {visibleFiles.map((file) => (
          <ProcessingFileItem
            key={file.id}
            file={file}
            status={file.processingStatus ?? overallStatus ?? "waiting"}
            progressPercent={file.processingProgress ?? null}
            errorMessage={file.processingError}
            onRetryFile={onRetryFile}
          />
        ))}
      </ul>

      {files.length > collapseThreshold && (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-xs font-medium text-[var(--color-heading)] hover:bg-[var(--color-surface)] cursor-pointer"
        >
          {expanded ? (
            <>
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
              <span>Show fewer files</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
              <span>Show all {files.length} files ({hiddenCount} more)</span>
            </>
          )}
        </button>
      )}
    </div>
  );
}
