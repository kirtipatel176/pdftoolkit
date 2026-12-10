"use client";

import * as React from "react";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  Download,
  Layers,
  Lock,
  RotateCcw,
  RotateCw,
  Settings,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  Zap,
} from "lucide-react";
import {
  DOWNLOAD_AD_CONFIG,
  formatDecimalBytes,
} from "@pdftoolkit/config";
import { getToolById } from "@pdftoolkit/tool-registry";
import type { ProcessingResult } from "@pdftoolkit/types";
import type {
  ImagesToPdfSettings,
  OrganizePageOp,
  PDFGeneratedFile,
  PDFProcessResult,
  PageNumberFormat,
  PageNumberPosition,
  PdfRenderDpi,
  RotateAngle,
  SplitMode,
} from "@pdftoolkit/pdf-engine";
import {
  detectClientDeviceLimits,
  useProcessingStore,
} from "@/stores/processing-store";
import { executePdfJobInWorker } from "@/lib/pdf-worker-client";
import { WorkspaceLayout } from "@/components/workspace/workspace-layout";
import {
  FileDropzone,
  FileList,
  ReorderableFileList,
} from "@/components/workspace/file-picker";
import { ProcessingProgressCard } from "@/components/processing/processing-progress-card";
import { ProcessingCancellationDialog } from "@/components/processing/processing-cancel-dialog";
import { ProcessingErrorCard } from "@/components/processing/processing-error-card";
import { DownloadAdControllerView } from "@/components/ads/download-ad-controller";
import {
  TOOL_PROCESSING_HEADINGS,
  buildProcessingStages,
} from "@/lib/processing/processing-state-machine";
import { inferStageIdFromMessage } from "@/lib/processing/processing-events";
import { PDFPasswordDialog } from "@/components/security/password-dialog";
import {
  CleanupStatus,
  FileValidationProgress,
  SecurityErrorBoundary,
  SecurityInspectionPanel,
} from "@/components/security/security-ui";
import {
  PDFDocumentPreview,
  PDFPageRangeInput,
} from "@/components/previews/pdf-preview-grid";
import { OutputFilenameInput } from "@/components/settings/output-format";
import { parseCompressTargetQuery } from "@/components/tools/workspace-launch-button";
import {
  CompressPdfPanel,
  DEFAULT_COMPRESS_PDF_STATE,
  toPdfCompressionSettings,
  type CompressPdfFormState,
} from "@/components/compression/compress-pdf-panel";
import {
  DEFAULT_PROTECT_PDF_STATE,
  ProtectPdfPanel,
  type ProtectPdfFormState,
} from "@/components/encryption/protect-pdf-panel";
import {
  DEFAULT_UNLOCK_PDF_STATE,
  UnlockPdfPanel,
  type UnlockPdfFormState,
} from "@/components/encryption/unlock-pdf-panel";
import { OrganizePdfBoard } from "@/components/pdf/organize-pdf-board";
import { Button } from "@/components/ui/button";

export type PdfToolId =
  | "merge-pdf"
  | "split-pdf"
  | "compress-pdf"
  | "pdf-to-jpg"
  | "jpg-to-pdf"
  | "png-to-pdf"
  | "pdf-to-png"
  | "rotate-pdf"
  | "remove-pdf-pages"
  | "extract-pdf-pages"
  | "organize-pdf"
  | "add-page-numbers"
  | "unlock-pdf"
  | "protect-pdf";

export type Phase4ToolId = PdfToolId;

function createResultObjectUrl(res: PDFProcessResult): string | undefined {
  const target = res.zipBundle ?? res.outputs[0];
  if (!target || typeof URL === "undefined") return undefined;
  const blob = new Blob([new Uint8Array(target.bytes)], {
    type: target.mimeType,
  });
  return URL.createObjectURL(blob);
}

