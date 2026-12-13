"use client";

import * as React from "react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { formatDecimalBytes } from "@pdftoolkit/config";
import { Button } from "@/components/ui/button";

interface CompressionComparisonCardProps {
  originalBytes: number;
  generatedBytes: number;
  targetSizeBytes?: number;
  targetAchieved?: boolean;
  inputDimensions?: { width: number; height: number };
  outputDimensions?: { width: number; height: number };
  outputFormat?: string;
  appliedQuality?: number;
  durationMs?: number;
  originalPreviewUrl?: string;
  generatedPreviewUrl?: string;
  onChangeSettings?: () => void;
}

export function CompressionComparisonCard({
  originalBytes,
  generatedBytes,
  targetSizeBytes,
  targetAchieved,
  inputDimensions,
  outputDimensions,
  outputFormat,
  appliedQuality,
  durationMs,
  originalPreviewUrl,
  generatedPreviewUrl,
  onChangeSettings,
}: CompressionComparisonCardProps) {
  const bytesDiff = originalBytes - generatedBytes;
  const rawPercent =
    originalBytes > 0 ? (bytesDiff / originalBytes) * 100 : 0;
  const roundedPercent = Math.round(Math.abs(rawPercent) * 10) / 10;
  const isReduced = bytesDiff >= 0;

  const compressedBarWidth =
    originalBytes > 0
      ? Math.min(100, Math.max(4, Math.round((generatedBytes / originalBytes) * 100)))
      : 100;

  return (
    <div className="rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] p-4 space-y-3">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 text-xs">
        <div>
          <span className="text-[var(--color-muted)]">Original file</span>
          <p className="mt-0.5 text-sm font-semibold text-[var(--color-heading)]">
            {formatDecimalBytes(originalBytes)}
          </p>
        </div>
        <div>
          <span className="text-[var(--color-muted)]">Compressed file</span>
          <p className="mt-0.5 text-sm font-semibold text-[var(--color-heading)]">
            {formatDecimalBytes(generatedBytes)}
          </p>
        </div>
        <div>
          <span className="text-[var(--color-muted)]">
            {isReduced ? "Size reduction" : "Size change"}
          </span>
          <p
            className={`mt-0.5 text-sm font-bold ${
              isReduced
                ? "text-[var(--color-success)]"
                : "text-[var(--color-warning)]"
            }`}
          >
            {isReduced
              ? `${roundedPercent}% (${formatDecimalBytes(bytesDiff)} saved)`
              : `+${roundedPercent}% larger`}
          </p>
        </div>
      </div>

      {/* Visual horizontal comparison bar */}
      <div className="space-y-1.5" aria-hidden="true">
        <div className="flex items-center gap-2 text-[11px] text-[var(--color-muted)]">
          <span className="w-20 shrink-0">Original</span>
          <div className="h-2 flex-1 rounded-full bg-[#E4E4E7]" />
        </div>
        <div className="flex items-center gap-2 text-[11px] text-[var(--color-muted)]">
          <span className="w-20 shrink-0">Compressed</span>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#F4F4F5]">
            <div
              className={`h-full rounded-full transition-[width] duration-300 ${
                isReduced ? "bg-[var(--color-success)]" : "bg-[var(--color-warning)]"
              }`}
              style={{ width: `${compressedBarWidth}%` }}
            />
          </div>
        </div>
      </div>

      {(inputDimensions || outputDimensions || outputFormat || appliedQuality || typeof durationMs === "number") && (
        <dl className="grid grid-cols-2 gap-2 border-t border-[var(--color-border)] pt-2.5 text-[11px] sm:grid-cols-4">
          {inputDimensions && (
            <div>
              <dt className="text-[var(--color-muted)]">Original dimensions</dt>
              <dd className="font-semibold text-[var(--color-heading)] tabular-nums">
                {inputDimensions.width} × {inputDimensions.height}
              </dd>
            </div>
          )}
          {outputDimensions && (
            <div>
              <dt className="text-[var(--color-muted)]">Output dimensions</dt>
              <dd className="font-semibold text-[var(--color-heading)] tabular-nums">
                {outputDimensions.width} × {outputDimensions.height}
              </dd>
            </div>
          )}
          {outputFormat && (
            <div>
              <dt className="text-[var(--color-muted)]">Output format</dt>
              <dd className="font-semibold uppercase text-[var(--color-heading)]">
                {outputFormat}
                {typeof appliedQuality === "number" ? ` (${appliedQuality}%)` : ""}
              </dd>
            </div>
          )}
          {typeof durationMs === "number" && (
            <div>
              <dt className="text-[var(--color-muted)]">Duration</dt>
              <dd className="font-semibold text-[var(--color-heading)] tabular-nums">
                {durationMs < 1000 ? `${durationMs} ms` : `${(durationMs / 1000).toFixed(2)} s`}
              </dd>
            </div>
          )}
        </dl>
      )}

      {originalPreviewUrl && generatedPreviewUrl && (
        <div className="grid grid-cols-2 gap-3 border-t border-[var(--color-border)] pt-3">
          <div className="space-y-1">
            <p className="text-[11px] font-semibold text-[var(--color-muted)]">
              Before ({formatDecimalBytes(originalBytes)})
            </p>
            <div className="flex h-36 items-center justify-center overflow-hidden rounded-[6px] border border-[var(--color-border)] bg-white p-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={originalPreviewUrl}
                alt="Original image preview"
                className="max-h-full max-w-full object-contain"
              />
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-[11px] font-semibold text-[var(--color-muted)]">
              After ({formatDecimalBytes(generatedBytes)})
            </p>
            <div className="flex h-36 items-center justify-center overflow-hidden rounded-[6px] border border-[var(--color-border)] bg-white p-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={generatedPreviewUrl}
                alt="Compressed image preview"
                className="max-h-full max-w-full object-contain"
              />
            </div>
          </div>
        </div>
      )}

      {typeof targetSizeBytes === "number" && targetSizeBytes > 0 && (
        <div
          className={`flex items-start gap-2 rounded-[var(--radius-button)] border p-2.5 text-xs ${
            targetAchieved
              ? "border-[var(--color-success)]/30 bg-[var(--color-success-bg)] text-[var(--color-heading)]"
              : "border-[var(--color-warning)]/30 bg-[var(--color-warning-bg)] text-[var(--color-body)]"
          }`}
        >
          {targetAchieved ? (
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-success)]"
              aria-hidden="true"
            />
          ) : (
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-warning)]"
              aria-hidden="true"
            />
          )}
          <span>
            {targetAchieved
              ? `Requested target size (${formatDecimalBytes(targetSizeBytes)}) achieved.`
              : `Requested target size (${formatDecimalBytes(targetSizeBytes)}) could not be reached without unacceptable quality loss. Closest optimized output is ready.`}
          </span>
        </div>
      )}
      {targetAchieved === false && onChangeSettings && (
        <div className="space-y-2">
          <p className="text-sm text-[var(--color-body)]">
            You can keep this file or adjust the target and compression settings, then try again.
          </p>
          <Button type="button" variant="secondary" className="min-h-11" onClick={onChangeSettings}>
            Change compression settings
          </Button>
        </div>
      )}
    </div>
  );
}
