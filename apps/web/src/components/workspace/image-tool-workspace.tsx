"use client";

import * as React from "react";
import {
  ArrowLeft,
  Lock,
  LockKeyhole,
  RotateCcw,
  Settings,
  Trash2,
  Unlock,
} from "lucide-react";
import {
  COMPRESSION_LIMITS,
  DEVICE_PROCESSING_LIMITS,
  DOWNLOAD_AD_CONFIG,
  GLOBAL_PROCESSING_LIMITS,
  formatDecimalBytes,
  kbToBytes,
  mbToBytes,
} from "@pdftoolkit/config";
import {
  fileSize,
  imageTargets,
  pixelTargets,
  getEnabledToolById,
  getToolById,
} from "@pdftoolkit/tool-registry";
import type {
  ProcessingErrorInfo,
  ProcessingResult,
  SizeUnit,
  WorkspaceFile,
} from "@pdftoolkit/types";
import { ImageZipBundleManager } from "@pdftoolkit/image-engine";
import { triggerBrowserDownload } from "@pdftoolkit/download-manager";
import type {
  ImageCompressionMode,
  ImageFormat,
  ImageProcessResult,
  ImageResizeMode,
  ImageToolId,
  PngCompressionStrategy,
} from "@pdftoolkit/image-engine";
import {
  detectClientDeviceLimits,
  useProcessingStore,
} from "@/stores/processing-store";
import { executeImageJobInWorker } from "@/lib/image-worker-client";
import { getPdfToolInputLimits } from "@/components/tools/pdf-tool-limits";
import { PDF_TOOL_COPY } from "@/components/tools/pdf-tool-copy";
import { FileDropzone } from "@/components/workspace/file-picker";
import {
  FileSizeIndicator,
  FileTypeIndicator,
  RemoveFileButton,
} from "@/components/workspace/file-indicators";
import { ProcessingProgressCard } from "@/components/processing/processing-progress-card";
import { ProcessingCancellationDialog } from "@/components/processing/processing-cancel-dialog";
import { ProcessingNotice } from "@/components/processing/processing-notice";
import { IndividualDownloadButton } from "@/components/results/individual-download-button";
import { ProcessingErrorCard } from "@/components/processing/processing-error-card";
import { ProcessingSuccessCard } from "@/components/results/result-summary";
import {
  TOOL_PROCESSING_HEADINGS,
  buildProcessingStages,
} from "@/lib/processing/processing-state-machine";
import {
  formatProcessingError,
  publicProcessingWarnings,
  validateCompressionTarget,
} from "@/lib/processing/error-messages";
import { inferStageIdFromMessage } from "@/lib/processing/processing-events";
import {
  CleanupStatus,
  FileValidationProgress,
  SecurityErrorBoundary,
  SecurityInspectionPanel,
} from "@/components/security/security-ui";
import { QualitySlider } from "@/components/settings/quality-slider";
import { TargetSizeInput } from "@/components/settings/target-size-input";
import {
  MetadataRemovalToggle,
  OutputFilenameInput,
} from "@/components/settings/output-format";
import { parseCompressTargetQuery } from "@/components/tools/workspace-launch-button";
import {
  ImageCropper,
  aspectRatioFromPreset,
  type CropAspectPreset,
  type CropRect,
} from "@/components/image/image-cropper";
import { Button } from "@/components/ui/button";

function subscribeDeviceSize(onChange: () => void) {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}

const getServerDeviceLimits = () => DEVICE_PROCESSING_LIMITS.desktop;

const COMPRESS_IMAGE_PRESETS = imageTargets.map((t) => fileSize(t.maxKB!));
const RESIZE_PRESETS = [
  ...pixelTargets.map((t) => ({
    label: t.label,
    width: t.width!,
    height: t.height!,
  })),
  { label: "1080 × 1350", width: 1080, height: 1350 },
  { label: "1080 × 1920", width: 1080, height: 1920 },
  { label: "800 × 600", width: 800, height: 600 },
];

const CROP_ASPECT_OPTIONS: ReadonlyArray<{
  id: CropAspectPreset;
  label: string;
}> = [
  { id: "original", label: "Original" },
  { id: "freeform", label: "Freeform" },
  { id: "1:1", label: "1:1" },
  { id: "4:3", label: "4:3" },
  { id: "3:2", label: "3:2" },
  { id: "16:9", label: "16:9" },
  { id: "9:16", label: "9:16" },
  { id: "4:5", label: "4:5" },
];

function createResultObjectUrl(res: ImageProcessResult): string | undefined {
  const target = res.zipBundle ?? res.outputs[0];
  if (!target || typeof URL === "undefined") return undefined;
  const blob = new Blob([new Uint8Array(target.bytes)], {
    type: target.mimeType,
  });
  return URL.createObjectURL(blob);
}

function createFirstImagePreviewUrl(
  res: ImageProcessResult,
): string | undefined {
  const first = res.outputs[0];
  if (!first || typeof URL === "undefined") return undefined;
  const blob = new Blob([new Uint8Array(first.bytes)], {
    type: first.mimeType,
  });
  return URL.createObjectURL(blob);
}

function computePreviewResizeDims(params: {
  sourceWidth: number;
  sourceHeight: number;
  mode: ImageResizeMode;
  width?: number;
  height?: number;
  percentage: number;
  lockAspectRatio: boolean;
  preventUpscaling: boolean;
}): { width: number; height: number } {
  const {
    sourceWidth,
    sourceHeight,
    mode,
    percentage,
    lockAspectRatio,
    preventUpscaling,
  } = params;
  let w = sourceWidth;
  let h = sourceHeight;

  if (mode === "percentage") {
    const f = Math.max(1, Math.min(1000, percentage || 100)) / 100;
    w = Math.max(1, Math.round(sourceWidth * f));
    h = Math.max(1, Math.round(sourceHeight * f));
  } else if (mode === "fit") {
    const bw = params.width && params.width > 0 ? params.width : sourceWidth;
    const bh =
      params.height && params.height > 0 ? params.height : sourceHeight;
    const scale = Math.min(bw / sourceWidth, bh / sourceHeight);
    w = Math.max(1, Math.round(sourceWidth * scale));
    h = Math.max(1, Math.round(sourceHeight * scale));
  } else if (mode === "fill") {
    w = Math.max(1, Math.round(params.width || sourceWidth));
    h = Math.max(1, Math.round(params.height || sourceHeight));
  } else {
    const reqW =
      params.width && params.width > 0 ? Math.round(params.width) : undefined;
    const reqH =
      params.height && params.height > 0
        ? Math.round(params.height)
        : undefined;
    if (lockAspectRatio) {
      if (reqW && !reqH) {
        w = reqW;
        h = Math.max(1, Math.round((reqW / sourceWidth) * sourceHeight));
      } else if (reqH && !reqW) {
        h = reqH;
        w = Math.max(1, Math.round((reqH / sourceHeight) * sourceWidth));
      } else if (reqW && reqH) {
        w = reqW;
        h = Math.max(1, Math.round((reqW / sourceWidth) * sourceHeight));
      }
    } else {
      w = reqW ?? sourceWidth;
      h = reqH ?? sourceHeight;
    }
  }

  if (preventUpscaling && (w > sourceWidth || h > sourceHeight)) {
    const s = Math.min(sourceWidth / w, sourceHeight / h, 1);
    w = Math.max(1, Math.round(w * s));
    h = Math.max(1, Math.round(h * s));
  }

  return { width: w, height: h };
}

function ManagedBlobImg({
  file,
  alt,
  className,
  onDimensions,
}: {
  file: File;
  alt: string;
  className?: string;
  onDimensions?: (width: number, height: number) => void;
}) {
  const imgRef = React.useRef<HTMLImageElement>(null);

  React.useEffect(() => {
    const img = imgRef.current;
    if (!img) return;
    const url = URL.createObjectURL(file);
    img.src = url;
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file]);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={imgRef}
      alt={alt}
      onLoad={(e) => {
        const img = e.currentTarget;
        if (onDimensions && img.naturalWidth > 0 && img.naturalHeight > 0) {
          onDimensions(img.naturalWidth, img.naturalHeight);
        }
      }}
      className={className}
    />
  );
}

const noopSubscribe = () => () => {};

