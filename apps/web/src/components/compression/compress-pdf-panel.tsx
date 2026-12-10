"use client";

import * as React from "react";
import { AlertTriangle, SlidersHorizontal } from "lucide-react";
import { COMPRESSION_LIMITS, kbToBytes, mbToBytes } from "@pdftoolkit/config";
import type { PdfCompressionSettings, PdfRenderDpiOption } from "@pdftoolkit/pdf-engine";
import type { CompressionMode, SizeUnit } from "@pdftoolkit/types";
import { CompressionModeSelector } from "@/components/settings/compression-mode";
import { TargetSizeInput } from "@/components/settings/target-size-input";
import { QualitySlider } from "@/components/settings/quality-slider";
import {
  DPISelector,
  GrayscaleToggle,
  MetadataRemovalToggle,
} from "@/components/settings/output-format";
import { AdvancedSettingsAccordion } from "@/components/settings/advanced-settings";

const TARGET_PRESETS: ReadonlyArray<{ label: string; value: number; unit: SizeUnit }> = [
  { label: "50 KB", value: 50, unit: "KB" },
  { label: "100 KB", value: 100, unit: "KB" },
  { label: "200 KB", value: 200, unit: "KB" },
  { label: "300 KB", value: 300, unit: "KB" },
  { label: "500 KB", value: 500, unit: "KB" },
  { label: "1 MB", value: 1, unit: "MB" },
  { label: "2 MB", value: 2, unit: "MB" },
  { label: "5 MB", value: 5, unit: "MB" },
];

export interface CompressPdfFormState {
  mode: CompressionMode;
  targetValue: number | undefined;
  targetUnit: SizeUnit;
  imageQuality: number;
  imageDpi: PdfRenderDpiOption;
  grayscale: boolean;
  removeMetadata: boolean;
  removeUnusedObjects: boolean;
  deduplicateResources: boolean;
  compressStreams: boolean;
  downsampleImages: boolean;
  recompressImages: boolean;
  preserveSelectableText: boolean;
  preserveLinksAndBookmarks: boolean;
  removeAttachments: boolean;
  allowRasterizeFallback: boolean;
}

export const DEFAULT_COMPRESS_PDF_STATE: CompressPdfFormState = {
  mode: "recommended",
  targetValue: 200,
  targetUnit: "KB",
  imageQuality: COMPRESSION_LIMITS.defaultImageQuality,
  imageDpi: COMPRESSION_LIMITS.defaultImageDpi,
  grayscale: false,
  removeMetadata: true,
  removeUnusedObjects: true,
  deduplicateResources: true,
  compressStreams: true,
  downsampleImages: true,
  recompressImages: true,
  preserveSelectableText: true,
  preserveLinksAndBookmarks: true,
  removeAttachments: false,
  allowRasterizeFallback: false,
};

export function toPdfCompressionSettings(
  state: CompressPdfFormState,
  outputFilename?: string
): PdfCompressionSettings {
  const targetSizeBytes =
    state.mode === "custom-target-size" && state.targetValue !== undefined
      ? state.targetUnit === "MB"
        ? mbToBytes(state.targetValue)
        : kbToBytes(state.targetValue)
      : undefined;

  return {
    mode: state.mode,
    targetSizeBytes,
    imageQuality: state.imageQuality,
    imageDpi: state.imageDpi,
    grayscale: state.grayscale,
    removeMetadata: state.removeMetadata,
    removeUnusedObjects: state.removeUnusedObjects,
    deduplicateResources: state.deduplicateResources,
    compressStreams: state.compressStreams,
    downsampleImages: state.downsampleImages,
    recompressImages: state.recompressImages,
    preserveSelectableText: state.preserveSelectableText,
    preserveLinksAndBookmarks: state.preserveLinksAndBookmarks,
    removeAttachments: state.removeAttachments,
    allowRasterizeFallback: state.allowRasterizeFallback,
    outputFilename: outputFilename?.trim() || undefined,
  };
}

