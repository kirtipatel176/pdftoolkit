"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { Play, Shield } from "lucide-react";
import { formatDecimalBytes } from "@pdftoolkit/config";
import { getToolById } from "@pdftoolkit/tool-registry";
import type { CompressionMode, SizeUnit } from "@pdftoolkit/types";
import { useProcessingStore } from "@/stores/processing-store";
import { WorkspaceLayout } from "@/components/workspace/workspace-layout";
import {
  FileDropzone,
  FileList,
  ReorderableFileList,
} from "@/components/workspace/file-picker";
import { FileLimitWarning } from "@/components/workspace/file-indicators";
import { CompressionModeSelector } from "@/components/settings/compression-mode";
import { TargetSizeInput } from "@/components/settings/target-size-input";
import { QualitySlider } from "@/components/settings/quality-slider";
import {
  AspectRatioToggle,
  DimensionInput,
} from "@/components/settings/dimension-input";
import {
  DPISelector,
  GrayscaleToggle,
  MetadataRemovalToggle,
  OutputFilenameInput,
  OutputFormatSelector,
} from "@/components/settings/output-format";
import { AdvancedSettingsAccordion } from "@/components/settings/advanced-settings";
import { ProcessingProgressCard } from "@/components/processing/processing-progress-card";
import { ProcessingCancellationDialog } from "@/components/processing/processing-cancel-dialog";
import { ProcessingErrorCard } from "@/components/processing/processing-error-card";
import {
  TOOL_PROCESSING_HEADINGS,
  buildProcessingStages,
} from "@/lib/processing/processing-state-machine";
import { PDFPasswordDialog } from "@/components/security/password-dialog";
import {
  CleanupStatus,
  FileValidationProgress,
  SecurityErrorBoundary,
  SecurityInspectionPanel,
} from "@/components/security/security-ui";
import { DownloadAdControllerView } from "@/components/ads/download-ad-controller";
import { Button } from "@/components/ui/button";

const compressPdfSchema = z.object({
  mode: z.enum([
    "recommended",
    "maximum-quality",
    "maximum-compression",
    "custom-target-size",
    "advanced-manual",
  ]),
  targetSizeValue: z.number().min(1).max(50000).optional(),
  targetSizeUnit: z.enum(["KB", "MB"]),
  embeddedImageQuality: z.number().min(10).max(100),
  dpi: z.number().min(72).max(300),
  grayscale: z.boolean(),
  removeMetadata: z.boolean(),
  outputFilename: z.string().min(1, "Output filename is required").max(150),
});

type CompressPdfForm = z.infer<typeof compressPdfSchema>;

const mergePdfSchema = z.object({
  outputFilename: z.string().min(1, "Output filename is required").max(150),
});

type MergePdfForm = z.infer<typeof mergePdfSchema>;

const compressImageSchema = z.object({
  mode: z.enum(["recommended", "custom-target-size", "advanced-manual"]),
  targetSizeValue: z.number().min(1).max(50000).optional(),
  targetSizeUnit: z.enum(["KB", "MB"]),
  quality: z.number().min(10).max(100),
  width: z.number().min(1).max(8000).optional(),
  height: z.number().min(1).max(8000).optional(),
  lockAspectRatio: z.boolean(),
  outputFormat: z.enum(["jpg", "png", "webp"]),
  preserveTransparency: z.boolean(),
  removeExifMetadata: z.boolean(),
  outputFilename: z.string().min(1, "Output filename is required").max(150),
});

type CompressImageForm = z.infer<typeof compressImageSchema>;

