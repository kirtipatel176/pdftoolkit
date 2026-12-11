"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { formatDecimalBytes } from "@pdftoolkit/config";
import type { ProcessingResult } from "@pdftoolkit/types";
import { Button } from "@/components/ui/button";
import { CompressionComparisonCard } from "./compression-comparison";
import {
  ManualDownloadButton,
  getDownloadButtonLabel,
} from "./manual-download-button";

interface ProcessingSuccessCardProps {
  result: ProcessingResult;
  downloadDisabled: boolean;
  onDirectDownload?: () => void;
  statusMessage?: string;
  onPrimaryDownloadClick: () => void;
  onProcessAnother: () => void;
  onDeleteFile: () => void;
  relatedTools?: readonly { id: string; name: string; slug: string }[];
}

export function ProcessingSuccessCard({
  result,
  downloadDisabled,
  onDirectDownload,
  statusMessage,
  onPrimaryDownloadClick,
  onProcessAnother,
  onDeleteFile,
  relatedTools = [],
}: ProcessingSuccessCardProps) {
  const isCompressionTool =
    result.toolId === "compress-pdf" ||
    result.toolId === "compress-image" ||
    result.toolId.includes("size-reducer");

  const disclosureId = React.useId();
  const format = result.isZipBundle ? "ZIP" : result.outputFormat.toUpperCase();
  const primaryButtonLabel = getDownloadButtonLabel(format);

  return (
    <section
      aria-label="Processing result"
      className="mx-auto w-full max-w-[640px] rounded-[10px] border border-[#E4E4E7] bg-white text-[#18181B] p-4 sm:p-6 lg:p-8 shadow-xs space-y-5"
    >
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F0FDF4] text-[#16A34A]">
          <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 space-y-0.5">
          <h2 className="text-lg sm:text-xl font-bold text-[var(--color-heading)]">
            {result.isMockPreview ? "Preview ready" : `Your ${format} is ready!`}
          </h2>
          <p className="text-sm text-[#71717A]">
            Your file is ready to save.
          </p>
        </div>
      </div>

      {result.isMockPreview && (
        <div className="flex items-start gap-2 rounded-[var(--radius-button)] border border-[var(--color-warning)]/30 bg-[var(--color-warning-bg)] p-3 text-xs text-[var(--color-body)]">
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-warning)]"
            aria-hidden="true"
          />
          <span>
            <strong>Preview Only:</strong> This preview demonstrates the
            processing and manual download workflow for an upcoming tool.
          </span>
        </div>
      )}

      <div className="flex items-center gap-3 rounded-[10px] border border-[#E4E4E7] bg-[#F8F9FA] p-3.5">
        <FileText className="h-6 w-6 shrink-0 text-[#E52520]" aria-hidden="true" />
        <div className="min-w-0">
          <p className="break-all text-sm font-semibold">{result.outputFilename}</p>
          <p className="text-xs text-[#71717A]">
            {format} · {formatDecimalBytes(result.generatedTotalBytes)}
            {result.pageCount ? ` · ${result.pageCount} ${result.pageCount === 1 ? "page" : "pages"}` : ""}
          </p>
        </div>
      </div>

      {isCompressionTool && (
        <CompressionComparisonCard
          originalBytes={result.originalTotalBytes}
          generatedBytes={result.generatedTotalBytes}
          targetSizeBytes={result.targetSizeBytes}
          targetAchieved={result.targetAchieved}
        />
      )}

      <div className="space-y-2 text-center">
        <ManualDownloadButton
          label={primaryButtonLabel}
          disabled={downloadDisabled}
          describedBy={disclosureId}
          onClick={onPrimaryDownloadClick}
        />
        <div className="min-h-16 space-y-1">
          <p id={disclosureId} role="status" className="text-xs text-[#71717A]">
            {onDirectDownload
              ? "The first click opens a sponsor in a new tab. Click again to save your file."
              : statusMessage}
          </p>
          {onDirectDownload && (
            <button
              type="button"
              onClick={onDirectDownload}
              className="min-h-8 cursor-pointer text-xs font-semibold underline underline-offset-2"
            >
              Download directly
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[var(--color-border)]">
        <Button
          variant="secondary"
          className="min-h-[44px]"
          onClick={onProcessAnother}
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          <span>Start Again</span>
        </Button>

        <Button
          variant="ghost"
          className="min-h-[44px]"
          onClick={onDeleteFile}
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          <span>Delete File</span>
        </Button>
      </div>

      <p className="text-xs text-[#71717A]">Your file is processed and kept temporarily in this browser.</p>

      {relatedTools.length > 0 && (
        <div className="pt-2 border-t border-[var(--color-border)] space-y-2">
          <p className="text-xs font-semibold text-[var(--color-muted)] uppercase tracking-wider">
            Related Tools
          </p>
          <div className="flex flex-wrap gap-2">
            {relatedTools.slice(0, 4).map((t) => (
              <Link
                key={t.id}
                href={`/workspace/${t.slug}/`}
                className="inline-flex min-h-[36px] items-center rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-1 text-xs font-medium text-[var(--color-heading)] hover:bg-[var(--color-primary-light)]"
              >
                {t.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