interface CompressPdfPanelProps {
  value: CompressPdfFormState;
  onChange: (next: CompressPdfFormState) => void;
  fileCount: number;
  files?: ReadonlyArray<{ id: string; name: string }>;
  perFileOverrides?: Record<string, Partial<CompressPdfFormState>>;
  onPerFileOverrideChange?: (
    fileId: string,
    patch: Partial<CompressPdfFormState>
  ) => void;
}

export function CompressPdfPanel({
  value,
  onChange,
  fileCount,
  files = [],
  perFileOverrides = {},
  onPerFileOverrideChange,
}: CompressPdfPanelProps) {
  const targetBytes =
    value.targetValue !== undefined
      ? value.targetUnit === "MB"
        ? mbToBytes(value.targetValue)
        : kbToBytes(value.targetValue)
      : undefined;

  const targetError =
    value.mode === "custom-target-size" &&
    (targetBytes === undefined ||
      targetBytes < COMPRESSION_LIMITS.minTargetSizeBytes ||
      targetBytes > COMPRESSION_LIMITS.maxTargetSizeBytes)
      ? "Enter a target between 10 KB and 20 MB."
      : undefined;

  return (
    <div className="space-y-4">
      <CompressionModeSelector
        value={value.mode}
        onChange={(mode) => onChange({ ...value, mode })}
      />

      {value.mode === "maximum-compression" && (
        <div className="flex items-start gap-2 rounded-[var(--radius-button)] border border-[var(--color-warning)]/30 bg-[#FFFBEB] p-3 text-xs text-[var(--color-body)]">
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-warning)]"
            aria-hidden="true"
          />
          <span>
            Maximum compression aggressively downsamples and recompresses
            embedded images. Selectable text stays intact, though photo clarity
            may decrease.
          </span>
        </div>
      )}

      {value.mode === "custom-target-size" && (
        <div className="space-y-3 rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] p-3">
          <TargetSizeInput
            value={value.targetValue}
            unit={value.targetUnit}
            onValueChange={(targetValue) => onChange({ ...value, targetValue })}
            onUnitChange={(targetUnit) => onChange({ ...value, targetUnit })}
            error={targetError}
          />
          <div>
            <p className="mb-1.5 text-[11px] font-semibold text-[var(--color-muted)]">
              Quick Presets
            </p>
            <div className="flex flex-wrap gap-1.5">
              {TARGET_PRESETS.map((preset) => {
                const active =
                  value.targetValue === preset.value &&
                  value.targetUnit === preset.unit;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() =>
                      onChange({
                        ...value,
                        targetValue: preset.value,
                        targetUnit: preset.unit,
                      })
                    }
                    className={`min-h-[32px] rounded-[var(--radius-button)] border px-2.5 text-xs font-medium cursor-pointer transition-colors ${
                      active
                        ? "border-[var(--color-primary)] bg-[var(--color-primary-light)] text-[var(--color-primary)]"
                        : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-body)] hover:bg-[var(--color-background)]"
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {(value.mode === "advanced-manual" || value.mode === "custom-target-size") && (
        <AdvancedSettingsAccordion
          title="Compression Parameters"
          defaultOpen={value.mode === "advanced-manual"}
        >
          {value.mode === "advanced-manual" && (
            <>
              <QualitySlider
                label="Embedded Image Quality"
                value={value.imageQuality}
                onChange={(imageQuality) => onChange({ ...value, imageQuality })}
              />
              <DPISelector
                value={value.imageDpi}
                onChange={(dpi) =>
                  onChange({ ...value, imageDpi: dpi as PdfRenderDpiOption })
                }
              />
              <div className="grid grid-cols-1 gap-2 text-xs text-[var(--color-body)]">
                <label className="flex items-center gap-2 cursor-pointer min-h-[32px]">
                  <input
                    type="checkbox"
                    checked={value.downsampleImages}
                    onChange={(e) =>
                      onChange({ ...value, downsampleImages: e.target.checked })
                    }
                    className="accent-[var(--color-primary)]"
                  />
                  <span>Downsample oversized images to target DPI</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer min-h-[32px]">
                  <input
                    type="checkbox"
                    checked={value.recompressImages}
                    onChange={(e) =>
                      onChange({ ...value, recompressImages: e.target.checked })
                    }
                    className="accent-[var(--color-primary)]"
                  />
                  <span>Recompress embedded images</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer min-h-[32px]">
                  <input
                    type="checkbox"
                    checked={value.compressStreams}
                    onChange={(e) =>
                      onChange({ ...value, compressStreams: e.target.checked })
                    }
                    className="accent-[var(--color-primary)]"
                  />
                  <span>Compress PDF streams &amp; generate object streams</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer min-h-[32px]">
                  <input
                    type="checkbox"
                    checked={value.removeUnusedObjects}
                    onChange={(e) =>
                      onChange({ ...value, removeUnusedObjects: e.target.checked })
                    }
                    className="accent-[var(--color-primary)]"
                  />
                  <span>Remove unreferenced PDF objects</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer min-h-[32px]">
                  <input
                    type="checkbox"
                    checked={value.deduplicateResources}
                    onChange={(e) =>
                      onChange({ ...value, deduplicateResources: e.target.checked })
                    }
                    className="accent-[var(--color-primary)]"
                  />
                  <span>Deduplicate identical image resources</span>
                </label>
              </div>
            </>
          )}

          <GrayscaleToggle
            checked={value.grayscale}
            onChange={(grayscale) => onChange({ ...value, grayscale })}
          />
          <MetadataRemovalToggle
            checked={value.removeMetadata}
            onChange={(removeMetadata) => onChange({ ...value, removeMetadata })}
          />

          <div className="rounded border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 space-y-1.5 text-xs">
            <label className="flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={value.allowRasterizeFallback}
                onChange={(e) =>
                  onChange({
                    ...value,
                    allowRasterizeFallback: e.target.checked,
                  })
                }
                className="mt-0.5 accent-[var(--color-primary)]"
              />
              <span className="text-[var(--color-heading)] font-medium">
                Allow optional rasterized compression fallback (explicit consent)
              </span>
            </label>
            <p className="text-[11px] text-[var(--color-muted)] pl-5">
              Off by default. Only used if Maximum Compression yields minimal
              reduction; converts pages to JPEG images and removes searchable text,
              links, and form fields.
            </p>
          </div>
        </AdvancedSettingsAccordion>
      )}

      {fileCount > 1 && files.length > 1 && onPerFileOverrideChange && (
        <details className="rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] p-3 text-xs">
          <summary className="flex items-center gap-1.5 cursor-pointer font-semibold text-[var(--color-heading)]">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--color-primary)]" />
            <span>Per-File Mode Overrides ({files.length} PDFs)</span>
          </summary>
          <div className="mt-3 space-y-2 max-h-44 overflow-y-auto pr-1">
            {files.map((f) => {
              const overrideMode = perFileOverrides[f.id]?.mode ?? value.mode;
              return (
                <div
                  key={f.id}
                  className="flex items-center justify-between gap-2 rounded border border-[var(--color-border)] bg-[var(--color-surface)] p-2"
                >
                  <span className="truncate font-medium text-[var(--color-heading)]">
                    {f.name}
                  </span>
                  <select
                    aria-label={`Compression mode for ${f.name}`}
                    value={overrideMode}
                    onChange={(e) =>
                      onPerFileOverrideChange(f.id, {
                        mode: e.target.value as CompressionMode,
                      })
                    }
                    className="h-8 rounded border border-[var(--color-input-border)] bg-[var(--color-surface)] px-2 text-xs"
                  >
                    <option value="recommended">Recommended</option>
                    <option value="maximum-quality">Max Quality</option>
                    <option value="maximum-compression">Max Compression</option>
                    <option value="custom-target-size">Target Size</option>
                  </select>
                </div>
              );
            })}
          </div>
        </details>
      )}
    </div>
  );
}