export function ReferenceToolWorkspace({
  toolId,
}: {
  toolId: "compress-pdf" | "merge-pdf" | "compress-image";
}) {
  const tool = getToolById(toolId);
  const {
    lifecycle,
    securityLifecycle,
    securityWarnings,
    files,
    stageLabel,
    progressPercent,
    error,
    result,
    passwordAttempts,
    passwordError,
    initializeTool,
    addFiles,
    removeFile,
    reorderFiles,
    clearFiles,
    submitPasswordAttempt,
    cancelProcessing,
    startDevPreviewProcessing,
    triggerProductionProcessing,
    markDownloaded,
    cleanup,
  } = useProcessingStore();

  const [showCancelDialog, setShowCancelDialog] = React.useState(false);

  React.useEffect(() => {
    initializeTool(toolId);
    return () => cleanup();
  }, [toolId, initializeTool, cleanup]);

  const pdfForm = useForm<CompressPdfForm>({
    resolver: zodResolver(compressPdfSchema),
    defaultValues: {
      mode: "recommended",
      targetSizeUnit: "KB",
      embeddedImageQuality: 80,
      dpi: 150,
      grayscale: false,
      removeMetadata: true,
      outputFilename: "compressed-document.pdf",
    },
  });

  const mergeForm = useForm<MergePdfForm>({
    resolver: zodResolver(mergePdfSchema),
    defaultValues: {
      outputFilename: "merged-document.pdf",
    },
  });

  const imageForm = useForm<CompressImageForm>({
    resolver: zodResolver(compressImageSchema),
    defaultValues: {
      mode: "recommended",
      targetSizeUnit: "KB",
      quality: 82,
      lockAspectRatio: true,
      outputFormat: "jpg",
      preserveTransparency: true,
      removeExifMetadata: true,
      outputFilename: "compressed-image.jpg",
    },
  });

  const [
    pdfMode,
    pdfTargetSizeValue,
    pdfTargetSizeUnit,
    pdfEmbeddedImageQuality,
    pdfDpi,
    pdfGrayscale,
    pdfRemoveMetadata,
    pdfOutputFilename,
  ] = useWatch({
    control: pdfForm.control,
    name: [
      "mode",
      "targetSizeValue",
      "targetSizeUnit",
      "embeddedImageQuality",
      "dpi",
      "grayscale",
      "removeMetadata",
      "outputFilename",
    ],
  });
  const mergeFilename = useWatch({
    control: mergeForm.control,
    name: "outputFilename",
  });
  const [
    imageMode,
    imageTargetSizeValue,
    imageTargetSizeUnit,
    imageQuality,
    imageOutputFormat,
    imageWidth,
    imageHeight,
    imageLockAspectRatio,
    imagePreserveTransparency,
    imageRemoveExifMetadata,
    imageOutputFilename,
  ] = useWatch({
    control: imageForm.control,
    name: [
      "mode",
      "targetSizeValue",
      "targetSizeUnit",
      "quality",
      "outputFormat",
      "width",
      "height",
      "lockAspectRatio",
      "preserveTransparency",
      "removeExifMetadata",
      "outputFilename",
    ],
  });
  if (!tool) return null;

  const isDev = process.env.NODE_ENV === "development";
  const totalBytes = files.reduce((sum, f) => sum + f.sizeBytes, 0);
  const isMerge = toolId === "merge-pdf";
  const canStart =
    files.length > 0 &&
    (!isMerge || files.length >= 2) &&
    lifecycle !== "PROCESSING" &&
    lifecycle !== "COMPLETED";

  const getOutputMeta = () => {
    if (toolId === "compress-pdf") {
      return {
        name: pdfForm.getValues("outputFilename"),
        format: "pdf",
      };
    }
    if (toolId === "merge-pdf") {
      return {
        name: mergeForm.getValues("outputFilename"),
        format: "pdf",
      };
    }
    return {
      name: imageForm.getValues("outputFilename"),
      format: imageForm.getValues("outputFormat"),
    };
  };

  const handlePrimaryAction = () => {
    triggerProductionProcessing();
  };

  const leftPanel = (
    <>
      <FileDropzone
        allowedFormats={tool.inputFormats}
        maxFileSizeBytes={tool.limits.maxFileSizeBytes}
        multiple={toolId !== "compress-pdf"}
        hasFiles={files.length > 0}
        onFilesSelected={(fileList) =>
          addFiles(fileList, {
            allowedFormats: tool.inputFormats,
            maxFileSizeBytes: tool.limits.maxFileSizeBytes,
            maxBatchSizeBytes: tool.limits.maxBatchSizeBytes,
            maxFiles: tool.limits.maxFiles,
          })
        }
      />

      {files.length > 0 && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-muted)]">
            <span>
              Selected:{" "}
              <strong className="text-[var(--color-heading)]">
                {files.length}
              </strong>{" "}
              {files.length === 1 ? "file" : "files"} · Total{" "}
              <strong className="text-[var(--color-heading)]">
                {formatDecimalBytes(totalBytes)}
              </strong>
            </span>
            <button
              type="button"
              onClick={clearFiles}
              className="font-medium text-[var(--color-primary)] hover:underline cursor-pointer"
            >
              Clear all
            </button>
          </div>

          {isMerge ? (
            <ReorderableFileList
              files={files}
              onRemove={removeFile}
              onReorder={reorderFiles}
            />
          ) : (
            <FileList files={files} onRemove={removeFile} />
          )}

          {isMerge && files.length < 2 && (
            <FileLimitWarning
              message="Select at least 2 PDF files to merge"
              detail="Add one more PDF document to enable the Merge PDF action."
            />
          )}
        </div>
      )}

      {lifecycle === "VALIDATING" && (
        <FileValidationProgress state={securityLifecycle} />
      )}

      {securityLifecycle !== "IDLE" && (
        <SecurityInspectionPanel
          securityState={securityLifecycle}
          warnings={securityWarnings}
        />
      )}

      {lifecycle === "CLEANED_UP" && <CleanupStatus cleaned />}

      <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-xs text-[var(--color-muted)]">
        <p className="flex items-center gap-1.5 font-semibold text-[var(--color-heading)]">
          <Shield
            className="h-3.5 w-3.5 text-[var(--color-success)]"
            aria-hidden="true"
          />
          <span>Basic Frontend Checks Active</span>
        </p>
        <p className="mt-1">
          Files are checked locally for size, batch count, and declared format.
          Structural PDF validation, encryption detection, and malware scanning
          will run in the upcoming security engine phase.
        </p>
      </div>
    </>
  );

  const rightPanel = (
    <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5 space-y-5">
      <div>
        <h2 className="text-base font-bold text-[var(--color-heading)]">
          {tool.name} Settings
        </h2>
        <p className="mt-0.5 text-xs text-[var(--color-muted)]">
          Configure output options before processing.
        </p>
      </div>

      {toolId === "compress-pdf" && (
        <form
          onSubmit={pdfForm.handleSubmit(handlePrimaryAction)}
          className="space-y-4"
        >
          <CompressionModeSelector
            value={pdfMode}
            onChange={(m: CompressionMode) => pdfForm.setValue("mode", m)}
          />

          {pdfMode === "custom-target-size" && (
            <TargetSizeInput
              value={pdfTargetSizeValue}
              unit={pdfTargetSizeUnit}
              onValueChange={(v) => pdfForm.setValue("targetSizeValue", v)}
              onUnitChange={(u: SizeUnit) =>
                pdfForm.setValue("targetSizeUnit", u)
              }
              error={pdfForm.formState.errors.targetSizeValue?.message}
            />
          )}

          <AdvancedSettingsAccordion>
            <QualitySlider
              label="Embedded Image Quality"
              value={pdfEmbeddedImageQuality}
              onChange={(v) => pdfForm.setValue("embeddedImageQuality", v)}
            />
            <DPISelector
              value={pdfDpi}
              onChange={(d) => pdfForm.setValue("dpi", d)}
            />
            <GrayscaleToggle
              checked={pdfGrayscale}
              onChange={(c) => pdfForm.setValue("grayscale", c)}
            />
            <MetadataRemovalToggle
              checked={pdfRemoveMetadata}
              onChange={(c) => pdfForm.setValue("removeMetadata", c)}
              label="Remove PDF document metadata"
            />
          </AdvancedSettingsAccordion>

          <OutputFilenameInput
            value={pdfOutputFilename}
            onChange={(v) => pdfForm.setValue("outputFilename", v)}
            error={pdfForm.formState.errors.outputFilename?.message}
          />

          <Button
            type="submit"
            variant="primary"
            className="w-full"
            disabled={!canStart}
          >
            Compress PDF
          </Button>
        </form>
      )}

      {toolId === "merge-pdf" && (
        <form
          onSubmit={mergeForm.handleSubmit(handlePrimaryAction)}
          className="space-y-4"
        >
          <div className="rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] p-3 text-xs space-y-1">
            <p className="font-semibold text-[var(--color-heading)]">
              Batch Summary
            </p>
            <p className="text-[var(--color-body)]">
              Files queued: {files.length} / {tool.limits.maxFiles}
            </p>
            <p className="text-[var(--color-body)]">
              Total size: {formatDecimalBytes(totalBytes)} /{" "}
              {formatDecimalBytes(tool.limits.maxBatchSizeBytes)}
            </p>
            <p className="text-[var(--color-muted)]">
              Drag cards or use arrow buttons to reorder pages before merging.
            </p>
          </div>

          <OutputFilenameInput
            value={mergeFilename}
            onChange={(v) => mergeForm.setValue("outputFilename", v)}
            error={mergeForm.formState.errors.outputFilename?.message}
          />

          <Button
            type="submit"
            variant="primary"
            className="w-full"
            disabled={!canStart}
          >
            Merge PDF
          </Button>
        </form>
      )}

      {toolId === "compress-image" && (
        <form
          onSubmit={imageForm.handleSubmit(handlePrimaryAction)}
          className="space-y-4"
        >
          <CompressionModeSelector
            value={imageMode}
            allowedModes={[
              "recommended",
              "custom-target-size",
              "advanced-manual",
            ]}
            onChange={(m) => {
              if (
                m === "recommended" ||
                m === "custom-target-size" ||
                m === "advanced-manual"
              ) {
                imageForm.setValue("mode", m);
              }
            }}
          />

          {imageMode === "custom-target-size" && (
            <TargetSizeInput
              value={imageTargetSizeValue}
              unit={imageTargetSizeUnit}
              onValueChange={(v) => imageForm.setValue("targetSizeValue", v)}
              onUnitChange={(u) => imageForm.setValue("targetSizeUnit", u)}
              error={imageForm.formState.errors.targetSizeValue?.message}
            />
          )}

          <QualitySlider
            label="Image Quality"
            value={imageQuality}
            onChange={(v) => imageForm.setValue("quality", v)}
          />

          <OutputFormatSelector
            value={imageOutputFormat}
            options={["jpg", "png", "webp"]}
            onChange={(fmt) =>
              imageForm.setValue("outputFormat", fmt as "jpg" | "png" | "webp")
            }
          />

          <AdvancedSettingsAccordion>
            <DimensionInput
              width={imageWidth}
              height={imageHeight}
              onWidthChange={(w) => imageForm.setValue("width", w)}
              onHeightChange={(h) => imageForm.setValue("height", h)}
            />
            <AspectRatioToggle
              locked={imageLockAspectRatio}
              onToggle={(l) => imageForm.setValue("lockAspectRatio", l)}
            />
            <MetadataRemovalToggle
              checked={imagePreserveTransparency}
              onChange={(c) => imageForm.setValue("preserveTransparency", c)}
              label="Preserve transparency (PNG / WebP)"
            />
            <MetadataRemovalToggle
              checked={imageRemoveExifMetadata}
              onChange={(c) => imageForm.setValue("removeExifMetadata", c)}
              label="Remove EXIF metadata"
            />
          </AdvancedSettingsAccordion>

          <OutputFilenameInput
            value={imageOutputFilename}
            onChange={(v) => imageForm.setValue("outputFilename", v)}
            error={imageForm.formState.errors.outputFilename?.message}
          />

          <Button
            type="submit"
            variant="primary"
            className="w-full"
            disabled={!canStart}
          >
            Compress Image
          </Button>
        </form>
      )}

      {isDev && files.length > 0 && lifecycle !== "COMPLETED" && (
        <Button
          variant="subtle"
          className="w-full"
          onClick={() => {
            const meta = getOutputMeta();
            startDevPreviewProcessing(meta.name, meta.format);
          }}
        >
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Dev Preview: Demo Result &amp; Download Flow</span>
        </Button>
      )}
    </div>
  );

  const statusArea =
    lifecycle === "PROCESSING" ? (
      <ProcessingProgressCard
        title={TOOL_PROCESSING_HEADINGS[toolId] ?? `Processing ${tool.name}`}
        operationDescription={stageLabel || "Processing your document..."}
        percent={progressPercent}
        files={files}
        stages={buildProcessingStages({
          activeStage: "processing",
          outcome: "running",
        })}
        onRequestCancel={() => setShowCancelDialog(true)}
      />
    ) : lifecycle === "FAILED" && error ? (
      <ProcessingErrorCard
        error={error}
        onRetry={() => clearFiles()}
        onSelectAnotherFile={() => clearFiles()}
      />
    ) : lifecycle === "CANCELLED" ? (
      <ProcessingErrorCard
        error={{
          code: "PROCESSING_CANCELLED",
          title: "Processing cancelled",
          message:
            "Your current processing operation was stopped. You can select your files and try again.",
          recoverable: true,
        }}
        onRetry={() => clearFiles()}
      />
    ) : (lifecycle === "COMPLETED" || lifecycle === "DOWNLOADED") && result ? (
      <DownloadAdControllerView
        result={result}
        adEligible={tool.adEligible}
        onDownloaded={markDownloaded}
        onProcessAnother={clearFiles}
        onCleanup={cleanup}
      />
    ) : undefined;

  return (
    <SecurityErrorBoundary>
      <WorkspaceLayout
        toolName={tool.name}
        toolSlug={tool.slug}
        statusArea={statusArea}
        leftPanel={leftPanel}
        rightPanel={rightPanel}
      />

      <ProcessingCancellationDialog
        open={showCancelDialog}
        onContinue={() => setShowCancelDialog(false)}
        onConfirmCancel={() => {
          setShowCancelDialog(false);
          cancelProcessing();
        }}
      />

      <PDFPasswordDialog
        open={lifecycle === "PASSWORD_REQUIRED"}
        attemptsUsed={passwordAttempts}
        errorMessage={passwordError}
        onSubmit={submitPasswordAttempt}
        onCancel={cancelProcessing}
      />
    </SecurityErrorBoundary>
  );
}