function triggerIndividualDownload(file: PDFGeneratedFile): void {
  if (typeof document === "undefined" || typeof URL === "undefined") return;
  const blob = new Blob([new Uint8Array(file.bytes)], { type: file.mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.filename;
  a.rel = "noopener noreferrer";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export function PdfToolWorkspace({ toolId }: { toolId: PdfToolId }) {
  const tool = getToolById(toolId);
  const {
    lifecycle,
    securityLifecycle,
    securityWarnings,
    files,
    unlockedBytesByFileId,
    encryptionInfoByFileId,
    pendingPasswordFileId,
    isVerifyingPassword,
    error,
    passwordAttempts,
    passwordError,
    initializeTool,
    addFiles,
    removeFile,
    reorderFiles,
    clearFiles,
    submitPasswordAttempt,
    cancelProcessing,
    cleanup,
  } = useProcessingStore();

  const [isRunning, setIsRunning] = React.useState(false);
  const [isCancelling, setIsCancelling] = React.useState(false);
  const [showCancelDialog, setShowCancelDialog] = React.useState(false);
  const [wasCancelled, setWasCancelled] = React.useState(false);
  const [progress, setProgress] = React.useState<{
    pct: number | null;
    stage: string;
  }>({
    pct: null,
    stage: "",
  });
  const [engineResult, setEngineResult] =
    React.useState<PDFProcessResult | null>(null);
  const [processingResult, setProcessingResult] =
    React.useState<ProcessingResult | null>(null);
  const activeJobIdRef = React.useRef<string | null>(null);
  const abortControllerRef = React.useRef<AbortController | null>(null);
  const [primaryPdfBytes, setPrimaryPdfBytes] =
    React.useState<Uint8Array | null>(null);
  const [primaryPageCount, setPrimaryPageCount] = React.useState(0);

  // Common & existing tool settings
  const [outputFilename, setOutputFilename] = React.useState("");
  const [perFileRanges, setPerFileRanges] = React.useState<
    Record<string, string>
  >({});
  const [splitMode, setSplitMode] = React.useState<SplitMode>("custom-ranges");
  const [rangesText, setRangesText] = React.useState("1-2");
  const [renderRangesText, setRenderRangesText] = React.useState("");
  const [everyN, setEveryN] = React.useState(1);
  const [rotateAngle, setRotateAngle] = React.useState<RotateAngle>(90);
  const [selectedPages, setSelectedPages] = React.useState<number[]>([]);
  const [extractMode, setExtractMode] = React.useState<
    "single-pdf" | "separate-pdfs"
  >("single-pdf");

  // Organize PDF with Undo/Redo
  const [organizeOps, setOrganizeOps] = React.useState<OrganizePageOp[]>([]);
  const [organizeHistory, setOrganizeHistory] = React.useState<
    OrganizePageOp[][]
  >([]);
  const [organizeFuture, setOrganizeFuture] = React.useState<
    OrganizePageOp[][]
  >([]);

  // Add Page Numbers
  const [numStart, setNumStart] = React.useState(1);
  const [numFromPage, setNumFromPage] = React.useState(1);
  const [numToPage, setNumToPage] = React.useState<number | undefined>(
    undefined
  );
  const [numFormat, setNumFormat] =
    React.useState<PageNumberFormat>("page-n-of-total");
  const [numFont, setNumFont] = React.useState<
    "Helvetica" | "TimesRoman" | "Courier"
  >("Helvetica");
  const [numPos, setNumPos] =
    React.useState<PageNumberPosition>("bottom-center");
  const [numSize, setNumSize] = React.useState(12);
  const [numColor, setNumColor] = React.useState("#18181B");
  const [numMarginX, setNumMarginX] = React.useState(24);
  const [numMarginY, setNumMarginY] = React.useState(20);

  // Images to PDF
  const [imgPageSize, setImgPageSize] =
    React.useState<ImagesToPdfSettings["pageSize"]>("A4");
  const [imgOrientation, setImgOrientation] =
    React.useState<ImagesToPdfSettings["orientation"]>("auto");
  const [imgMargin, setImgMargin] =
    React.useState<ImagesToPdfSettings["marginPreset"]>("small");
  const [imgFitMode, setImgFitMode] =
    React.useState<ImagesToPdfSettings["fitMode"]>("contain");
  const [imgBgColor, setImgBgColor] = React.useState("#FFFFFF");

  // PDF to JPG / PNG
  const [dpi, setDpi] = React.useState<PdfRenderDpi>(150);
  const [jpgQuality, setJpgQuality] = React.useState(85);
  const [renderBgColor, setRenderBgColor] = React.useState("#FFFFFF");
  const [pngTransparent, setPngTransparent] = React.useState(false);

  // Compress PDF
  const [compressOverride, setCompressState] =
    React.useState<CompressPdfFormState | null>(null);
  const [compressPerFile, setCompressPerFile] = React.useState<
    Record<string, Partial<CompressPdfFormState>>
  >({});

  const locationSearch = React.useSyncExternalStore(
    React.useCallback(() => () => {}, []),
    () => window.location.search,
    () => ""
  );

  const compressState = React.useMemo<CompressPdfFormState>(() => {
    if (compressOverride) return compressOverride;
    if (toolId === "compress-pdf") {
      const parsed = parseCompressTargetQuery(locationSearch);
      if (parsed) {
        return {
          ...DEFAULT_COMPRESS_PDF_STATE,
          mode: "custom-target-size",
          targetValue: parsed.target,
          targetUnit: parsed.unit === "mb" ? "MB" : "KB",
        };
      }
    }
    return DEFAULT_COMPRESS_PDF_STATE;
  }, [compressOverride, toolId, locationSearch]);

  // Protect & Unlock PDF + Re-protect encrypted outputs
  const [protectState, setProtectState] = React.useState<ProtectPdfFormState>(
    DEFAULT_PROTECT_PDF_STATE
  );
  const [unlockState, setUnlockState] = React.useState<UnlockPdfFormState>(
    DEFAULT_UNLOCK_PDF_STATE
  );
  const [reprotectEnabled, setReprotectEnabled] = React.useState(false);
  const [reprotectPassword, setReprotectPassword] = React.useState("");

  const clearSensitivePasswords = React.useCallback(() => {
    setProtectState((prev) => ({
      ...prev,
      userPassword: "",
      confirmPassword: "",
      existingPassword: "",
    }));
    setUnlockState((prev) => ({ ...prev, password: "" }));
    setReprotectPassword("");
    setReprotectEnabled(false);
  }, []);

  React.useEffect(() => {
    initializeTool(toolId);
    return () => {
      abortControllerRef.current?.abort();
      activeJobIdRef.current = null;
      clearSensitivePasswords();
      cleanup();
    };
  }, [toolId, initializeTool, cleanup, clearSensitivePasswords]);

  React.useEffect(() => {
    return () => {
      if (processingResult?.objectUrl && typeof URL !== "undefined") {
        URL.revokeObjectURL(processingResult.objectUrl);
      }
    };
  }, [processingResult?.objectUrl]);

  const firstValidatedPdf =
    files[0] &&
    files[0].extension === "pdf" &&
    securityLifecycle === "VALIDATED"
      ? files[0]
      : null;

  const firstValidatedUnlockedBytes = firstValidatedPdf
    ? unlockedBytesByFileId[firstValidatedPdf.id]
    : undefined;
  const isFirstPdfLocked = Boolean(
    firstValidatedPdf &&
      encryptionInfoByFileId[firstValidatedPdf.id]?.isEncrypted &&
      !firstValidatedUnlockedBytes
  );

  // Inspect first PDF page count for visual page selectors
  React.useEffect(() => {
    if (!firstValidatedPdf || isFirstPdfLocked) {
      return;
    }

    let active = true;
    void (async () => {
      try {
        const bytes =
          firstValidatedUnlockedBytes ??
          new Uint8Array(await firstValidatedPdf.file.arrayBuffer());
        const { PDFRenderingEngine } = await import("@pdftoolkit/pdf-engine");
        const count = await PDFRenderingEngine.getPageCount(bytes);
        if (!active) return;
        setPrimaryPdfBytes(bytes);
        setPrimaryPageCount(count);
        const initialOps = Array.from({ length: count }, (_, i) => ({
          sourcePage: i + 1,
          rotationDelta: 0,
        }));
        setOrganizeOps(initialOps);
        setOrganizeHistory([]);
        setOrganizeFuture([]);
        setSelectedPages([]);
        setNumToPage(count);
      } catch {
        if (!active) return;
        setPrimaryPdfBytes(null);
        setPrimaryPageCount(0);
      }
    })();

    return () => {
      active = false;
    };
  }, [firstValidatedPdf, firstValidatedUnlockedBytes, isFirstPdfLocked]);

  const effectivePrimaryPdfBytes =
    firstValidatedPdf && !isFirstPdfLocked ? primaryPdfBytes : null;
  const effectivePrimaryPageCount =
    firstValidatedPdf && !isFirstPdfLocked ? primaryPageCount : 0;

  if (!tool) return null;

  const deviceLimits = detectClientDeviceLimits();
  const isMultiFile =
    toolId === "merge-pdf" ||
    toolId === "compress-pdf" ||
    toolId === "rotate-pdf" ||
    toolId === "jpg-to-pdf" ||
    toolId === "png-to-pdf";

  const hasUnlockedInput = Object.keys(unlockedBytesByFileId).length > 0;
  const primaryEncInfo = files[0] ? encryptionInfoByFileId[files[0].id] : undefined;
  const isPrimaryEncrypted = Boolean(primaryEncInfo?.isEncrypted);

  const canRun = (() => {
    if (securityLifecycle !== "VALIDATED" || files.length === 0 || isRunning) {
      return false;
    }
    if (toolId === "merge-pdf" && files.length < 2) return false;
    if (toolId === "protect-pdf") {
      if (
        protectState.userPassword.length < 12 ||
        protectState.userPassword !== protectState.confirmPassword
      ) {
        return false;
      }
      if (isPrimaryEncrypted && !protectState.existingPassword) return false;
    }
    if (toolId === "unlock-pdf") {
      if (isPrimaryEncrypted && (!unlockState.password || !unlockState.confirmAuthorized)) {
        return false;
      }
    }
    if (reprotectEnabled && reprotectPassword.length < 12) return false;
    return true;
  })();

  const pushOrganizeChange = (nextOps: OrganizePageOp[]) => {
    setOrganizeHistory((prev) => [...prev.slice(-19), organizeOps]);
    setOrganizeFuture([]);
    setOrganizeOps(nextOps);
  };

  const handleOrganizeUndo = () => {
    if (organizeHistory.length === 0) return;
    const prev = organizeHistory[organizeHistory.length - 1]!;
    setOrganizeFuture((f) => [organizeOps, ...f]);
    setOrganizeHistory((h) => h.slice(0, -1));
    setOrganizeOps(prev);
  };

  const handleOrganizeRedo = () => {
    if (organizeFuture.length === 0) return;
    const next = organizeFuture[0]!;
    setOrganizeHistory((h) => [...h, organizeOps]);
    setOrganizeFuture((f) => f.slice(1));
    setOrganizeOps(next);
  };

  const handleRun = async () => {
    if (processingResult?.objectUrl && typeof URL !== "undefined") {
      URL.revokeObjectURL(processingResult.objectUrl);
    }
    const jobId = `job-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const controller = new AbortController();
    activeJobIdRef.current = jobId;
    abortControllerRef.current = controller;

    const timeoutHandle = setTimeout(() => {
      controller.abort();
    }, deviceLimits.maxProcessingDurationSeconds * 1000);

    setIsRunning(true);
    setIsCancelling(false);
    setShowCancelDialog(false);
    setWasCancelled(false);
    setEngineResult(null);
    setProcessingResult(null);
    setProgress({ pct: null, stage: "Initializing processing engine..." });

    try {
      const inputFiles = await Promise.all(
        files.map(async (f) => ({
          id: f.id,
          filename: f.name,
          bytes:
            unlockedBytesByFileId[f.id] ??
            new Uint8Array(await f.file.arrayBuffer()),
        }))
      );

      if (controller.signal.aborted || activeJobIdRef.current !== jobId) return;

      let settings: Record<string, unknown> = { outputFilename };
      if (toolId === "merge-pdf") {
        const cleanedRanges = Object.fromEntries(
          Object.entries(perFileRanges).filter(
            ([, val]) => val.trim().length > 0
          )
        );
        settings = {
          outputFilename,
          ...(Object.keys(cleanedRanges).length > 0
            ? { perFileRanges: cleanedRanges }
            : {}),
        };
      } else if (toolId === "split-pdf") {
        settings = {
          mode: splitMode,
          rangesText,
          everyN,
          selectedPages,
          baseFilename: outputFilename || undefined,
        };
      } else if (toolId === "compress-pdf") {
        const baseSettings = toPdfCompressionSettings(
          compressState,
          outputFilename
        );
        const perFileSettings = Object.fromEntries(
          Object.entries(compressPerFile).map(([fid, override]) => [
            fid,
            toPdfCompressionSettings({ ...compressState, ...override }),
          ])
        );
        settings = {
          ...baseSettings,
          perFileSettings,
        };
      } else if (toolId === "protect-pdf") {
        settings = {
          userPassword: protectState.userPassword,
          confirmPassword: protectState.confirmPassword,
          existingPassword: protectState.existingPassword || undefined,
          permissions: protectState.permissions,
          outputFilename,
        };
      } else if (toolId === "unlock-pdf") {
        settings = {
          password: unlockState.password,
          confirmAuthorized: unlockState.confirmAuthorized,
          outputFilename,
        };
      } else if (toolId === "rotate-pdf") {
        settings = {
          angle: rotateAngle,
          targetPages: selectedPages.length > 0 ? selectedPages : undefined,
          outputFilename,
        };
      } else if (toolId === "remove-pdf-pages") {
        settings = { pagesToRemove: selectedPages, outputFilename };
      } else if (toolId === "extract-pdf-pages") {
        settings = {
          pagesToExtract: selectedPages,
          mode: extractMode,
          outputFilename,
        };
      } else if (toolId === "organize-pdf") {
        settings = { operations: organizeOps, outputFilename };
      } else if (toolId === "add-page-numbers") {
        settings = {
          startNumber: numStart,
          fromPage: numFromPage,
          toPage: numToPage,
          format: numFormat,
          fontName: numFont,
          fontSize: numSize,
          colorHex: numColor,
          marginX: numMarginX,
          marginY: numMarginY,
          position: numPos,
          outputFilename,
        };
      } else if (toolId === "jpg-to-pdf" || toolId === "png-to-pdf") {
        settings = {
          pageSize: imgPageSize,
          orientation: imgOrientation,
          marginPreset: imgMargin,
          fitMode: imgFitMode,
          backgroundColorHex:
            toolId === "png-to-pdf" ? imgBgColor : undefined,
          outputFilename,
        };
      } else if (toolId === "pdf-to-jpg" || toolId === "pdf-to-png") {
        settings = {
          format: toolId === "pdf-to-jpg" ? "jpg" : "png",
          dpi,
          quality: toolId === "pdf-to-jpg" ? jpgQuality : undefined,
          pagesRangeText: renderRangesText,
          backgroundColor:
            toolId === "pdf-to-png" && pngTransparent
              ? "transparent"
              : renderBgColor,
          baseFilename: outputFilename || undefined,
        };
      }

      const ctx = {
        jobId,
        toolId,
        files: inputFiles,
        deviceLimits,
        signal: controller.signal,
        reprotectPassword:
          reprotectEnabled && reprotectPassword.length >= 12
            ? reprotectPassword
            : undefined,
        onProgress: (pct: number | null, stage: string) => {
          if (controller.signal.aborted || activeJobIdRef.current !== jobId) {
            return;
          }
          setProgress({ pct, stage });
        },
      };

      const res = await executePdfJobInWorker(ctx, settings);

      if (controller.signal.aborted || activeJobIdRef.current !== jobId) {
        return;
      }

      setEngineResult(res);

      // Clear short-lived password fields immediately after processing
      if (toolId === "protect-pdf" || toolId === "unlock-pdf" || reprotectEnabled) {
        clearSensitivePasswords();
      }

      if (res.success) {
        const primaryTarget = res.zipBundle ?? res.outputs[0];
        const objectUrl = createResultObjectUrl(res);
        const now = Date.now();
        const reductionPercent =
          res.originalTotalBytes > 0
            ? Math.round(
                ((res.originalTotalBytes - res.generatedTotalBytes) /
                  res.originalTotalBytes) *
                  1000
              ) / 10
            : 0;

        const firstCompression = res.compressionReports?.[0];
        const targetSum =
          res.compressionReports?.every(
            (r) => typeof r.targetSizeBytes === "number"
          ) && res.compressionReports.length === 1
            ? firstCompression?.targetSizeBytes
            : undefined;
        const targetAchievedAll =
          res.compressionReports?.every(
            (r) => r.targetAchieved !== undefined
          ) && res.compressionReports.length > 0
            ? res.compressionReports.every((r) => r.targetAchieved === true)
            : undefined;

        setProcessingResult({
          jobId: res.jobId,
          toolId: res.toolId,
          originalTotalBytes: res.originalTotalBytes,
          generatedTotalBytes: res.generatedTotalBytes,
          reductionPercent,
          targetSizeBytes: targetSum,
          targetAchieved: targetAchievedAll,
          outputFilename: primaryTarget?.filename ?? `${tool.slug}-output.pdf`,
          outputFormat: res.zipBundle
            ? "zip"
            : primaryTarget?.mimeType.split("/")[1] ?? "pdf",
          isZipBundle: Boolean(res.zipBundle),
          isMockPreview: false,
          createdAt: now,
          expiresAt: now + DOWNLOAD_AD_CONFIG.temporaryOutputRetentionMs,
          objectUrl,
          pageCount: res.outputPageCount,
          durationMs: res.durationMs,
          fileCount: res.outputs.length,
        });
      }
    } finally {
      clearTimeout(timeoutHandle);
      if (activeJobIdRef.current === jobId) {
        setIsRunning(false);
        setIsCancelling(false);
      }
    }
  };

  const handleConfirmCancel = () => {
    setIsCancelling(true);
    setShowCancelDialog(false);
    abortControllerRef.current?.abort();
    activeJobIdRef.current = null;
    setIsRunning(false);
    setIsCancelling(false);
    setWasCancelled(true);
    setProgress({ pct: null, stage: "Cancelled" });
    cancelProcessing();
  };

  const togglePage = (p: number) => {
    setSelectedPages((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]
    );
  };

  const pendingPasswordFile = files.find((f) => f.id === pendingPasswordFileId);

  const leftPanel = (
    <>
      <FileDropzone
        allowedFormats={tool.inputFormats}
        maxFileSizeBytes={Math.min(
          tool.limits.maxFileSizeBytes,
          deviceLimits.maxPdfFileSizeBytes
        )}
        maxFiles={Math.min(tool.limits.maxFiles, deviceLimits.maxFilesPerBatch)}
        multiple={isMultiFile}
        hasFiles={files.length > 0}
        onFilesSelected={(fileList) => {
          setEngineResult(null);
          setProcessingResult(null);
          addFiles(fileList, {
            allowedFormats: tool.inputFormats,
            maxFileSizeBytes: Math.min(
              tool.limits.maxFileSizeBytes,
              deviceLimits.maxPdfFileSizeBytes
            ),
            maxBatchSizeBytes: Math.min(
              tool.limits.maxBatchSizeBytes,
              deviceLimits.maxBatchSizeBytes
            ),
            maxFiles: Math.min(
              tool.limits.maxFiles,
              deviceLimits.maxFilesPerBatch
            ),
          });
        }}
      />

      {files.length > 0 && (
        <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[var(--color-heading)]">
              Selected Files ({files.length})
            </h2>
            <div className="flex items-center gap-3 text-xs text-[var(--color-muted)]">
              <span>
                Total:{" "}
                {formatDecimalBytes(
                  files.reduce((s, f) => s + f.sizeBytes, 0)
                )}
              </span>
              {effectivePrimaryPageCount > 0 && files.length === 1 && (
                <span>{effectivePrimaryPageCount} pages</span>
              )}
              <button
                type="button"
                onClick={() => {
                  setEngineResult(null);
                  setProcessingResult(null);
                  clearSensitivePasswords();
                  clearFiles();
                }}
                className="inline-flex items-center gap-1 rounded-[var(--radius-button)] border border-[#F5C2C2] bg-[#FFF5F5] px-2.5 py-1 text-xs font-medium text-[var(--color-primary)] hover:bg-[var(--color-primary-light)] cursor-pointer"
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
                <span>Clear All</span>
              </button>
            </div>
          </div>

          <div className="max-h-[42vh] lg:max-h-[calc(100vh-340px)] overflow-y-auto pr-1">
            {toolId === "merge-pdf" ||
            toolId === "jpg-to-pdf" ||
            toolId === "png-to-pdf" ? (
              <ReorderableFileList
                files={files}
                onRemove={removeFile}
                onReorder={reorderFiles}
              />
            ) : (
              <FileList files={files} onRemove={removeFile} />
            )}
          </div>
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
      {lifecycle === "FAILED" && error && (
        <ProcessingErrorCard
          error={error}
          onSelectAnotherFile={() => {
            setEngineResult(null);
            clearFiles();
          }}
        />
      )}

      {firstValidatedPdf &&
        effectivePrimaryPdfBytes &&
        effectivePrimaryPageCount > 0 &&
        (toolId === "split-pdf" ||
          toolId === "rotate-pdf" ||
          toolId === "remove-pdf-pages" ||
          toolId === "extract-pdf-pages") && (
          <PDFDocumentPreview
            pdfBytes={effectivePrimaryPdfBytes}
            totalPages={effectivePrimaryPageCount}
            selectedPages={selectedPages}
            onTogglePage={togglePage}
            onSelectAll={() =>
              setSelectedPages(
                Array.from({ length: effectivePrimaryPageCount }, (_, i) => i + 1)
              )
            }
            onClearSelection={() => setSelectedPages([])}
          />
        )}

      {toolId === "organize-pdf" &&
        effectivePrimaryPageCount > 0 &&
        organizeOps.length > 0 && (
          <OrganizePdfBoard
            operations={organizeOps}
            totalPages={effectivePrimaryPageCount}
            canUndo={organizeHistory.length > 0}
            canRedo={organizeFuture.length > 0}
            onChange={pushOrganizeChange}
            onUndo={handleOrganizeUndo}
            onRedo={handleOrganizeRedo}
            onReset={() =>
              pushOrganizeChange(
                Array.from({ length: effectivePrimaryPageCount }, (_, i) => ({
                  sourcePage: i + 1,
                  rotationDelta: 0,
                }))
              )
            }
          />
        )}
    </>
  );

  const activeStage = inferStageIdFromMessage(progress.stage, progress.pct);
  const stages = buildProcessingStages({
    activeStage,
    outcome: isRunning
      ? "running"
      : wasCancelled
      ? "cancelled"
      : engineResult && !engineResult.success
      ? "failed"
      : "completed",
  });

  const statusArea = isRunning ? (
    <ProcessingProgressCard
      title={TOOL_PROCESSING_HEADINGS[toolId] ?? `Processing ${tool.name}`}
      operationDescription={progress.stage || "Processing your document..."}
      percent={progress.pct}
      files={files}
      stages={stages}
      isCancelling={isCancelling}
      onRequestCancel={() => setShowCancelDialog(true)}
    />
  ) : wasCancelled ? (
    <ProcessingErrorCard
      error={{
        code: "PROCESSING_CANCELLED",
        title: "Processing cancelled",
        message:
          "Your current processing operation was stopped. You can adjust settings or try again.",
        recoverable: true,
      }}
      onRetry={() => {
        setWasCancelled(false);
        void handleRun();
      }}
      onSelectAnotherFile={() => {
        setWasCancelled(false);
        clearFiles();
      }}
    />
  ) : engineResult && !engineResult.success ? (
    <ProcessingErrorCard
      error={{
        code: engineResult.errorCode ?? "SERVICE_UNAVAILABLE",
        title: engineResult.errorCode ?? "Processing Failed",
        message: engineResult.errorMessage ?? "Unable to process document.",
        recoverable: true,
      }}
      onRetry={() => {
        setEngineResult(null);
        void handleRun();
      }}
      onChangeSettings={() => setEngineResult(null)}
      onSelectAnotherFile={() => {
        setEngineResult(null);
        clearFiles();
      }}
    />
  ) : processingResult && engineResult ? (
    <div className="space-y-4">
      <DownloadAdControllerView
        result={processingResult}
        adEligible={tool.adEligible}
        onDownloaded={() => {}}
        onProcessAnother={() => {
          setEngineResult(null);
          setProcessingResult(null);
          clearSensitivePasswords();
          clearFiles();
        }}
        onCleanup={() => {
          setEngineResult(null);
          setProcessingResult(null);
          clearSensitivePasswords();
          cleanup();
        }}
      />

      {/* Detailed per-file compression breakdown & warnings */}
      {engineResult.compressionReports &&
        engineResult.compressionReports.length > 0 && (
          <div className="mx-auto w-full max-w-[720px] rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold text-[var(--color-heading)]">
                Compression Details
              </h3>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setEngineResult(null);
                    setProcessingResult(null);
                  }}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>Change Settings</span>
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => void handleRun()}
                >
                  <span>Compress Again</span>
                </Button>
              </div>
            </div>
            <div className="space-y-2">
              {engineResult.compressionReports.map((rep) => (
                <div
                  key={rep.fileId}
                  className="rounded border border-[var(--color-border)] bg-[var(--color-background)] p-3 space-y-1"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 font-semibold text-[var(--color-heading)]">
                    <span className="truncate">{rep.outputFilename}</span>
                    <span>
                      {formatDecimalBytes(rep.originalBytes)} →{" "}
                      {formatDecimalBytes(rep.compressedBytes)} (
                      {rep.reductionPercent >= 0
                        ? `-${rep.reductionPercent}%`
                        : `+${Math.abs(rep.reductionPercent)}%`}
                      )
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--color-muted)]">
                    {rep.originalPageCount} pages · {rep.classification} ·{" "}
                    {rep.strategyUsed} · {rep.durationMs}ms
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

      {/* Individual file downloads when multiple outputs are generated */}
      {engineResult.outputs.length > 1 && (
        <div className="mx-auto w-full max-w-[720px] rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 space-y-2 text-xs">
          <p className="font-semibold text-[var(--color-heading)]">
            Individual Output Files ({engineResult.outputs.length})
          </p>
          <div className="flex flex-wrap gap-2">
            {engineResult.outputs.map((out) => (
              <Button
                key={out.filename}
                variant="secondary"
                size="sm"
                onClick={() => triggerIndividualDownload(out)}
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="truncate max-w-[200px]">{out.filename}</span>
              </Button>
            ))}
          </div>
        </div>
      )}

      {engineResult.warnings.length > 0 && (
        <div className="mx-auto w-full max-w-[720px] rounded-[var(--radius-button)] border border-[var(--color-warning)]/30 bg-[#FFFBEB] p-3 text-xs text-[var(--color-body)] space-y-1">
          {engineResult.warnings.map((w) => (
            <p key={w} className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-warning)]" />
              <span>{w}</span>
            </p>
          ))}
        </div>
      )}
    </div>
  ) : undefined;

  const rightPanel = (
    <div className="space-y-4">
      <div className="hidden lg:grid grid-cols-1 gap-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-[var(--color-success)]">
            <Zap className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold text-[var(--color-heading)]">
              Fast &amp; Secure
            </p>
            <p className="text-[11px] text-[var(--color-muted)]">
              Process files in seconds with local browser execution.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary-light)] text-[var(--color-primary)]">
            <Shield className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold text-[var(--color-heading)]">
              Privacy First
            </p>
            <p className="text-[11px] text-[var(--color-muted)]">
              Files are processed directly in your browser.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary-light)] text-[var(--color-primary)]">
            <Layers className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold text-[var(--color-heading)]">
              Batch Ready
            </p>
            <p className="text-[11px] text-[var(--color-muted)]">
              Up to {Math.min(tool.limits.maxFiles, deviceLimits.maxFilesPerBatch)}{" "}
              {tool.limits.maxFiles === 1 ? "file" : "files"} per job, max{" "}
              {formatDecimalBytes(
                Math.min(
                  tool.limits.maxFileSizeBytes,
                  deviceLimits.maxPdfFileSizeBytes
                )
              )}{" "}
              each.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-[var(--color-success)]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold text-[var(--color-heading)]">
              No File Storage
            </p>
            <p className="text-[11px] text-[var(--color-muted)]">
              Your documents are never uploaded or stored on a server.
            </p>
          </div>
        </div>
      </div>

      {/* Settings & Action Card */}
      <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Settings
            className="h-4 w-4 text-[var(--color-primary)]"
            aria-hidden="true"
          />
          <h2 className="text-base font-bold text-[var(--color-heading)]">
            {tool.name} Settings
          </h2>
        </div>

        {toolId === "compress-pdf" && (
          <CompressPdfPanel
            value={compressState}
            onChange={setCompressState}
            fileCount={files.length}
            files={files}
            perFileOverrides={compressPerFile}
            onPerFileOverrideChange={(fid, patch) =>
              setCompressPerFile((prev) => ({
                ...prev,
                [fid]: { ...prev[fid], ...patch },
              }))
            }
          />
        )}

        {toolId === "protect-pdf" && (
          <ProtectPdfPanel
            value={protectState}
            onChange={setProtectState}
            isAlreadyEncrypted={isPrimaryEncrypted}
          />
        )}

        {toolId === "unlock-pdf" && (
          <UnlockPdfPanel
            value={unlockState}
            onChange={setUnlockState}
            encryptionInfo={primaryEncInfo}
            attemptsUsed={passwordAttempts}
          />
        )}

        {toolId === "merge-pdf" && files.length > 0 && (
          <details className="rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] p-3 text-xs">
            <summary className="cursor-pointer font-semibold text-[var(--color-heading)]">
              Page ranges per file (optional)
            </summary>
            <div className="mt-3 space-y-2.5 max-h-48 overflow-y-auto pr-1">
              {files.map((f, idx) => (
                <div key={f.id} className="space-y-1">
                  <label
                    htmlFor={`merge-range-${f.id}`}
                    className="block truncate font-medium text-[var(--color-body)]"
                  >
                    {idx + 1}. {f.name}
                  </label>
                  <input
                    id={`merge-range-${f.id}`}
                    type="text"
                    autoComplete="off"
                    placeholder="All pages (e.g. 1-3, 5)"
                    value={perFileRanges[f.id] ?? ""}
                    onChange={(e) =>
                      setPerFileRanges((prev) => ({
                        ...prev,
                        [f.id]: e.target.value,
                      }))
                    }
                    className="h-8 w-full rounded border border-[var(--color-input-border)] bg-[var(--color-surface)] px-2 text-xs text-[var(--color-heading)] focus:border-[var(--color-primary)] focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </details>
        )}

        {toolId === "split-pdf" && (
          <div className="space-y-3">
            <select
              aria-label="Split mode"
              value={splitMode}
              onChange={(e) => setSplitMode(e.target.value as SplitMode)}
              className="h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-input-border)] bg-[var(--color-surface)] px-3 text-sm"
            >
              <option value="custom-ranges">Custom Page Ranges</option>
              <option value="every-n-pages">Split Every N Pages</option>
              <option value="every-page">Extract Every Page</option>
              <option value="selected-pages">Selected Pages</option>
            </select>
            {splitMode === "custom-ranges" && (
              <PDFPageRangeInput value={rangesText} onChange={setRangesText} />
            )}
            {splitMode === "every-n-pages" && (
              <input
                type="number"
                aria-label="Pages per split"
                min={1}
                max={200}
                value={everyN}
                onChange={(e) => setEveryN(Number(e.target.value))}
                className="h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-input-border)] px-3 text-sm"
              />
            )}
          </div>
        )}

        {toolId === "rotate-pdf" && (
          <div className="grid grid-cols-3 gap-2">
            <Button
              variant={rotateAngle === 90 ? "primary" : "secondary"}
              size="sm"
              onClick={() => setRotateAngle(90)}
            >
              <RotateCw className="h-3.5 w-3.5" aria-hidden="true" /> 90° CW
            </Button>
            <Button
              variant={rotateAngle === -90 ? "primary" : "secondary"}
              size="sm"
              onClick={() => setRotateAngle(-90)}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> 90° CCW
            </Button>
            <Button
              variant={rotateAngle === 180 ? "primary" : "secondary"}
              size="sm"
              onClick={() => setRotateAngle(180)}
            >
              180°
            </Button>
          </div>
        )}

        {toolId === "extract-pdf-pages" && (
          <select
            aria-label="Extraction mode"
            value={extractMode}
            onChange={(e) =>
              setExtractMode(e.target.value as "single-pdf" | "separate-pdfs")
            }
            className="h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-input-border)] bg-[var(--color-surface)] px-3 text-sm"
          >
            <option value="single-pdf">Merge selected into one PDF</option>
            <option value="separate-pdfs">Separate PDF per page (ZIP)</option>
          </select>
        )}

        {toolId === "add-page-numbers" && (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-semibold mb-1">Start #</label>
                <input
                  type="number"
                  min={1}
                  value={numStart}
                  onChange={(e) => setNumStart(Number(e.target.value))}
                  className="h-9 w-full rounded border border-[var(--color-input-border)] px-2"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Font Size</label>
                <input
                  type="number"
                  min={6}
                  max={72}
                  value={numSize}
                  onChange={(e) => setNumSize(Number(e.target.value))}
                  className="h-9 w-full rounded border border-[var(--color-input-border)] px-2"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-semibold mb-1">From Page</label>
                <input
                  type="number"
                  min={1}
                  max={Math.max(1, effectivePrimaryPageCount)}
                  value={numFromPage}
                  onChange={(e) => setNumFromPage(Number(e.target.value))}
                  className="h-9 w-full rounded border border-[var(--color-input-border)] px-2"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">To Page</label>
                <input
                  type="number"
                  min={1}
                  max={Math.max(1, effectivePrimaryPageCount)}
                  value={numToPage ?? (effectivePrimaryPageCount || 1)}
                  onChange={(e) => setNumToPage(Number(e.target.value))}
                  className="h-9 w-full rounded border border-[var(--color-input-border)] px-2"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select
                aria-label="Font family"
                value={numFont}
                onChange={(e) =>
                  setNumFont(
                    e.target.value as "Helvetica" | "TimesRoman" | "Courier"
                  )
                }
                className="h-9 w-full rounded border border-[var(--color-input-border)] px-2"
              >
                <option value="Helvetica">Helvetica</option>
                <option value="TimesRoman">Times Roman</option>
                <option value="Courier">Courier</option>
              </select>
              <div className="flex items-center gap-2 rounded border border-[var(--color-input-border)] px-2 h-9">
                <label htmlFor="num-color" className="font-semibold shrink-0">
                  Color
                </label>
                <input
                  id="num-color"
                  type="color"
                  value={numColor}
                  onChange={(e) => setNumColor(e.target.value)}
                  className="h-6 w-full cursor-pointer border-0 bg-transparent"
                />
              </div>
            </div>
            <select
              aria-label="Number format"
              value={numFormat}
              onChange={(e) => setNumFormat(e.target.value as PageNumberFormat)}
              className="h-9 w-full rounded border border-[var(--color-input-border)] px-2"
            >
              <option value="n">1, 2, 3</option>
              <option value="page-n">Page 1</option>
              <option value="page-n-of-total">Page 1 of 10</option>
              <option value="n-slash-total">1 / 10</option>
            </select>
            <select
              aria-label="Position"
              value={numPos}
              onChange={(e) =>
                setNumPos(e.target.value as PageNumberPosition)
              }
              className="h-9 w-full rounded border border-[var(--color-input-border)] px-2"
            >
              <option value="bottom-center">Bottom Center</option>
              <option value="bottom-right">Bottom Right</option>
              <option value="bottom-left">Bottom Left</option>
              <option value="top-center">Top Center</option>
              <option value="top-right">Top Right</option>
              <option value="top-left">Top Left</option>
            </select>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-semibold mb-1">Margin X (pt)</label>
                <input
                  type="number"
                  min={0}
                  max={144}
                  value={numMarginX}
                  onChange={(e) => setNumMarginX(Number(e.target.value))}
                  className="h-9 w-full rounded border border-[var(--color-input-border)] px-2"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Margin Y (pt)</label>
                <input
                  type="number"
                  min={0}
                  max={144}
                  value={numMarginY}
                  onChange={(e) => setNumMarginY(Number(e.target.value))}
                  className="h-9 w-full rounded border border-[var(--color-input-border)] px-2"
                />
              </div>
            </div>
          </div>
        )}

        {(toolId === "jpg-to-pdf" || toolId === "png-to-pdf") && (
          <div className="space-y-3 text-xs">
            <select
              aria-label="Page size"
              value={imgPageSize}
              onChange={(e) =>
                setImgPageSize(e.target.value as ImagesToPdfSettings["pageSize"])
              }
              className="h-9 w-full rounded border border-[var(--color-input-border)] px-2"
            >
              <option value="A4">A4</option>
              <option value="Letter">Letter</option>
              <option value="Legal">Legal</option>
              <option value="A3">A3</option>
              <option value="A5">A5</option>
              <option value="Fit">Fit to Image</option>
            </select>
            <select
              aria-label="Orientation"
              value={imgOrientation}
              onChange={(e) =>
                setImgOrientation(
                  e.target.value as ImagesToPdfSettings["orientation"]
                )
              }
              className="h-9 w-full rounded border border-[var(--color-input-border)] px-2"
            >
              <option value="auto">Auto Orientation</option>
              <option value="portrait">Portrait</option>
              <option value="landscape">Landscape</option>
            </select>
            <select
              aria-label="Margin"
              value={imgMargin}
              onChange={(e) =>
                setImgMargin(
                  e.target.value as ImagesToPdfSettings["marginPreset"]
                )
              }
              className="h-9 w-full rounded border border-[var(--color-input-border)] px-2"
            >
              <option value="none">No Margin</option>
              <option value="small">Small Margin</option>
              <option value="medium">Medium Margin</option>
              <option value="large">Large Margin</option>
            </select>
            <select
              aria-label="Image fit mode"
              value={imgFitMode}
              onChange={(e) =>
                setImgFitMode(e.target.value as ImagesToPdfSettings["fitMode"])
              }
              className="h-9 w-full rounded border border-[var(--color-input-border)] px-2"
            >
              <option value="contain">Contain (Preserve Aspect Ratio)</option>
              <option value="cover">Cover Page Area</option>
              <option value="actual">Actual Image Size</option>
            </select>
            {toolId === "png-to-pdf" && (
              <div className="flex items-center justify-between rounded border border-[var(--color-input-border)] px-2.5 h-9">
                <label htmlFor="png-bg-color" className="font-semibold">
                  Page Background
                </label>
                <input
                  id="png-bg-color"
                  type="color"
                  value={imgBgColor}
                  onChange={(e) => setImgBgColor(e.target.value)}
                  className="h-6 w-12 cursor-pointer border-0 bg-transparent"
                />
              </div>
            )}
          </div>
        )}

        {(toolId === "pdf-to-jpg" || toolId === "pdf-to-png") && (
          <div className="space-y-3 text-xs">
            <select
              aria-label="Render DPI"
              value={dpi}
              onChange={(e) => setDpi(Number(e.target.value) as PdfRenderDpi)}
              className="h-9 w-full rounded border border-[var(--color-input-border)] px-2"
            >
              <option value={72}>72 DPI</option>
              <option value={96}>96 DPI</option>
              <option value={150}>150 DPI (Default)</option>
              <option value={200}>200 DPI</option>
              <option value={300}>300 DPI</option>
            </select>
            {toolId === "pdf-to-jpg" && (
              <>
                <div>
                  <label className="block font-semibold mb-1">
                    JPG Quality ({jpgQuality}%)
                  </label>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    value={jpgQuality}
                    onChange={(e) => setJpgQuality(Number(e.target.value))}
                    className="w-full accent-[var(--color-primary)]"
                  />
                </div>
                <div className="flex items-center justify-between rounded border border-[var(--color-input-border)] px-2.5 h-9">
                  <label htmlFor="jpg-bg-color" className="font-semibold">
                    Background Fill
                  </label>
                  <input
                    id="jpg-bg-color"
                    type="color"
                    value={renderBgColor}
                    onChange={(e) => setRenderBgColor(e.target.value)}
                    className="h-6 w-12 cursor-pointer border-0 bg-transparent"
                  />
                </div>
              </>
            )}
            {toolId === "pdf-to-png" && (
              <label className="flex items-center gap-2 cursor-pointer min-h-[32px]">
                <input
                  type="checkbox"
                  checked={pngTransparent}
                  onChange={(e) => setPngTransparent(e.target.checked)}
                  className="accent-[var(--color-primary)]"
                />
                <span>Preserve transparent page background</span>
              </label>
            )}
            <PDFPageRangeInput
              value={renderRangesText}
              onChange={setRenderRangesText}
              placeholder="All pages (or e.g. 1-3)"
            />
          </div>
        )}

        {/* Optional re-protection when an encrypted input PDF was unlocked */}
        {hasUnlockedInput &&
          toolId !== "protect-pdf" &&
          toolId !== "unlock-pdf" &&
          toolId !== "pdf-to-jpg" &&
          toolId !== "pdf-to-png" && (
            <div className="rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] p-3 space-y-2 text-xs">
              <label className="flex items-center gap-2 font-semibold text-[var(--color-heading)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={reprotectEnabled}
                  onChange={(e) => setReprotectEnabled(e.target.checked)}
                  className="accent-[var(--color-primary)]"
                />
                <Lock className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                <span>Re-protect output PDF with AES-256 password</span>
              </label>
              {reprotectEnabled && (
                <input
                  type="password"
                  autoComplete="new-password"
                  value={reprotectPassword}
                  onChange={(e) => setReprotectPassword(e.target.value)}
                  placeholder="Enter 12–64 char AES-256 password"
                  className="h-9 w-full rounded border border-[var(--color-input-border)] bg-[var(--color-surface)] px-2.5 text-xs"
                />
              )}
            </div>
          )}

        <OutputFilenameInput
          value={outputFilename}
          onChange={setOutputFilename}
          placeholder={`${tool.slug}-output`}
        />

        <div className="hidden lg:block">
          <Button
            variant="primary"
            className="w-full min-h-[44px]"
            disabled={!canRun}
            onClick={() => void handleRun()}
          >
            <span>{isRunning ? "Processing..." : `${tool.name} Now`}</span>
            {!isRunning && (
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );

  const totalBytes = files.reduce((s, f) => s + f.sizeBytes, 0);

  const mobileActionBar =
    files.length > 0 && !isRunning && !processingResult ? (
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 text-xs text-[var(--color-muted)]">
          <p className="font-semibold text-[var(--color-heading)] truncate">
            {files.length} {files.length === 1 ? "file" : "files"}
          </p>
          <p>{formatDecimalBytes(totalBytes)}</p>
        </div>

        <Button
          variant="primary"
          className="flex-1 max-w-xs min-h-[48px]"
          disabled={!canRun}
          onClick={() => void handleRun()}
        >
          {tool.name}
        </Button>
      </div>
    ) : undefined;

  const bottomSection = (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <div className="flex items-center gap-2">
          <BookOpen
            className="h-4 w-4 text-[var(--color-primary)]"
            aria-hidden="true"
          />
          <h2 className="text-sm font-bold text-[var(--color-heading)]">
            How to {tool.name}
          </h2>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            {
              step: 1,
              title: "Select Files",
              desc: `Drop or browse your ${tool.inputFormats
                .map((f) => f.toUpperCase())
                .join("/")} files.`,
            },
            {
              step: 2,
              title: "Configure Options",
              desc: "Arrange order or adjust output settings.",
            },
            {
              step: 3,
              title: "Process & Download",
              desc: `Click ${tool.name} Now and download instantly.`,
            },
          ].map((item) => (
            <div
              key={item.step}
              className="flex sm:flex-col items-start gap-2.5 sm:text-center sm:items-center"
            >
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary)] text-xs font-bold text-white">
                {item.step}
              </span>
              <div>
                <p className="text-xs font-semibold text-[var(--color-heading)]">
                  {item.title}
                </p>
                <p className="mt-0.5 text-[11px] text-[var(--color-muted)]">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <div className="flex items-center gap-2">
          <ShieldCheck
            className="h-4 w-4 text-[var(--color-primary)]"
            aria-hidden="true"
          />
          <h2 className="text-sm font-bold text-[var(--color-heading)]">
            Key Benefits
          </h2>
        </div>
        <ul className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs text-[var(--color-body)]">
          {[
            "Runs 100% locally in your browser",
            "Preserves original document layout",
            "AES-256 & WebAssembly support",
            "Free, no login, no server storage",
          ].map((benefit) => (
            <li key={benefit} className="flex items-center gap-2">
              <Check
                className="h-4 w-4 shrink-0 text-[var(--color-success)]"
                aria-hidden="true"
              />
              <span>{benefit}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );

  return (
    <SecurityErrorBoundary>
      <WorkspaceLayout
        toolName={tool.name}
        toolSlug={tool.slug}
        toolDescription={tool.description}
        categoryLabel={tool.category === "image" ? "Image Tool" : "PDF Tool"}
        statusArea={statusArea}
        leftPanel={leftPanel}
        rightPanel={rightPanel}
        bottomSection={bottomSection}
        mobileActionBar={mobileActionBar}
      />
      <ProcessingCancellationDialog
        open={showCancelDialog}
        onContinue={() => setShowCancelDialog(false)}
        onConfirmCancel={handleConfirmCancel}
      />
      <PDFPasswordDialog
        open={lifecycle === "PASSWORD_REQUIRED"}
        filename={pendingPasswordFile?.name}
        attemptsUsed={passwordAttempts}
        errorMessage={passwordError}
        isVerifying={isVerifyingPassword}
        onSubmit={submitPasswordAttempt}
        onCancel={cancelProcessing}
      />
    </SecurityErrorBoundary>
  );
}