export function ImageToolWorkspace({
  toolId,
  preset,
}: {
  toolId: ImageToolId;
  preset?: string;
}) {
  const embedded = Boolean(preset);
  const Root = embedded ? "section" : "main";
  const tool = getToolById(toolId);
  const {
    lifecycle,
    securityLifecycle,
    securityWarnings,
    files,
    error,
    rejectedFiles,
    dismissRejectedFile,
    initializeTool,
    addFiles,
    removeFile,
    clearFiles,
    cleanup,
  } = useProcessingStore();

  const deviceLimits = React.useSyncExternalStore(
    subscribeDeviceSize,
    detectClientDeviceLimits,
    getServerDeviceLimits,
  );

  const [selectedFileId, setSelectedFileId] = React.useState<string | null>(
    null,
  );
  const [naturalDimsById, setNaturalDimsById] = React.useState<
    Record<string, { width: number; height: number }>
  >({});

  // Processing job state
  const [isRunning, setIsRunning] = React.useState(false);
  const [progressPercent, setProgressPercent] = React.useState<number | null>(
    null,
  );
  const [progressStage, setProgressStage] = React.useState<string>("");
  const [engineResult, setEngineResult] =
    React.useState<ImageProcessResult | null>(null);
  const [resultTimestamps, setResultTimestamps] = React.useState<{
    createdAt: number;
    expiresAt: number;
  }>({ createdAt: 0, expiresAt: 0 });
  const [resultObjectUrl, setResultObjectUrl] = React.useState<
    string | undefined
  >(undefined);
  const [originalPreviewUrl, setOriginalPreviewUrl] = React.useState<
    string | undefined
  >(undefined);
  const [generatedPreviewUrl, setGeneratedPreviewUrl] = React.useState<
    string | undefined
  >(undefined);
  const [jobError, setJobError] = React.useState<ProcessingErrorInfo | null>(
    null,
  );
  const [showCancelDialog, setShowCancelDialog] = React.useState(false);
  const [focusStatus, setFocusStatus] = React.useState("");
  const abortControllerRef = React.useRef<AbortController | null>(null);
  const replaceInputRef = React.useRef<HTMLInputElement>(null);

  // Shared optional filename & metadata settings
  const [baseFilename, setBaseFilename] = React.useState("");
  const [stripMetadata, setStripMetadata] = React.useState(true);

  // Compress Image state
  const locationSearch = React.useSyncExternalStore(
    noopSubscribe,
    () => window.location.search,
    () => "",
  );
  const selected = new URLSearchParams(locationSearch).get("preset");
  const dimension =
    toolId === "resize-image"
      ? pixelTargets.find((t) => t.slug === (preset ?? selected))
      : undefined;
  const maxKB = imageTargets.find((t) => t.slug === preset)?.maxKB;
  const queryTarget = preset
    ? maxKB
      ? { target: maxKB, unit: "kb" }
      : null
    : (toolId === "compress-image" || toolId === "resize-image") && !dimension
      ? parseCompressTargetQuery(
          locationSearch,
          COMPRESSION_LIMITS.minImageTargetSizeBytes,
        )
      : null;

  const [compressModeOverride, setCompressModeOverride] =
    React.useState<ImageCompressionMode | null>(null);
  const [compressQuality, setCompressQuality] = React.useState(80);
  const [pngStrategy, setPngStrategy] =
    React.useState<PngCompressionStrategy>("lossless");
  const [pngColorCount, setPngColorCount] = React.useState(256);
  const [targetValueOverride, setTargetValueOverride] = React.useState<
    number | undefined
  >(undefined);
  const [targetValueEdited, setTargetValueEdited] = React.useState(false);
  const [targetUnitOverride, setTargetUnitOverride] =
    React.useState<SizeUnit | null>(null);

  const compressMode: ImageCompressionMode =
    compressModeOverride ?? (queryTarget ? "target-size" : "recommended");
  const targetValue: number | undefined = targetValueEdited
    ? targetValueOverride
    : (queryTarget?.target ?? 100);
  const targetUnit: SizeUnit =
    targetUnitOverride ??
    (queryTarget ? (queryTarget.unit.toUpperCase() as SizeUnit) : "KB");

  const setCompressMode = (mode: ImageCompressionMode) =>
    setCompressModeOverride(mode);
  const setTargetValue = (val: number | undefined) => {
    setTargetValueEdited(true);
    setTargetValueOverride(val);
  };
  const setTargetUnit = (unit: SizeUnit) => setTargetUnitOverride(unit);
  const [allowDimensionScaling, setAllowDimensionScaling] = React.useState(
    preset !== "compress-image-to-50kb",
  );
  const [compressOutputFormat, setCompressOutputFormat] = React.useState<
    "original" | ImageFormat
  >("original");

  // Resize Image state
  const [resizeModeOverride, setResizeMode] = React.useState<
    ImageResizeMode | "target-size" | null
  >(null);
  const resizeMode =
    resizeModeOverride ??
    (dimension ? "fill" : queryTarget ? "target-size" : "pixels");
  const [resizeWidthOverride, setResizeWidthOverride] = React.useState<
    number | undefined
  >(undefined);
  const [resizeHeightOverride, setResizeHeightOverride] = React.useState<
    number | undefined
  >(undefined);
  const [resizePercentage, setResizePercentage] = React.useState(50);
  const [lockAspectRatio, setLockAspectRatio] = React.useState(true);
  const [preventOverride, setPreventUpscaling] = React.useState<boolean>();
  const preventUpscaling = preventOverride ?? !dimension;
  const [resizeQuality, setResizeQuality] = React.useState(90);
  const [resizeOutputFormat, setResizeOutputFormat] = React.useState<
    "original" | ImageFormat
  >("original");

  // Crop Image state
  const [cropPreset, setCropPreset] =
    React.useState<CropAspectPreset>("freeform");
  const [cropRectOverride, setCropRectOverride] =
    React.useState<CropRect | null>(null);
  const [cropZoom, setCropZoom] = React.useState(1);
  const [cropOutputFormat, setCropOutputFormat] = React.useState<
    "original" | ImageFormat
  >("original");
  const [cropQuality, setCropQuality] = React.useState(92);

  // Format Conversion state
  const defaultConvertFormat: ImageFormat =
    toolId === "jpg-to-png" || toolId === "webp-to-png"
      ? "png"
      : toolId === "jpg-to-webp" || toolId === "png-to-webp"
        ? "webp"
        : "jpg";
  const [convertQuality, setConvertQuality] = React.useState(
    defaultConvertFormat === "webp" ? 82 : 90,
  );
  const [backgroundColor, setBackgroundColor] = React.useState("#FFFFFF");
  const [maintainDimensions, setMaintainDimensions] = React.useState(true);
  const [convertWidth, setConvertWidth] = React.useState<number | undefined>(
    undefined,
  );
  const [convertHeight, setConvertHeight] = React.useState<number | undefined>(
    undefined,
  );

  // Initialize tool store
  React.useEffect(() => {
    initializeTool(toolId);
  }, [initializeTool, toolId]);

  // Revoke result/preview object URLs on unmount
  React.useEffect(() => {
    return () => {
      if (resultObjectUrl) URL.revokeObjectURL(resultObjectUrl);
      if (originalPreviewUrl) URL.revokeObjectURL(originalPreviewUrl);
      if (generatedPreviewUrl) URL.revokeObjectURL(generatedPreviewUrl);
    };
  }, [resultObjectUrl, originalPreviewUrl, generatedPreviewUrl]);

  const activeFile: WorkspaceFile | undefined =
    files.find((f) => f.id === selectedFileId) ?? files[0];

  const activeNaturalDims = activeFile
    ? (naturalDimsById[activeFile.id] ?? activeFile.dimensions)
    : undefined;

  const resizeWidth =
    resizeWidthOverride ?? dimension?.width ?? activeNaturalDims?.width;
  const resizeHeight =
    resizeHeightOverride ?? dimension?.height ?? activeNaturalDims?.height;
  const setResizeWidth = (w: number | undefined) => setResizeWidthOverride(w);
  const setResizeHeight = (h: number | undefined) => setResizeHeightOverride(h);

  const cropRect: CropRect =
    cropRectOverride ??
    (activeNaturalDims
      ? {
          x: 0,
          y: 0,
          width: activeNaturalDims.width,
          height: activeNaturalDims.height,
        }
      : { x: 0, y: 0, width: 100, height: 100 });
  const setCropRect = (updater: CropRect | ((prev: CropRect) => CropRect)) => {
    setCropRectOverride((prev) => {
      const base =
        prev ??
        (activeNaturalDims
          ? {
              x: 0,
              y: 0,
              width: activeNaturalDims.width,
              height: activeNaturalDims.height,
            }
          : { x: 0, y: 0, width: 100, height: 100 });
      return typeof updater === "function" ? updater(base) : updater;
    });
  };

  if (!tool) return null;

  const toolLimits = getPdfToolInputLimits(tool, deviceLimits);
  const copy = PDF_TOOL_COPY[toolId];
  const isBatchTool = toolLimits.maxFiles > 1;
  const acceptAttr = tool.inputFormats
    .flatMap((fmt) => (fmt === "jpg" ? [".jpg", ".jpeg"] : [`.${fmt}`]))
    .join(",");

  const isTargetSizeMode =
    (toolId === "compress-image" && compressMode === "target-size") ||
    (toolId === "resize-image" && resizeMode === "target-size");
  const targetValidationError = isTargetSizeMode
    ? validateCompressionTarget(
        targetValue,
        targetUnit,
        COMPRESSION_LIMITS.minImageTargetSizeBytes,
      )
    : null;

  const activeFormat =
    activeFile?.extension === "jpeg" ? "jpg" : activeFile?.extension;
  const effectiveCompressFormat =
    compressOutputFormat === "original" ? activeFormat : compressOutputFormat;
  const isPngCompression = effectiveCompressFormat === "png";

  const resizePreviewDims =
    toolId === "resize-image" &&
    resizeMode !== "target-size" &&
    activeNaturalDims
      ? computePreviewResizeDims({
          sourceWidth: activeNaturalDims.width,
          sourceHeight: activeNaturalDims.height,
          mode: resizeMode,
          width: resizeWidth,
          height: resizeHeight,
          percentage: resizePercentage,
          lockAspectRatio,
          preventUpscaling,
        })
      : null;

  const isResizeUpscaling = Boolean(
    resizePreviewDims &&
    activeNaturalDims &&
    (resizePreviewDims.width > activeNaturalDims.width ||
      resizePreviewDims.height > activeNaturalDims.height),
  );

  function handleAspectPresetChange(preset: CropAspectPreset) {
    setCropPreset(preset);
    if (!activeNaturalDims) return;
    const ratio = aspectRatioFromPreset(
      preset,
      activeNaturalDims.width,
      activeNaturalDims.height,
    );
    if (!ratio) return;
    let w = activeNaturalDims.width;
    let h = Math.round(w / ratio);
    if (h > activeNaturalDims.height) {
      h = activeNaturalDims.height;
      w = Math.round(h * ratio);
    }
    const x = Math.round((activeNaturalDims.width - w) / 2);
    const y = Math.round((activeNaturalDims.height - h) / 2);
    setCropRect({ x, y, width: w, height: h });
  }

  function handleResetCrop() {
    if (!activeNaturalDims) return;
    setCropPreset("freeform");
    setCropZoom(1);
    setCropRect({
      x: 0,
      y: 0,
      width: activeNaturalDims.width,
      height: activeNaturalDims.height,
    });
  }

  async function handleStartProcessing() {
    if (files.length === 0 || isRunning) return;
    if (targetValidationError) return;

    const controller = new AbortController();
    abortControllerRef.current = controller;
    setIsRunning(true);
    setJobError(null);
    setProgressPercent(null);
    setProgressStage("Preparing images...");
    setFocusStatus("");

    if (resultObjectUrl) {
      URL.revokeObjectURL(resultObjectUrl);
      setResultObjectUrl(undefined);
    }
    if (originalPreviewUrl) {
      URL.revokeObjectURL(originalPreviewUrl);
      setOriginalPreviewUrl(undefined);
    }
    if (generatedPreviewUrl) {
      URL.revokeObjectURL(generatedPreviewUrl);
      setGeneratedPreviewUrl(undefined);
    }

    try {
      const inputFiles = await Promise.all(
        files.map(async (f) => ({
          id: f.id,
          filename: f.name,
          bytes: new Uint8Array(await f.file.arrayBuffer()),
          declaredMimeType: f.declaredMimeType,
        })),
      );

      let settings: Record<string, unknown> = {};
      if (toolId === "compress-image" || isTargetSizeMode) {
        const targetBytes =
          isTargetSizeMode && targetValue
            ? targetUnit === "MB"
              ? mbToBytes(targetValue)
              : kbToBytes(targetValue)
            : undefined;
        settings = {
          mode: isTargetSizeMode ? "target-size" : compressMode,
          quality: compressQuality,
          pngStrategy,
          pngColorCount,
          targetSizeBytes: targetBytes,
          allowDimensionScaling,
          outputFormat: compressOutputFormat,
          stripMetadata,
          backgroundColor,
          baseFilename: baseFilename.trim() || undefined,
        };
      } else if (toolId === "resize-image") {
        settings = {
          mode: resizeMode,
          width: resizeWidth,
          height: resizeHeight,
          percentage: resizePercentage,
          lockAspectRatio,
          preventUpscaling,
          outputFormat: resizeOutputFormat,
          quality: resizeQuality,
          backgroundColor,
          stripMetadata,
          baseFilename: baseFilename.trim() || undefined,
        };
      } else if (toolId === "crop-image") {
        settings = {
          x: cropRect.x,
          y: cropRect.y,
          width: cropRect.width,
          height: cropRect.height,
          outputFormat: cropOutputFormat,
          quality: cropQuality,
          backgroundColor,
          stripMetadata,
          baseFilename: baseFilename.trim() || undefined,
        };
      } else {
        settings = {
          targetFormat: defaultConvertFormat,
          quality: convertQuality,
          backgroundColor,
          maintainDimensions,
          width: convertWidth,
          height: convertHeight,
          lockAspectRatio: true,
          stripMetadata,
          baseFilename: baseFilename.trim() || undefined,
        };
      }

      const res = await executeImageJobInWorker(
        {
          jobId: `img-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          toolId,
          files: inputFiles,
          deviceLimits,
          signal: controller.signal,
          onProgress: (percent, stage) => {
            setProgressPercent(percent);
            setProgressStage(stage);
          },
        },
        settings,
      );

      if (!res.success) {
        if (res.errorCode === "PROCESSING_CANCELLED") {
          setJobError(formatProcessingError("PROCESSING_CANCELLED"));
        } else {
          setJobError(
            formatProcessingError(res.errorCode ?? "IMAGE_LOAD_FAILED"),
          );
        }
        setFocusStatus("error");
        return;
      }

      const objUrl = createResultObjectUrl(res);
      const previewUrl = createFirstImagePreviewUrl(res);
      const origUrl = files[0] ? URL.createObjectURL(files[0].file) : undefined;
      const now = Date.now();
      setResultObjectUrl(objUrl);
      setOriginalPreviewUrl(origUrl);
      setGeneratedPreviewUrl(previewUrl);
      setResultTimestamps({
        createdAt: now,
        expiresAt: now + DOWNLOAD_AD_CONFIG.temporaryOutputRetentionMs,
      });
      setEngineResult(res);
      setFocusStatus("complete");
    } catch (err) {
      const code =
        err instanceof Error && "code" in err && typeof err.code === "string"
          ? err.code
          : "IMAGE_LOAD_FAILED";
      setJobError(formatProcessingError(code));
      setFocusStatus("error");
    } finally {
      setIsRunning(false);
      abortControllerRef.current = null;
    }
  }

  function handleResetAll() {
    if (resultObjectUrl) {
      URL.revokeObjectURL(resultObjectUrl);
      setResultObjectUrl(undefined);
    }
    if (originalPreviewUrl) {
      URL.revokeObjectURL(originalPreviewUrl);
      setOriginalPreviewUrl(undefined);
    }
    if (generatedPreviewUrl) {
      URL.revokeObjectURL(generatedPreviewUrl);
      setGeneratedPreviewUrl(undefined);
    }
    setEngineResult(null);
    setJobError(null);
    setFocusStatus("");
    setResizeWidthOverride(undefined);
    setResizeHeightOverride(undefined);
    setCropRectOverride(null);
    setCompressModeOverride(null);
    setTargetValueEdited(false);
    setTargetUnitOverride(null);
    setResizeMode(null);
    setPreventUpscaling(undefined);
    setAllowDimensionScaling(preset !== "compress-image-to-50kb");
    clearFiles();
  }

  function handleChangeSettings() {
    if (resultObjectUrl) {
      URL.revokeObjectURL(resultObjectUrl);
      setResultObjectUrl(undefined);
    }
    if (originalPreviewUrl) {
      URL.revokeObjectURL(originalPreviewUrl);
      setOriginalPreviewUrl(undefined);
    }
    if (generatedPreviewUrl) {
      URL.revokeObjectURL(generatedPreviewUrl);
      setGeneratedPreviewUrl(undefined);
    }
    setEngineResult(null);
    setJobError(null);
    setFocusStatus("");
  }

  const primaryOutput = engineResult?.zipBundle ?? engineResult?.outputs[0];
  const reductionPercent =
    engineResult && engineResult.originalTotalBytes > 0
      ? Math.round(
          ((engineResult.originalTotalBytes -
            engineResult.generatedTotalBytes) /
            engineResult.originalTotalBytes) *
            1000,
        ) / 10
      : 0;

  const mappedProcessingResult: ProcessingResult | null =
    engineResult && primaryOutput
      ? {
          jobId: engineResult.jobId,
          toolId: engineResult.toolId,
          originalTotalBytes: engineResult.originalTotalBytes,
          generatedTotalBytes: engineResult.generatedTotalBytes,
          reductionPercent,
          targetSizeBytes: engineResult.targetSizeBytes,
          targetAchieved: engineResult.targetAchieved,
          outputFilename: primaryOutput.filename,
          outputFormat: primaryOutput.format,
          isZipBundle: Boolean(engineResult.zipBundle),
          isMockPreview: false,
          createdAt: resultTimestamps.createdAt,
          expiresAt: resultTimestamps.expiresAt,
          objectUrl: resultObjectUrl,
          durationMs: engineResult.durationMs,
          fileCount: engineResult.outputs.length,
          completedFileCount: engineResult.outputs.length,
          failedFileCount: 0,
          inputDimensions: engineResult.inputDimensions,
          outputDimensions: engineResult.outputDimensions,
          appliedQuality: engineResult.appliedQuality,
        }
      : null;

  const relatedToolLinks = tool.relatedTools.flatMap((id) => {
    const rel = getEnabledToolById(id);
    return rel ? [{ id: rel.id, name: rel.name, slug: rel.slug }] : [];
  });

  const actionLabel = copy?.action ?? tool.name;
  const canSubmit = files.length > 0 && !isRunning && !targetValidationError;

  const actionButton = (
    <Button
      type="button"
      variant="primary"
      disabled={!canSubmit}
      onClick={handleStartProcessing}
      className="min-h-[48px] w-full bg-[var(--color-action)] text-base font-semibold text-white hover:bg-[var(--color-primary-hover)]"
    >
      <span>{isRunning ? "Processing..." : actionLabel}</span>
    </Button>
  );

  return (
    <SecurityErrorBoundary>
      <div
        className={
          "pdf-tool-workspace flex flex-col bg-[var(--color-background)]" +
          (embedded ? "" : " min-h-dvh")
        }
      >
        {!embedded && (
          <header className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
            <div className="container-pdftoolkit flex min-h-14 items-center gap-3">
              <a
                href={`/${tool.slug}/`}
                aria-label={`Back to ${tool.name} information`}
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-[var(--color-heading)] hover:bg-[var(--color-background)]"
              >
                <ArrowLeft className="size-[19px]" aria-hidden="true" />
              </a>
              <h1 className="min-w-0 flex-1 text-lg font-semibold sm:text-xl">
                {tool.name}
              </h1>
              <p className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-body)]">
                <LockKeyhole
                  className="size-4 text-[var(--color-success)]"
                  aria-hidden="true"
                />
                <span className="hidden min-[360px]:inline">
                  Private browser processing
                </span>
                <span className="sr-only min-[360px]:hidden">
                  Private browser processing
                </span>
              </p>
            </div>
          </header>
        )}

        <Root
          id={embedded ? undefined : "main-content"}
          className="container-pdftoolkit w-full flex-1 py-4 sm:py-6"
        >
          {/* Status / Errors / Validation */}
          <div className="space-y-3 mb-4">
            {lifecycle === "VALIDATING" && (
              <FileValidationProgress state={securityLifecycle} />
            )}
            {securityLifecycle === "VALIDATED" &&
              securityWarnings.length > 0 && (
                <SecurityInspectionPanel
                  securityState={securityLifecycle}
                  warnings={securityWarnings}
                />
              )}
            {lifecycle === "CLEANED_UP" && <CleanupStatus cleaned />}

            {rejectedFiles.length > 0 && (
              <section
                aria-label="Files that couldn’t be added"
                className="space-y-2"
              >
                {rejectedFiles.map((rej) => (
                  <ProcessingNotice
                    key={rej.id}
                    {...rej.issue}
                    details={[
                      { label: "Selected file", value: rej.name },
                      ...(rej.issue.details ?? []),
                    ]}
                  >
                    <Button
                      variant="secondary"
                      className="min-h-11"
                      aria-label={`Dismiss error for ${rej.name}`}
                      onClick={() => dismissRejectedFile(rej.id)}
                    >
                      Dismiss
                    </Button>
                  </ProcessingNotice>
                ))}
              </section>
            )}

            {error && !jobError && <ProcessingNotice {...error} />}

            {isRunning && (
              <ProcessingProgressCard
                title={
                  TOOL_PROCESSING_HEADINGS[toolId] ?? `Processing ${tool.name}`
                }
                operationDescription={
                  progressStage || "Processing your image..."
                }
                percent={progressPercent}
                files={files}
                stages={buildProcessingStages({
                  activeStage: inferStageIdFromMessage(
                    progressStage,
                    progressPercent,
                  ),
                  outcome: "running",
                })}
                onRequestCancel={() => setShowCancelDialog(true)}
              />
            )}

            {jobError && !isRunning && (
              <ProcessingErrorCard
                error={jobError}
                onRetry={handleStartProcessing}
                onSelectAnotherFile={handleResetAll}
              />
            )}
          </div>

          {mappedProcessingResult && engineResult ? (
            <div className="space-y-6">
              <ProcessingSuccessCard
                key={mappedProcessingResult.jobId}
                result={mappedProcessingResult}
                shareSource={primaryOutput}
                onSaveZip={
                  primaryOutput?.format === "webp"
                    ? () => {
                        const archive = ImageZipBundleManager.createArchive(
                          [primaryOutput],
                          primaryOutput.filename.replace(/\.webp$/i, ".zip"),
                        );
                        return triggerBrowserDownload(
                          archive.bytes,
                          archive.filename,
                          archive.mimeType,
                        );
                      }
                    : undefined
                }
                onProcessAnother={handleResetAll}
                onDeleteFile={() => {
                  cleanup();
                  handleResetAll();
                }}
                onChangeSettings={handleChangeSettings}
                relatedTools={relatedToolLinks}
                originalPreviewUrl={originalPreviewUrl}
                generatedPreviewUrl={generatedPreviewUrl}
              />

              {/* Before / After visual comparison for non-compression tools too */}
              {toolId !== "compress-image" &&
                !engineResult?.targetSizeBytes &&
                originalPreviewUrl &&
                generatedPreviewUrl && (
                  <section className="mx-auto max-w-[640px] rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6 space-y-3">
                    <h2 className="text-sm font-semibold text-[var(--color-heading)]">
                      Before &amp; After Preview
                    </h2>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <p className="text-[11px] font-medium text-[var(--color-muted)]">
                          Original ·{" "}
                          {engineResult.inputDimensions
                            ? `${engineResult.inputDimensions.width} × ${engineResult.inputDimensions.height} · `
                            : ""}
                          {formatDecimalBytes(engineResult.originalTotalBytes)}
                        </p>
                        <div className="flex h-40 items-center justify-center overflow-hidden rounded-[6px] border border-[var(--color-border)] bg-[var(--color-background)] p-1">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={originalPreviewUrl}
                            alt="Original image"
                            className="max-h-full max-w-full object-contain"
                          />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[11px] font-medium text-[var(--color-muted)]">
                          Output ·{" "}
                          {engineResult.outputDimensions
                            ? `${engineResult.outputDimensions.width} × ${engineResult.outputDimensions.height} · `
                            : ""}
                          {formatDecimalBytes(engineResult.generatedTotalBytes)}
                        </p>
                        <div className="flex h-40 items-center justify-center overflow-hidden rounded-[6px] border border-[var(--color-border)] bg-[var(--color-background)] p-1">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={generatedPreviewUrl}
                            alt="Processed image"
                            className="max-h-full max-w-full object-contain"
                          />
                        </div>
                      </div>
                    </div>
                  </section>
                )}

              {engineResult.warnings.length > 0 && (
                <div className="mx-auto max-w-[640px] rounded-[var(--radius-card)] border border-[var(--color-warning)]/30 bg-[var(--color-warning-bg)] p-3.5 text-xs text-[var(--color-body)] space-y-1">
                  {publicProcessingWarnings(engineResult.warnings).map((w) => (
                    <p key={w}>{w}</p>
                  ))}
                </div>
              )}

              {engineResult.outputs.length > 1 && (
                <section
                  aria-label="Individual processed images"
                  className="mx-auto max-w-[640px] rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-[var(--color-heading)]">
                      Individual Files ({engineResult.outputs.length})
                    </h2>
                    <span className="text-xs text-[var(--color-muted)]">
                      {engineResult.durationMs} ms
                    </span>
                  </div>
                  <ul className="divide-y divide-[var(--color-border)]">
                    {engineResult.outputs.map((out, index) => (
                      <li
                        key={`${engineResult.jobId}-${index}`}
                        className="flex items-center justify-between gap-3 py-2.5 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[var(--color-heading)]">
                            {out.filename}
                          </p>
                          <p className="text-[var(--color-muted)]">
                            {out.format.toUpperCase()}
                            {out.width && out.height
                              ? ` · ${out.width} × ${out.height}`
                              : ""}
                            {` · ${formatDecimalBytes(out.bytes.length)}`}
                          </p>
                        </div>
                        <IndividualDownloadButton
                          file={out}
                          expiresAt={mappedProcessingResult.expiresAt}
                          compact
                        />
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          ) : files.length === 0 ? (
            <div className="mx-auto max-w-[760px]">
              <FileDropzone
                allowedFormats={tool.inputFormats}
                maxFileSizeBytes={toolLimits.maxFileSizeBytes}
                maxFiles={toolLimits.maxFiles}
                limitsText={toolLimits.text}
                multiple={isBatchTool}
                hasFiles={false}
                onFilesSelected={(selected) =>
                  addFiles(selected, {
                    allowedFormats: tool.inputFormats,
                    maxFileSizeBytes: toolLimits.maxFileSizeBytes,
                    maxBatchSizeBytes: toolLimits.maxBatchSizeBytes,
                    maxFiles: toolLimits.maxFiles,
                  })
                }
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start lg:gap-5">
              {/* LEFT PANEL (Desktop ~25% / 3 cols): Uploaded images & thumbnails */}
              <section
                aria-label="Uploaded images"
                className="min-w-0 space-y-3 lg:col-span-3"
              >
                <FileDropzone
                  allowedFormats={tool.inputFormats}
                  maxFileSizeBytes={toolLimits.maxFileSizeBytes}
                  maxFiles={toolLimits.maxFiles}
                  limitsText={toolLimits.text}
                  multiple={isBatchTool}
                  hasFiles={true}
                  onFilesSelected={(selected) =>
                    addFiles(selected, {
                      allowedFormats: tool.inputFormats,
                      maxFileSizeBytes: toolLimits.maxFileSizeBytes,
                      maxBatchSizeBytes: toolLimits.maxBatchSizeBytes,
                      maxFiles: toolLimits.maxFiles,
                    })
                  }
                />

                <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-3 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                      Images ({files.length}/{toolLimits.maxFiles})
                    </h2>
                    <div className="flex items-center gap-2">
                      {!isBatchTool && (
                        <>
                          <input
                            ref={replaceInputRef}
                            type="file"
                            accept={acceptAttr}
                            className="sr-only"
                            onChange={(e) => {
                              if (e.target.files?.length) {
                                clearFiles();
                                addFiles(e.target.files, {
                                  allowedFormats: tool.inputFormats,
                                  maxFileSizeBytes: toolLimits.maxFileSizeBytes,
                                  maxBatchSizeBytes:
                                    toolLimits.maxBatchSizeBytes,
                                  maxFiles: toolLimits.maxFiles,
                                });
                                e.target.value = "";
                              }
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => replaceInputRef.current?.click()}
                            className="text-xs font-semibold text-[var(--color-primary)] hover:underline cursor-pointer"
                          >
                            Replace
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={handleResetAll}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-muted)] hover:text-[var(--color-error)] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Clear</span>
                      </button>
                    </div>
                  </div>

                  <ul className="space-y-2">
                    {files.map((file) => {
                      const active = activeFile?.id === file.id;
                      const dims = naturalDimsById[file.id] ?? file.dimensions;
                      return (
                        <li
                          key={file.id}
                          className={`flex items-center gap-2 rounded-[var(--radius-button)] border p-2 transition-colors ${
                            active
                              ? "border-[var(--color-primary)] bg-[var(--color-primary-light)]/50"
                              : "border-[var(--color-border)] bg-[var(--color-surface)]"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedFileId(file.id)}
                            className="flex min-w-0 flex-1 items-center gap-2.5 text-left cursor-pointer"
                          >
                            <ManagedBlobImg
                              file={file.file}
                              alt=""
                              onDimensions={(w, h) => {
                                setNaturalDimsById((prev) =>
                                  prev[file.id]?.width === w &&
                                  prev[file.id]?.height === h
                                    ? prev
                                    : {
                                        ...prev,
                                        [file.id]: { width: w, height: h },
                                      },
                                );
                              }}
                              className="h-10 w-10 shrink-0 rounded-[4px] border border-[var(--color-border)] object-cover bg-white"
                            />
                            <div className="min-w-0 flex-1">
                              <p
                                title={file.name}
                                className="truncate text-xs font-semibold text-[var(--color-heading)]"
                              >
                                {file.name}
                              </p>
                              <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                                <FileTypeIndicator extension={file.extension} />
                                <FileSizeIndicator bytes={file.sizeBytes} />
                                {dims && (
                                  <span className="text-[11px] text-[var(--color-muted)] tabular-nums">
                                    {dims.width}×{dims.height}
                                  </span>
                                )}
                              </div>
                            </div>
                          </button>
                          <RemoveFileButton
                            fileName={file.name}
                            onRemove={() => removeFile(file.id)}
                          />
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </section>

              {/* CENTER PANEL (Desktop ~42% / 5 cols): Large Image Preview / Interactive Cropper */}
              <section
                aria-label="Image preview"
                className="min-w-0 lg:col-span-5"
              >
                <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-3 sm:p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[var(--color-heading)] truncate">
                      {activeFile?.name}
                    </span>
                    {activeNaturalDims && (
                      <span className="font-medium text-[var(--color-muted)] tabular-nums">
                        {activeNaturalDims.width} × {activeNaturalDims.height}{" "}
                        px
                        {resizePreviewDims
                          ? ` → ${resizePreviewDims.width} × ${resizePreviewDims.height} px`
                          : ""}
                      </span>
                    )}
                  </div>

                  {toolId === "crop-image" &&
                  activeFile &&
                  activeNaturalDims ? (
                    <ImageCropper
                      file={activeFile.file}
                      naturalWidth={activeNaturalDims.width}
                      naturalHeight={activeNaturalDims.height}
                      crop={cropRect}
                      aspectRatio={aspectRatioFromPreset(
                        cropPreset,
                        activeNaturalDims.width,
                        activeNaturalDims.height,
                      )}
                      zoom={cropZoom}
                      onChange={setCropRect}
                    />
                  ) : activeFile ? (
                    <div
                      className="flex min-h-[260px] max-h-[520px] items-center justify-center overflow-hidden rounded-[var(--radius-button)] border border-[var(--color-border)] p-3"
                      style={{
                        backgroundColor:
                          defaultConvertFormat === "jpg" &&
                          (toolId === "png-to-jpg" || toolId === "webp-to-jpg")
                            ? backgroundColor
                            : "#F8F9FA",
                      }}
                    >
                      <ManagedBlobImg
                        file={activeFile.file}
                        alt={`Preview of ${activeFile.name}`}
                        onDimensions={(w, h) => {
                          setNaturalDimsById((prev) =>
                            prev[activeFile.id]?.width === w &&
                            prev[activeFile.id]?.height === h
                              ? prev
                              : {
                                  ...prev,
                                  [activeFile.id]: { width: w, height: h },
                                },
                          );
                        }}
                        className="max-h-[460px] max-w-full object-contain"
                      />
                    </div>
                  ) : (
                    <div className="h-64 animate-pulse rounded-[var(--radius-button)] bg-[var(--color-tertiary)]" />
                  )}
                </div>
              </section>

              {/* RIGHT PANEL (Desktop ~33% / 4 cols): Tool Settings + Process Action */}
              <aside
                aria-label="Image processing settings"
                className="min-w-0 space-y-4 lg:col-span-4"
              >
                <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 space-y-4">
                  <div className="flex items-center gap-2 border-b border-[var(--color-border)] pb-3">
                    <Settings
                      className="h-4 w-4 text-[var(--color-primary)]"
                      aria-hidden="true"
                    />
                    <h2 className="text-sm font-semibold text-[var(--color-heading)]">
                      {copy?.configure ?? "Settings"}
                    </h2>
                  </div>

                  {toolId === "resize-image" && (
                    <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-5">
                      {(
                        [
                          { id: "pixels", label: "Pixels" },
                          { id: "percentage", label: "%" },
                          { id: "fit", label: "Fit" },
                          { id: "fill", label: "Fill" },
                          { id: "target-size", label: "KB / MB" },
                        ] as const
                      ).map((m) => (
                        <button
                          key={m.id}
                          aria-pressed={resizeMode === m.id}
                          type="button"
                          onClick={() => setResizeMode(m.id)}
                          className={`min-h-11 rounded-[6px] border px-2 text-xs font-semibold cursor-pointer ${
                            resizeMode === m.id
                              ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                              : "border-[var(--color-border)] bg-[var(--color-background)] text-[var(--color-heading)]"
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* SHARED IMAGE COMPRESSION SETTINGS */}
                  {(toolId === "compress-image" || isTargetSizeMode) && (
                    <div className="space-y-4">
                      {toolId === "compress-image" && (
                        <fieldset className="space-y-2">
                          <legend className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                            Compression Mode
                          </legend>
                          <div className="grid gap-2">
                            {(
                              [
                                {
                                  id: "recommended",
                                  label: "Recommended",
                                  hint: "Balanced size reduction and visual clarity",
                                },
                                {
                                  id: "custom-quality",
                                  label: "Custom Quality",
                                  hint: isPngCompression
                                    ? "Choose lossless or color-palette reduction"
                                    : "Adjust encoding quality slider (10–100%)",
                                },
                                {
                                  id: "target-size",
                                  label: "Target File Size",
                                  hint: "Pick a KB/MB preset or enter custom size",
                                },
                              ] as const
                            ).map((opt) => {
                              const active = compressMode === opt.id;
                              return (
                                <label
                                  key={opt.id}
                                  className={`flex cursor-pointer items-start gap-2.5 rounded-[var(--radius-button)] border p-2.5 ${
                                    active
                                      ? "border-[var(--color-primary)] bg-[var(--color-primary-light)]"
                                      : "border-[var(--color-border)] bg-[var(--color-surface)]"
                                  }`}
                                >
                                  <input
                                    type="radio"
                                    name="img-compress-mode"
                                    checked={active}
                                    onChange={() => setCompressMode(opt.id)}
                                    className="mt-0.5 accent-[var(--color-primary)]"
                                  />
                                  <div>
                                    <p className="text-xs font-semibold text-[var(--color-heading)]">
                                      {opt.label}
                                    </p>
                                    <p className="text-[11px] text-[var(--color-muted)]">
                                      {opt.hint}
                                    </p>
                                  </div>
                                </label>
                              );
                            })}
                          </div>
                        </fieldset>
                      )}

                      {compressMode === "custom-quality" &&
                        (isPngCompression ? (
                          <div className="space-y-3 rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] p-3">
                            <p className="text-xs font-semibold text-[var(--color-heading)]">
                              PNG Optimization Method
                            </p>
                            <p className="text-[11px] text-[var(--color-muted)]">
                              PNG is lossless, so quality sliders do not apply
                              like JPG. Choose lossless metadata cleanup or
                              indexed color reduction:
                            </p>
                            <div className="grid grid-cols-2 gap-2">
                              {(
                                [
                                  { id: "lossless", label: "Lossless" },
                                  {
                                    id: "color-reduction",
                                    label: "Color Reduction",
                                  },
                                ] as const
                              ).map((m) => (
                                <button
                                  key={m.id}
                                  type="button"
                                  onClick={() => setPngStrategy(m.id)}
                                  className={`min-h-9 rounded-[6px] border px-2.5 text-xs font-semibold cursor-pointer ${
                                    pngStrategy === m.id
                                      ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                                      : "border-[var(--color-border)] bg-white text-[var(--color-heading)]"
                                  }`}
                                >
                                  {m.label}
                                </button>
                              ))}
                            </div>
                            {pngStrategy === "color-reduction" && (
                              <div className="space-y-1.5">
                                <label
                                  htmlFor="png-colors"
                                  className="block text-xs font-medium text-[var(--color-heading)]"
                                >
                                  Palette Colors
                                </label>
                                <select
                                  id="png-colors"
                                  value={pngColorCount}
                                  onChange={(e) =>
                                    setPngColorCount(Number(e.target.value))
                                  }
                                  className="min-h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-input-border)] bg-white px-3 text-sm text-[var(--color-heading)]"
                                >
                                  <option value={256}>
                                    256 colors (Highest clarity)
                                  </option>
                                  <option value={128}>
                                    128 colors (Balanced)
                                  </option>
                                  <option value={64}>
                                    64 colors (Compact)
                                  </option>
                                  <option value={32}>
                                    32 colors (Smaller)
                                  </option>
                                  <option value={16}>
                                    16 colors (Smallest)
                                  </option>
                                </select>
                              </div>
                            )}
                          </div>
                        ) : (
                          <QualitySlider
                            value={compressQuality}
                            onChange={setCompressQuality}
                            min={10}
                            max={100}
                          />
                        ))}

                      {isTargetSizeMode && (
                        <div className="space-y-3">
                          <div className="flex flex-wrap gap-1.5">
                            {COMPRESS_IMAGE_PRESETS.map((p) => {
                              const selected =
                                targetValue === p.value &&
                                targetUnit === p.unit;
                              return (
                                <button
                                  key={p.label}
                                  type="button"
                                  onClick={() => {
                                    setTargetValue(p.value);
                                    setTargetUnit(p.unit);
                                  }}
                                  className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                                    selected
                                      ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                                      : "border-[var(--color-border)] bg-[var(--color-background)] text-[var(--color-heading)] hover:border-[var(--color-primary)]"
                                  }`}
                                >
                                  {p.label}
                                </button>
                              );
                            })}
                          </div>
                          <TargetSizeInput
                            minBytes={
                              COMPRESSION_LIMITS.minImageTargetSizeBytes
                            }
                            value={targetValue}
                            unit={targetUnit}
                            onValueChange={setTargetValue}
                            onUnitChange={setTargetUnit}
                            error={targetValidationError ?? undefined}
                          />
                          <label className="flex cursor-pointer items-start gap-2 rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 text-xs">
                            <input
                              type="checkbox"
                              checked={allowDimensionScaling}
                              onChange={(e) =>
                                setAllowDimensionScaling(e.target.checked)
                              }
                              className="mt-0.5 accent-[var(--color-primary)]"
                            />
                            <span className="text-[var(--color-heading)]">
                              Allow reducing image dimensions if quality
                              adjustment alone cannot reach the target size
                            </span>
                          </label>
                        </div>
                      )}

                      <div className="space-y-1.5">
                        <label
                          htmlFor="compress-output-format"
                          className="block text-xs font-semibold text-[var(--color-heading)]"
                        >
                          Output Format
                        </label>
                        <select
                          id="compress-output-format"
                          value={compressOutputFormat}
                          onChange={(e) =>
                            setCompressOutputFormat(
                              e.target.value as "original" | ImageFormat,
                            )
                          }
                          className="min-h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-input-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-heading)]"
                        >
                          <option value="original">Keep Original Format</option>
                          <option value="jpg">JPG</option>
                          <option value="webp">WebP (Smallest for web)</option>
                          <option value="png">PNG</option>
                        </select>
                      </div>
                    </div>
                  )}

                  {/* RESIZE IMAGE SETTINGS */}
                  {toolId === "resize-image" && !isTargetSizeMode && (
                    <div className="space-y-4">
                      {resizeMode === "percentage" ? (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <label
                              htmlFor="resize-pct"
                              className="font-semibold text-[var(--color-heading)]"
                            >
                              Scale Percentage
                            </label>
                            <span className="font-semibold text-[var(--color-primary)] tabular-nums">
                              {resizePercentage}%
                            </span>
                          </div>
                          <input
                            id="resize-pct"
                            type="range"
                            min={10}
                            max={200}
                            value={resizePercentage}
                            onChange={(e) =>
                              setResizePercentage(Number(e.target.value))
                            }
                            className="w-full accent-[var(--color-primary)] cursor-pointer"
                          />
                          <div className="flex flex-wrap gap-1.5">
                            {[25, 50, 75, 100, 150].map((pct) => (
                              <button
                                key={pct}
                                type="button"
                                onClick={() => setResizePercentage(pct)}
                                className={`rounded border px-2.5 py-1 text-xs font-medium cursor-pointer ${
                                  resizePercentage === pct
                                    ? "border-[var(--color-primary)] bg-[var(--color-primary-light)] text-[var(--color-primary)]"
                                    : "border-[var(--color-border)] text-[var(--color-body)]"
                                }`}
                              >
                                {pct}%
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label
                                htmlFor="resize-width"
                                className="block text-xs font-semibold text-[var(--color-heading)] mb-1"
                              >
                                Width (px)
                              </label>
                              <input
                                id="resize-width"
                                type="number"
                                min={1}
                                max={GLOBAL_PROCESSING_LIMITS.maxImageWidthPx}
                                value={resizeWidth ?? ""}
                                onChange={(e) => {
                                  const nextW =
                                    e.target.value === ""
                                      ? undefined
                                      : Number(e.target.value);
                                  setResizeWidth(nextW);
                                  if (
                                    lockAspectRatio &&
                                    resizeMode === "pixels" &&
                                    nextW &&
                                    activeNaturalDims
                                  ) {
                                    setResizeHeight(
                                      Math.max(
                                        1,
                                        Math.round(
                                          (nextW / activeNaturalDims.width) *
                                            activeNaturalDims.height,
                                        ),
                                      ),
                                    );
                                  }
                                }}
                                className="min-h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-input-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-heading)]"
                              />
                            </div>
                            <div>
                              <label
                                htmlFor="resize-height"
                                className="block text-xs font-semibold text-[var(--color-heading)] mb-1"
                              >
                                Height (px)
                              </label>
                              <input
                                id="resize-height"
                                type="number"
                                min={1}
                                max={GLOBAL_PROCESSING_LIMITS.maxImageHeightPx}
                                value={resizeHeight ?? ""}
                                onChange={(e) => {
                                  const nextH =
                                    e.target.value === ""
                                      ? undefined
                                      : Number(e.target.value);
                                  setResizeHeight(nextH);
                                  if (
                                    lockAspectRatio &&
                                    resizeMode === "pixels" &&
                                    nextH &&
                                    activeNaturalDims
                                  ) {
                                    setResizeWidth(
                                      Math.max(
                                        1,
                                        Math.round(
                                          (nextH / activeNaturalDims.height) *
                                            activeNaturalDims.width,
                                        ),
                                      ),
                                    );
                                  }
                                }}
                                className="min-h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-input-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-heading)]"
                              />
                            </div>
                          </div>

                          {resizeMode === "pixels" && (
                            <button
                              type="button"
                              aria-pressed={lockAspectRatio}
                              onClick={() => setLockAspectRatio((v) => !v)}
                              className="inline-flex items-center gap-1.5 rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-1.5 text-xs font-medium text-[var(--color-heading)] cursor-pointer"
                            >
                              {lockAspectRatio ? (
                                <Lock
                                  className="h-3.5 w-3.5 text-[var(--color-primary)]"
                                  aria-hidden="true"
                                />
                              ) : (
                                <Unlock
                                  className="h-3.5 w-3.5 text-[var(--color-muted)]"
                                  aria-hidden="true"
                                />
                              )}
                              <span>
                                {lockAspectRatio
                                  ? "Aspect ratio locked"
                                  : "Aspect ratio unlocked"}
                              </span>
                            </button>
                          )}

                          <div className="space-y-1.5">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                              Dimension Presets
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {RESIZE_PRESETS.map((preset) => (
                                <button
                                  key={preset.label}
                                  type="button"
                                  onClick={() => {
                                    setResizeMode("fill");
                                    setPreventUpscaling(false);
                                    setResizeWidth(preset.width);
                                    setResizeHeight(preset.height);
                                  }}
                                  className="rounded border border-[var(--color-border)] bg-[var(--color-background)] px-2 py-1 text-[11px] font-medium text-[var(--color-heading)] hover:border-[var(--color-primary)] cursor-pointer"
                                >
                                  {preset.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}

                      <label className="flex cursor-pointer items-center justify-between gap-2 rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 text-xs">
                        <span className="font-medium text-[var(--color-heading)]">
                          Prevent unnecessary upscaling
                        </span>
                        <input
                          type="checkbox"
                          checked={preventUpscaling}
                          onChange={(e) =>
                            setPreventUpscaling(e.target.checked)
                          }
                          className="h-4 w-4 accent-[var(--color-primary)]"
                        />
                      </label>

                      {isResizeUpscaling && (
                        <p className="rounded-[6px] border border-[var(--color-warning)]/30 bg-[var(--color-warning-bg)] p-2.5 text-[11px] text-[var(--color-body)]">
                          Enlarging an image beyond its original resolution does
                          not automatically restore lost detail.
                        </p>
                      )}

                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <label
                            htmlFor="resize-format"
                            className="block text-xs font-semibold text-[var(--color-heading)]"
                          >
                            Format
                          </label>
                          <select
                            id="resize-format"
                            value={resizeOutputFormat}
                            onChange={(e) =>
                              setResizeOutputFormat(
                                e.target.value as "original" | ImageFormat,
                              )
                            }
                            className="min-h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-input-border)] bg-[var(--color-surface)] px-2.5 text-xs text-[var(--color-heading)]"
                          >
                            <option value="original">Original</option>
                            <option value="jpg">JPG</option>
                            <option value="png">PNG</option>
                            <option value="webp">WebP</option>
                          </select>
                        </div>
                        <div className="space-y-1">
                          <label
                            htmlFor="resize-quality"
                            className="block text-xs font-semibold text-[var(--color-heading)]"
                          >
                            Quality ({resizeQuality}%)
                          </label>
                          <input
                            id="resize-quality"
                            type="range"
                            min={10}
                            max={100}
                            value={resizeQuality}
                            onChange={(e) =>
                              setResizeQuality(Number(e.target.value))
                            }
                            className="mt-2.5 w-full accent-[var(--color-primary)]"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* CROP IMAGE SETTINGS */}
                  {toolId === "crop-image" && (
                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-[var(--color-heading)]">
                            Aspect Ratio Presets
                          </span>
                          <button
                            type="button"
                            onClick={handleResetCrop}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] hover:underline cursor-pointer"
                          >
                            <RotateCcw className="h-3 w-3" aria-hidden="true" />
                            <span>Reset</span>
                          </button>
                        </div>
                        <div className="grid grid-cols-4 gap-1.5">
                          {CROP_ASPECT_OPTIONS.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => handleAspectPresetChange(opt.id)}
                              className={`min-h-8 rounded-[6px] border px-1.5 text-[11px] font-semibold cursor-pointer ${
                                cropPreset === opt.id
                                  ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                                  : "border-[var(--color-border)] bg-[var(--color-background)] text-[var(--color-heading)]"
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label
                            htmlFor="crop-w"
                            className="block text-xs font-semibold text-[var(--color-heading)] mb-1"
                          >
                            Crop Width (px)
                          </label>
                          <input
                            id="crop-w"
                            type="number"
                            min={1}
                            max={activeNaturalDims?.width ?? 12000}
                            value={cropRect.width}
                            onChange={(e) => {
                              if (!activeNaturalDims) return;
                              const nextW = Math.max(
                                1,
                                Math.min(
                                  activeNaturalDims.width - cropRect.x,
                                  Number(e.target.value) || 1,
                                ),
                              );
                              setCropRect((prev) => ({
                                ...prev,
                                width: nextW,
                              }));
                            }}
                            className="min-h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-input-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-heading)]"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="crop-h"
                            className="block text-xs font-semibold text-[var(--color-heading)] mb-1"
                          >
                            Crop Height (px)
                          </label>
                          <input
                            id="crop-h"
                            type="number"
                            min={1}
                            max={activeNaturalDims?.height ?? 12000}
                            value={cropRect.height}
                            onChange={(e) => {
                              if (!activeNaturalDims) return;
                              const nextH = Math.max(
                                1,
                                Math.min(
                                  activeNaturalDims.height - cropRect.y,
                                  Number(e.target.value) || 1,
                                ),
                              );
                              setCropRect((prev) => ({
                                ...prev,
                                height: nextH,
                              }));
                            }}
                            className="min-h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-input-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-heading)]"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <label
                            htmlFor="crop-zoom"
                            className="font-semibold text-[var(--color-heading)]"
                          >
                            Preview Zoom
                          </label>
                          <span className="font-semibold text-[var(--color-primary)] tabular-nums">
                            {cropZoom.toFixed(1)}×
                          </span>
                        </div>
                        <input
                          id="crop-zoom"
                          type="range"
                          min={1}
                          max={3}
                          step={0.1}
                          value={cropZoom}
                          onChange={(e) => setCropZoom(Number(e.target.value))}
                          className="w-full accent-[var(--color-primary)] cursor-pointer"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label
                            htmlFor="crop-format"
                            className="block text-xs font-semibold text-[var(--color-heading)] mb-1"
                          >
                            Output Format
                          </label>
                          <select
                            id="crop-format"
                            value={cropOutputFormat}
                            onChange={(e) =>
                              setCropOutputFormat(
                                e.target.value as "original" | ImageFormat,
                              )
                            }
                            className="min-h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-input-border)] bg-[var(--color-surface)] px-2.5 text-xs text-[var(--color-heading)]"
                          >
                            <option value="original">Original</option>
                            <option value="jpg">JPG</option>
                            <option value="png">PNG</option>
                            <option value="webp">WebP</option>
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor="crop-quality"
                            className="block text-xs font-semibold text-[var(--color-heading)] mb-1"
                          >
                            Quality ({cropQuality}%)
                          </label>
                          <input
                            id="crop-quality"
                            type="range"
                            min={10}
                            max={100}
                            value={cropQuality}
                            onChange={(e) =>
                              setCropQuality(Number(e.target.value))
                            }
                            className="mt-2.5 w-full accent-[var(--color-primary)]"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* FORMAT CONVERSION SETTINGS */}
                  {(toolId === "jpg-to-png" ||
                    toolId === "png-to-jpg" ||
                    toolId === "webp-to-jpg" ||
                    toolId === "webp-to-png" ||
                    toolId === "jpg-to-webp" ||
                    toolId === "png-to-webp") && (
                    <div className="space-y-4">
                      <div className="rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] p-3 text-xs">
                        <span className="text-[var(--color-muted)]">
                          Output Format:
                        </span>{" "}
                        <strong className="uppercase text-[var(--color-heading)]">
                          {defaultConvertFormat}
                        </strong>
                      </div>

                      {defaultConvertFormat !== "png" && (
                        <QualitySlider
                          label={`${defaultConvertFormat.toUpperCase()} Quality`}
                          value={convertQuality}
                          onChange={setConvertQuality}
                          min={10}
                          max={100}
                        />
                      )}

                      {defaultConvertFormat === "jpg" && (
                        <div className="space-y-1.5">
                          <label
                            htmlFor="bg-color-input"
                            className="block text-xs font-semibold text-[var(--color-heading)]"
                          >
                            Background Color for Transparent Areas
                          </label>
                          <div className="flex items-center gap-2">
                            <input
                              id="bg-color-input"
                              type="color"
                              value={backgroundColor}
                              onChange={(e) =>
                                setBackgroundColor(e.target.value)
                              }
                              className="h-10 w-12 cursor-pointer rounded border border-[var(--color-border)] bg-white p-1"
                            />
                            {(["#FFFFFF", "#F8F9FA", "#000000"] as const).map(
                              (hex) => (
                                <button
                                  key={hex}
                                  type="button"
                                  onClick={() => setBackgroundColor(hex)}
                                  className={`rounded border px-2 py-1 text-[11px] font-medium cursor-pointer ${
                                    backgroundColor.toUpperCase() === hex
                                      ? "border-[var(--color-primary)] text-[var(--color-primary)]"
                                      : "border-[var(--color-border)] text-[var(--color-body)]"
                                  }`}
                                >
                                  {hex === "#FFFFFF"
                                    ? "White"
                                    : hex === "#F8F9FA"
                                      ? "Light"
                                      : "Black"}
                                </button>
                              ),
                            )}
                          </div>
                        </div>
                      )}

                      {toolId === "jpg-to-png" && (
                        <p className="rounded-[6px] border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 text-[11px] text-[var(--color-muted)]">
                          Converting JPG to PNG avoids further JPEG compression
                          loss, but does not restore detail already lost in the
                          original JPG.
                        </p>
                      )}

                      <label className="flex cursor-pointer items-center justify-between gap-2 rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 text-xs">
                        <span className="font-medium text-[var(--color-heading)]">
                          Maintain original dimensions
                        </span>
                        <input
                          type="checkbox"
                          checked={maintainDimensions}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setMaintainDimensions(checked);
                            if (!checked && activeNaturalDims) {
                              setConvertWidth(activeNaturalDims.width);
                              setConvertHeight(activeNaturalDims.height);
                            }
                          }}
                          className="h-4 w-4 accent-[var(--color-primary)]"
                        />
                      </label>

                      {!maintainDimensions && (
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label
                              htmlFor="conv-width"
                              className="block text-xs font-medium text-[var(--color-heading)] mb-1"
                            >
                              Max Width (px)
                            </label>
                            <input
                              id="conv-width"
                              type="number"
                              min={1}
                              max={GLOBAL_PROCESSING_LIMITS.maxImageWidthPx}
                              value={convertWidth ?? ""}
                              onChange={(e) =>
                                setConvertWidth(
                                  e.target.value === ""
                                    ? undefined
                                    : Number(e.target.value),
                                )
                              }
                              className="min-h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-input-border)] bg-white px-3 text-sm"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="conv-height"
                              className="block text-xs font-medium text-[var(--color-heading)] mb-1"
                            >
                              Max Height (px)
                            </label>
                            <input
                              id="conv-height"
                              type="number"
                              min={1}
                              max={GLOBAL_PROCESSING_LIMITS.maxImageHeightPx}
                              value={convertHeight ?? ""}
                              onChange={(e) =>
                                setConvertHeight(
                                  e.target.value === ""
                                    ? undefined
                                    : Number(e.target.value),
                                )
                              }
                              className="min-h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-input-border)] bg-white px-3 text-sm"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <MetadataRemovalToggle
                    checked={stripMetadata}
                    onChange={setStripMetadata}
                    label="Strip EXIF & metadata"
                  />

                  <OutputFilenameInput
                    value={baseFilename}
                    onChange={setBaseFilename}
                    placeholder={tool.slug}
                  />

                  <div className="hidden lg:block pt-2">{actionButton}</div>
                </div>
              </aside>
            </div>
          )}
        </Root>

        {files.length > 0 && !mappedProcessingResult && (
          <div className="pdf-workspace-action sticky bottom-0 z-20 border-t border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] lg:hidden">
            <div className="mx-auto max-w-2xl">{actionButton}</div>
          </div>
        )}

        {showCancelDialog && (
          <ProcessingCancellationDialog
            open={showCancelDialog}
            onConfirmCancel={() => {
              abortControllerRef.current?.abort();
              setShowCancelDialog(false);
            }}
            onContinue={() => setShowCancelDialog(false)}
          />
        )}

        {focusStatus && (
          <span className="sr-only" role="status">
            {focusStatus === "complete"
              ? "Image processing completed."
              : "Image processing encountered an error."}
          </span>
        )}
      </div>
    </SecurityErrorBoundary>
  );
}
