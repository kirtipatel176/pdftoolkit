"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { formatDecimalBytes } from "@pdftoolkit/config";
import { DOWNLOAD_AD_CONFIG } from "@pdftoolkit/config";
import type { ProcessingResult } from "@pdftoolkit/types";
import { TOOL_SUCCESS_HEADINGS } from "@/lib/processing/processing-state-machine";
import { Button } from "@/components/ui/button";
import { CompressionComparisonCard } from "./compression-comparison";
import {
  ManualDownloadButton,
  getDownloadButtonLabel,
} from "./manual-download-button";

interface ProcessingSuccessCardProps {
  result: ProcessingResult;
  isBusy?: boolean;
  onPrimaryDownloadClick: () => void;
  onProcessAnother: () => void;
  onDeleteFile: () => void;
  relatedTools?: readonly { id: string; name: string; slug: string }[];
  children?: React.ReactNode;
}

export function ProcessingSuccessCard({
  result,
  isBusy = false,
  onPrimaryDownloadClick,
  onProcessAnother,
  onDeleteFile,
  relatedTools = [],
  children,
}: ProcessingSuccessCardProps) {
  const isCompressionTool =
    result.toolId === "compress-pdf" ||
    result.toolId === "compress-image" ||
    result.toolId.includes("size-reducer");

  const heading = result.isMockPreview
    ? "Preview Ready"
    : TOOL_SUCCESS_HEADINGS[result.toolId] ?? "Your document is ready!";

  const primaryButtonLabel = getDownloadButtonLabel({
    outputFormat: result.outputFormat,
    isZipBundle: result.isZipBundle,
    isUnlockedNow: false,
    fileCount: result.fileCount,
  });

  const adDisclosure = DOWNLOAD_AD_CONFIG.providerApprovedForGating
    ? "Watch a short video advertisement to unlock your download."
    : "An eligible video advertisement may play before downloading.";

  return (
    <section
      aria-label="Processing result"
      className="mx-auto w-full max-w-[720px] rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6 lg:p-8 shadow-xs space-y-5"
    >
      <div className="flex items-start gap-3">
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-success-bg)] text-[var(--color-success)]">
          <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 space-y-0.5">
          <h2 className="text-lg sm:text-xl font-bold text-[var(--color-heading)]">
            {heading}
          </h2>
          <p className="text-sm text-[var(--color-body)]">
            Your document has been successfully processed.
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

      {isCompressionTool ? (
        <CompressionComparisonCard
          originalBytes={result.originalTotalBytes}
          generatedBytes={result.generatedTotalBytes}
          targetSizeBytes={result.targetSizeBytes}
          targetAchieved={result.targetAchieved}
        />
      ) : (
        <dl className="grid grid-cols-2 sm:grid-cols-3 gap-3 rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] p-3.5 text-xs">
          <div className="min-w-0">
            <dt className="text-[var(--color-muted)]">Generated file</dt>
            <dd
              className="mt-0.5 font-semibold text-[var(--color-heading)] truncate"
              title={result.outputFilename}
            >
              {result.outputFilename}
            </dd>
          </div>
          <div>
            <dt className="text-[var(--color-muted)]">Output size</dt>
            <dd className="mt-0.5 font-semibold text-[var(--color-heading)]">
              {formatDecimalBytes(result.generatedTotalBytes)}
            </dd>
          </div>
          <div>
            <dt className="text-[var(--color-muted)]">
              {typeof result.pageCount === "number" && result.pageCount > 0
                ? "Pages"
                : "Format"}
            </dt>
            <dd className="mt-0.5 font-semibold text-[var(--color-heading)]">
              {typeof result.pageCount === "number" && result.pageCount > 0
                ? `${result.pageCount} ${result.pageCount === 1 ? "page" : "pages"}`
                : result.isZipBundle
                ? "ZIP Archive"
                : result.outputFormat.toUpperCase()}
            </dd>
          </div>
        </dl>
      )}

      {/* Slot for DownloadReadyCard or initial primary Download button */}
      {children ? (
        children
      ) : (
        <div className="space-y-2">
          <ManualDownloadButton
            label={isBusy ? "Checking availability..." : primaryButtonLabel}
            isZipBundle={result.isZipBundle}
            disabled={isBusy}
            onClick={onPrimaryDownloadClick}
          />
          {DOWNLOAD_AD_CONFIG.enabled && (
            <p className="text-xs text-[var(--color-muted)]">{adDisclosure}</p>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[var(--color-border)]">
        <Button
          variant="secondary"
          className="min-h-[44px]"
          onClick={onProcessAnother}
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          <span>Process Another File</span>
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

      {relatedTools.length > 0 && (
        <div className="pt-2 border-t border-[var(--color-border)] space-y-2">
          <p className="text-xs font-semibold text-[var(--color-muted)] uppercase tracking-wider">
            Related Tools
          </p>
          <div className="flex flex-wrap gap-2">
            {relatedTools.slice(0, 4).map((t) => (
              <Link
                key={t.id}
                href={`/workspace/${t.slug}`}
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
