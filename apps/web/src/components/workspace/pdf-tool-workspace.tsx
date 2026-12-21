"use client";

import * as React from "react";
import {
  AlertTriangle,
  ArrowRight,
  Download,
  Lock,
  RotateCcw,
  RotateCw,
  Settings,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import {
  DECIMAL_MB,
  DEVICE_PROCESSING_LIMITS,
  DOWNLOAD_AD_CONFIG,
  PROTECT_PDF_PASSWORD_POLICY,
  formatDecimalBytes,
} from "@pdftoolkit/config";
import { triggerBrowserDownload } from "@pdftoolkit/download-manager";
import { getToolById } from "@pdftoolkit/tool-registry";
import type { ProcessingErrorInfo, ProcessingResult } from "@pdftoolkit/types";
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
import { getPdfToolInputLimits } from "@/components/tools/pdf-tool-limits";
import { PDF_TOOL_COPY } from "@/components/tools/pdf-tool-copy";
import { WorkspaceLayout } from "@/components/workspace/workspace-layout";
import {
  FileDropzone,
  FileList,
  ReorderableFileList,
} from "@/components/workspace/file-picker";
import { ProcessingProgressCard } from "@/components/processing/processing-progress-card";
import { ProcessingCancellationDialog } from "@/components/processing/processing-cancel-dialog";
import { ProcessingNotice } from "@/components/processing/processing-notice";
import { ProcessingErrorCard } from "@/components/processing/processing-error-card";
import { DownloadAdControllerView } from "@/components/ads/download-ad-controller";
import {
  TOOL_PROCESSING_HEADINGS,
  buildProcessingStages,
} from "@/lib/processing/processing-state-machine";
import {
  formatProcessingError,
  publicProcessingWarnings,
  validateCompressionTarget,
  validatePageRangeInput,
} from "@/lib/processing/error-messages";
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

function subscribeDeviceSize(onChange: () => void) {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}

const getServerDeviceLimits = () => DEVICE_PROCESSING_LIMITS.desktop;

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
  triggerBrowserDownload(
    new Uint8Array(file.bytes),
    file.filename,
    file.mimeType,
  );
}

export function PdfToolWorkspace({
  toolId,
  preset,
}: {
  toolId: PdfToolId;
  preset?: { target: number; unit: "kb" | "mb" };
}) {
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
    rejectedFiles,
    dismissRejectedFile,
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

  const deviceLimits = React.useSyncExternalStore(
    subscribeDeviceSize,
    detectClientDeviceLimits,
    getServerDeviceLimits,
  );
  const [isRunning, setIsRunning] = React.useState(false);
  const [runError, setRunError] = React.useState<ProcessingErrorInfo | null>(
    null,
  );
  const [previewFailedId, setPreviewFailedId] = React.useState<string | null>(
    null,
  );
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
    undefined,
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

  function resetPreset() {
    if (preset) {
      setCompressState(null);
      setCompressPerFile({});
    }
  }
  const locationSearch = React.useSyncExternalStore(
    React.useCallback(() => () => {}, []),
    () => window.location.search,
    () => "",
  );

  const compressState = React.useMemo<CompressPdfFormState>(() => {
    if (compressOverride) return compressOverride;
    if (toolId === "compress-pdf") {
      const parsed = preset ?? parseCompressTargetQuery(locationSearch);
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
  }, [compressOverride, toolId, locationSearch, preset]);

  // Protect & Unlock PDF + Re-protect encrypted outputs
  const [protectState, setProtectState] = React.useState<ProtectPdfFormState>(
    DEFAULT_PROTECT_PDF_STATE,
  );
  const [unlockState, setUnlockState] = React.useState<UnlockPdfFormState>(
    DEFAULT_UNLOCK_PDF_STATE,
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
  }, [
    setProtectState,
    setUnlockState,
    setReprotectPassword,
    setReprotectEnabled,
  ]);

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
    !firstValidatedUnlockedBytes,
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
        const count = firstValidatedPdf.pageCount;
        if (!count) throw new Error("Missing validated PDF page count");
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
        setPreviewFailedId(firstValidatedPdf.id);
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

  const inputLimits = getPdfToolInputLimits(tool, deviceLimits);
  const isMultiFile = tool.limits.maxFiles > 1;
  const selectedBytes = files.reduce((sum, file) => sum + file.sizeBytes, 0);
  const selectedPagesCount = files.reduce(
    (sum, file) => sum + (file.pageCount ?? 0),
    0,
  );
  const byteCap = isMultiFile
    ? inputLimits.maxBatchSizeBytes
    : inputLimits.maxFileSizeBytes;
  const actionLabel = PDF_TOOL_COPY[toolId]?.action ?? tool.name;
  const canConfigure = files.length > 0;
  const showFilePanels = !isRunning && !processingResult;

  const hasUnlockedInput = Object.keys(unlockedBytesByFileId).length > 0;
  const primaryEncInfo = files[0]
    ? encryptionInfoByFileId[files[0].id]
    : undefined;
  const isPrimaryEncrypted = Boolean(primaryEncInfo?.isEncrypted);

  const missingMergeFile = toolId === "merge-pdf" && files.length === 1;
  const canRun =
    securityLifecycle === "VALIDATED" &&
    files.length > 0 &&
    !missingMergeFile &&
    !isRunning;
  const settingsIssues: Record<string, string | null> = {};
  const pageCount = effectivePrimaryPageCount || files[0]?.pageCount || 0;
  // The filename input and engine both normalize unsafe characters, so they
  // should not reject a value the engine can safely sanitize.
  const filenameError: string | undefined = undefined;

  if (toolId === "merge-pdf") {
    for (const file of files) {
      settingsIssues[`merge-range-${file.id}`] = validatePageRangeInput(
        perFileRanges[file.id] ?? "",
        file.pageCount ?? 0,
        { allowEmpty: true },
      );
    }
  }
  if (toolId === "split-pdf") {
    if (splitMode === "custom-ranges")
      settingsIssues["pdf-page-range-input"] = validatePageRangeInput(
        rangesText,
        pageCount,
      );
    if (
      splitMode === "every-n-pages" &&
      (!Number.isInteger(everyN) || everyN < 1 || everyN > 200)
    ) {
      settingsIssues["split-every-n"] = "Enter a whole number from 1 to 200.";
    }
    if (splitMode === "selected-pages" && selectedPages.length === 0) {
      settingsIssues["page-selection-message"] =
        "Select at least one page in the preview.";
    }
  }
  if (toolId === "pdf-to-jpg" || toolId === "pdf-to-png") {
    settingsIssues["pdf-page-range-input"] = validatePageRangeInput(
      renderRangesText,
      pageCount,
      { allowEmpty: true },
    );
  }
  if (
    (toolId === "remove-pdf-pages" || toolId === "extract-pdf-pages") &&
    selectedPages.length === 0
  ) {
    settingsIssues["page-selection-message"] =
      toolId === "remove-pdf-pages"
        ? "Select the pages you want to remove."
        : "Select the pages you want to save.";
  }
  if (
    toolId === "remove-pdf-pages" &&
    pageCount > 0 &&
    selectedPages.length >= pageCount
  ) {
    settingsIssues["page-selection-message"] =
      "Keep at least one page. Deselect a page before continuing.";
  }
  if (toolId === "organize-pdf" && !organizeOps.length) {
    settingsIssues["page-selection-message"] =
      previewFailedId === files[0]?.id
        ? "The page list couldn’t load. Choose another copy of the PDF to organize it."
        : "Keep at least one page. Restore a page before continuing.";
  }
  if (toolId === "compress-pdf") {
    const globalError =
      compressState.mode === "custom-target-size"
        ? validateCompressionTarget(
            compressState.targetValue,
            compressState.targetUnit,
          )
        : null;
    settingsIssues["target-size-input"] = globalError;
    for (const file of files) {
      const override = compressPerFile[file.id];
      if (!override) continue;
      const settings = { ...compressState, ...override };
      if (settings.mode === "custom-target-size") {
        const error = validateCompressionTarget(
          settings.targetValue,
          settings.targetUnit,
        );
        if (error)
          settingsIssues["per-file-compression-message"] =
            `${file.name}: ${error}`;
      }
    }
  }
  if (toolId === "protect-pdf") {
    const { minLength, maxLength, maxUtf8Bytes } = PROTECT_PDF_PASSWORD_POLICY;
    if (primaryEncInfo?.requiresPassword && !protectState.existingPassword)
      settingsIssues["protect-existing-password"] =
        "Enter the PDF’s current password.";
    if (
      [...protectState.userPassword].length < minLength ||
      [...protectState.userPassword].length > maxLength
    ) {
      settingsIssues["protect-new-password"] =
        `Use a password with ${minLength} to ${maxLength} characters.`;
    } else if (
      new TextEncoder().encode(protectState.userPassword).length > maxUtf8Bytes
    ) {
      settingsIssues["protect-new-password"] =
        "Use fewer characters or choose a shorter password.";
    } else if (protectState.userPassword !== protectState.confirmPassword) {
      settingsIssues["protect-confirm-password"] =
        "Enter the same password in both fields.";
    }
  }
  if (toolId === "unlock-pdf" && isPrimaryEncrypted) {
    if (primaryEncInfo?.requiresPassword && !unlockState.password)
      settingsIssues["unlock-pdf-password"] =
        "Enter the PDF’s current password.";
    if (!unlockState.confirmAuthorized)
      settingsIssues["unlock-confirm-authorized"] =
        "Confirm that you have permission to unlock this PDF.";
  }
  if (reprotectEnabled) {
    const { minLength, maxLength, maxUtf8Bytes } = PROTECT_PDF_PASSWORD_POLICY;
    const length = [...reprotectPassword].length;
    if (
      length < minLength ||
      length > maxLength ||
      new TextEncoder().encode(reprotectPassword).length > maxUtf8Bytes
    ) {
      settingsIssues["reprotect-password"] =
        `Use ${minLength}–${maxLength} characters and at most ${maxUtf8Bytes} UTF-8 bytes.`;
    }
  }
  if (toolId === "add-page-numbers") {
    const numberFields = [
      [
        "num-start",
        numStart,
        1,
        Number.MAX_SAFE_INTEGER,
        "Enter a whole starting number of 1 or higher.",
      ],
      [
        "num-font-size",
        numSize,
        6,
        72,
        "Choose a font size between 6 and 72 points.",
      ],
      [
        "num-from-page",
        numFromPage,
        1,
        pageCount || Infinity,
        "Start from a page in the PDF.",
      ],
      [
        "num-to-page",
        numToPage ?? (pageCount || 1),
        1,
        pageCount || Infinity,
        "End on a page in the PDF.",
      ],
      [
        "num-margin-x",
        numMarginX,
        0,
        144,
        "Enter a side margin between 0 and 144 points.",
      ],
      [
        "num-margin-y",
        numMarginY,
        0,
        144,
        "Enter a top or bottom margin between 0 and 144 points.",
      ],
    ] as const;
    for (const [id, value, min, max, message] of numberFields) {
      if (
        !Number.isFinite(value) ||
        value < min ||
        value > max ||
        (["num-start", "num-from-page", "num-to-page"].includes(id) &&
          !Number.isInteger(value))
      ) {
        settingsIssues[id] = message;
      }
    }
    if (
      numToPage !== undefined &&
      numFromPage > numToPage &&
      !settingsIssues["num-to-page"]
    ) {
      settingsIssues["num-to-page"] =
        "Choose an end page on or after the starting page.";
    }
  }

  const firstIssue = Object.entries(settingsIssues).find(([, issue]) => issue);
  function issueAttributes(id: string) {
    const invalid = Boolean(settingsIssues[id]);
    return {
      "aria-invalid": invalid || undefined,
      "aria-describedby": invalid ? `${id}-error` : undefined,
    };
  }

  function inlineIssue(id: string) {
    const issue = settingsIssues[id];
    return (
      issue && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1 text-sm text-[#B91C1C] [overflow-wrap:anywhere]"
        >
          {issue}
        </p>
      )
    );
  }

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
    if (!canRun || activeJobIdRef.current) return;
    if (firstIssue) {
      const control = document.getElementById(firstIssue[0]);
      const details = control?.closest("details");
      if (details) details.open = true;
      control?.focus({ preventScroll: true });
      control?.scrollIntoView({ block: "center" });
      return;
    }
    setRunError(null);
    if (processingResult?.objectUrl && typeof URL !== "undefined") {
      URL.revokeObjectURL(processingResult.objectUrl);
    }
    // These values are created only after the user submits the form.
    // eslint-disable-next-line react-hooks/purity
    const startedAt = Date.now();
    // eslint-disable-next-line react-hooks/purity
    const randomSuffix = Math.random().toString(36).slice(2, 7);
    const jobId = `job-${startedAt}-${randomSuffix}`;
    const controller = new AbortController();
    activeJobIdRef.current = jobId;
    abortControllerRef.current = controller;

    const timeoutHandle = setTimeout(() => {
      controller.abort();
      if (activeJobIdRef.current === jobId) {
        activeJobIdRef.current = null;
        abortControllerRef.current = null;
        setRunError(formatProcessingError("PROCESSING_TIMEOUT"));
        setIsRunning(false);
      }
    }, deviceLimits.maxProcessingDurationSeconds * 1000);

    setIsRunning(true);
    setIsCancelling(false);
    setShowCancelDialog(false);
    setWasCancelled(false);
    setEngineResult(null);
    setProcessingResult(null);
    setProgress({ pct: null, stage: "Reading your files…" });

    try {
      const inputFiles = await Promise.all(
        files.map(async (f) => ({
          id: f.id,
          filename: f.name,
          bytes:
            unlockedBytesByFileId[f.id] ??
            new Uint8Array(await f.file.arrayBuffer()),
        })),
      );

      if (controller.signal.aborted || activeJobIdRef.current !== jobId) return;

      let settings: Record<string, unknown> = { outputFilename };
      if (toolId === "merge-pdf") {
        const cleanedRanges = Object.fromEntries(
          Object.entries(perFileRanges).filter(
            ([, val]) => val.trim().length > 0,
          ),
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
          outputFilename,
        );
        const perFileSettings = Object.fromEntries(
          Object.entries(compressPerFile).map(([fid, override]) => [
            fid,
            toPdfCompressionSettings({ ...compressState, ...override }),
          ]),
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
          backgroundColorHex: toolId === "png-to-pdf" ? imgBgColor : undefined,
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
        reprotectPassword: reprotectEnabled ? reprotectPassword : undefined,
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

      if (res.success) {
        // Report the selected file sizes even when validation removed attachments.
        res.originalTotalBytes = selectedBytes;
        for (const report of res.compressionReports ?? []) {
          const file = files.find((item) => item.id === report.fileId);
          if (!file) continue;
          report.originalBytes = file.sizeBytes;
          if (res.encryptionApplied && res.outputs[0]) {
            const index = files.indexOf(file);
            report.compressedBytes =
              res.outputs[index]?.bytes.length ?? report.compressedBytes;
            if (report.targetSizeBytes) {
              report.targetAchieved =
                report.compressedBytes <= report.targetSizeBytes;
              report.targetDifferenceBytes =
                report.compressedBytes - report.targetSizeBytes;
            }
          }
          report.savedBytes = file.sizeBytes - report.compressedBytes;
          report.reductionPercent = Number(
            ((100 * report.savedBytes) / file.sizeBytes).toFixed(1),
          );
        }
      }
      setEngineResult(res);

      // Clear short-lived password fields immediately after processing
      if (
        toolId === "protect-pdf" ||
        toolId === "unlock-pdf" ||
        reprotectEnabled
      ) {
        clearSensitivePasswords();
      }

      if (res.success) {
        const primaryTarget = res.zipBundle ?? res.outputs[0];
        const objectUrl = createResultObjectUrl(res);
        // eslint-disable-next-line react-hooks/purity
        const now = Date.now();
        const reductionPercent =
          res.originalTotalBytes > 0
            ? Math.round(
                ((res.originalTotalBytes - res.generatedTotalBytes) /
                  res.originalTotalBytes) *
                  1000,
              ) / 10
            : 0;

        const firstCompression = res.compressionReports?.[0];
        const targetSum =
          res.compressionReports?.every(
            (r) => typeof r.targetSizeBytes === "number",
          ) && res.compressionReports.length === 1
            ? firstCompression?.targetSizeBytes
            : undefined;
        const targetAchievedAll =
          res.compressionReports?.every(
            (r) => r.targetAchieved !== undefined,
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
            : (primaryTarget?.mimeType.split("/")[1] ?? "pdf"),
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
    } catch {
      if (activeJobIdRef.current === jobId && !controller.signal.aborted) {
        setRunError(formatProcessingError("SERVICE_UNAVAILABLE"));
      }
    } finally {
      clearTimeout(timeoutHandle);
      if (activeJobIdRef.current === jobId) {
        activeJobIdRef.current = null;
        abortControllerRef.current = null;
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
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p],
    );
  };

  const pendingPasswordFile = files.find((f) => f.id === pendingPasswordFileId);
  const rejectedFileNotices = rejectedFiles.length > 0 && (
    <section aria-label="Files that couldn’t be added" className="space-y-2">
      {rejectedFiles.map(({ id, name, issue }) => (
        <ProcessingNotice
          key={id}
          {...issue}
          details={[
            { label: "Selected file", value: name },
            ...(issue.details ?? []),
          ]}
        >
          <Button
            variant="secondary"
            className="min-h-11"
            aria-label={`Dismiss error for ${name}`}
            onClick={() => dismissRejectedFile(id)}
          >
            Dismiss
          </Button>
        </ProcessingNotice>
      ))}
    </section>
  );

  const filePicker = (
    <FileDropzone
      allowedFormats={tool.inputFormats}
      maxFileSizeBytes={inputLimits.maxFileSizeBytes}
      maxFiles={inputLimits.maxFiles}
      limitsText={inputLimits.text}
      multiple={isMultiFile}
      selectionHint={
        toolId === "merge-pdf" ? "Choose two or more PDF files." : undefined
      }
      hasFiles={files.length > 0}
      onFilesSelected={(fileList) => {
        setEngineResult(null);
        setProcessingResult(null);
        setRunError(null);
        addFiles(fileList, {
          ...inputLimits,
          allowedFormats: tool.inputFormats,
        });
      }}
    />
  );

  const leftPanel = (
    <>
      {files.length === 0 && filePicker}
      {rejectedFileNotices}
      {missingMergeFile && (
        <ProcessingNotice
          {...formatProcessingError("MINIMUM_FILES_REQUIRED")}
          severity="info"
        />
      )}
      {previewFailedId === files[0]?.id && previewFailedId && (
        <ProcessingNotice
          title="The page preview couldn’t load"
          message="Try choosing a fresh copy if you need to select individual pages."
          severity="warning"
        />
      )}

      {files.length > 0 && (
        <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[var(--color-heading)]">
              {toolId === "merge-pdf" ? "Arrange files" : "Selected files"} (
              {files.length})
            </h2>
            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--color-muted)]">
              <span role="status">
                {inputLimits.pageCap &&
                  files.every((file) => file.pageCount !== undefined) && (
                    <>
                      Pages {selectedPagesCount}/{inputLimits.pageCap} ·{" "}
                    </>
                  )}
                {selectedBytes < 0.01 * DECIMAL_MB
                  ? "<0.01"
                  : Number((selectedBytes / DECIMAL_MB).toFixed(2))}
                /{byteCap / DECIMAL_MB} MB
              </span>
              <button
                type="button"
                onClick={() => {
                  setEngineResult(null);
                  setProcessingResult(null);
                  clearSensitivePasswords();
                  resetPreset();
                  clearFiles();
                }}
                className="inline-flex items-center gap-1 rounded-[var(--radius-button)] border border-[#F5C2C2] bg-[#FFF5F5] px-2.5 min-h-11 text-xs font-medium text-[var(--color-primary-hover)] hover:bg-[var(--color-primary-light)] cursor-pointer"
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
                <span>Clear All</span>
              </button>
            </div>
          </div>

          <div className="lg:max-h-[calc(100vh-280px)] lg:overflow-y-auto">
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

      {files.length > 0 && isMultiFile && filePicker}

      {lifecycle === "VALIDATING" && (
        <FileValidationProgress state={securityLifecycle} />
      )}
      {securityLifecycle === "VALIDATED" && securityWarnings.length > 0 && (
        <SecurityInspectionPanel
          securityState={securityLifecycle}
          warnings={securityWarnings}
        />
      )}
      {lifecycle === "CLEANED_UP" && <CleanupStatus cleaned />}
      {error && <ProcessingErrorCard error={error} />}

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
                Array.from(
                  { length: effectivePrimaryPageCount },
                  (_, i) => i + 1,
                ),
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
                })),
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
  ) : runError ? (
    <ProcessingErrorCard
      error={runError}
      onRetry={() => void handleRun()}
      onSelectAnotherFile={() => {
        setRunError(null);
        resetPreset();
        clearFiles();
      }}
    />
  ) : wasCancelled ? (
    <ProcessingErrorCard
      error={formatProcessingError("PROCESSING_CANCELLED")}
      onRetry={() => {
        setWasCancelled(false);
        void handleRun();
      }}
      onSelectAnotherFile={() => {
        setWasCancelled(false);
        resetPreset();
        clearFiles();
      }}
    />
  ) : engineResult && !engineResult.success ? (
    <ProcessingErrorCard
      error={formatProcessingError(engineResult.errorCode)}
      onRetry={() => {
        setEngineResult(null);
        void handleRun();
      }}
      onChangeSettings={() => setEngineResult(null)}
      onSelectAnotherFile={() => {
        document
          .querySelector<HTMLInputElement>("main input[type=file]")
          ?.click();
      }}
    />
  ) : processingResult && engineResult ? (
    <div className="space-y-4">
      <DownloadAdControllerView
        result={processingResult}
        shareSource={engineResult?.zipBundle ?? engineResult?.outputs[0]}
        adEligible={tool.adEligible}
        onDownloaded={() => {}}
        onProcessAnother={() => {
          setEngineResult(null);
          setProcessingResult(null);
          clearSensitivePasswords();
          setOutputFilename("");
          setPerFileRanges({});
          resetPreset();
          clearFiles();
        }}
        onCleanup={() => {
          setEngineResult(null);
          setProcessingResult(null);
          clearSensitivePasswords();
          resetPreset();
          cleanup();
        }}
        onChangeSettings={() => {
          setEngineResult(null);
          setProcessingResult(null);
          setRunError(null);
        }}
      />

      {rejectedFileNotices}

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
          {publicProcessingWarnings(engineResult.warnings).map((w) => (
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
      {/* Settings & Action Card */}
      <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Settings
            className="h-4 w-4 text-[var(--color-primary)]"
            aria-hidden="true"
          />
          <h2 className="text-base font-bold text-[var(--color-heading)]">
            {toolId === "merge-pdf" ? "Name and pages" : "Settings"}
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
            isAlreadyEncrypted={Boolean(primaryEncInfo?.requiresPassword)}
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
                    {...issueAttributes(`merge-range-${f.id}`)}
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
                  {inlineIssue(`merge-range-${f.id}`)}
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
              <PDFPageRangeInput
                id="pdf-page-range-input"
                value={rangesText}
                onChange={setRangesText}
                totalPages={pageCount}
                error={settingsIssues["pdf-page-range-input"]}
              />
            )}
            {splitMode === "every-n-pages" && (
              <input
                type="number"
                aria-label="Pages per split"
                id="split-every-n"
                {...issueAttributes("split-every-n")}
                min={1}
                max={200}
                value={everyN}
                onChange={(e) => setEveryN(Number(e.target.value))}
                className="h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-input-border)] px-3 text-sm"
              />
            )}
            {inlineIssue("split-every-n")}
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
                <label htmlFor="num-start" className="mb-1 block font-semibold">
                  Starting number
                </label>
                <input
                  id="num-start"
                  {...issueAttributes("num-start")}
                  type="number"
                  min={1}
                  value={numStart}
                  onChange={(e) => setNumStart(Number(e.target.value))}
                  className="h-9 w-full rounded border border-[var(--color-input-border)] px-2"
                />
                {inlineIssue("num-start")}
              </div>
              <div>
                <label
                  htmlFor="num-font-size"
                  className="mb-1 block font-semibold"
                >
                  Font size
                </label>
                <input
                  id="num-font-size"
                  {...issueAttributes("num-font-size")}
                  type="number"
                  min={6}
                  max={72}
                  value={numSize}
                  onChange={(e) => setNumSize(Number(e.target.value))}
                  className="h-9 w-full rounded border border-[var(--color-input-border)] px-2"
                />
                {inlineIssue("num-font-size")}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label
                  htmlFor="num-from-page"
                  className="mb-1 block font-semibold"
                >
                  From page
                </label>
                <input
                  id="num-from-page"
                  {...issueAttributes("num-from-page")}
                  type="number"
                  min={1}
                  max={Math.max(1, effectivePrimaryPageCount)}
                  value={numFromPage}
                  onChange={(e) => setNumFromPage(Number(e.target.value))}
                  className="h-9 w-full rounded border border-[var(--color-input-border)] px-2"
                />
                {inlineIssue("num-from-page")}
              </div>
              <div>
                <label
                  htmlFor="num-to-page"
                  className="mb-1 block font-semibold"
                >
                  To page
                </label>
                <input
                  id="num-to-page"
                  {...issueAttributes("num-to-page")}
                  type="number"
                  min={1}
                  max={Math.max(1, effectivePrimaryPageCount)}
                  value={numToPage ?? (effectivePrimaryPageCount || 1)}
                  onChange={(e) => setNumToPage(Number(e.target.value))}
                  className="h-9 w-full rounded border border-[var(--color-input-border)] px-2"
                />
                {inlineIssue("num-to-page")}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select
                aria-label="Font family"
                value={numFont}
                onChange={(e) =>
                  setNumFont(
                    e.target.value as "Helvetica" | "TimesRoman" | "Courier",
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
              onChange={(e) => setNumPos(e.target.value as PageNumberPosition)}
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
                <label
                  htmlFor="num-margin-x"
                  className="mb-1 block font-semibold"
                >
                  Side margin (pt)
                </label>
                <input
                  id="num-margin-x"
                  {...issueAttributes("num-margin-x")}
                  type="number"
                  min={0}
                  max={144}
                  value={numMarginX}
                  onChange={(e) => setNumMarginX(Number(e.target.value))}
                  className="h-9 w-full rounded border border-[var(--color-input-border)] px-2"
                />
                {inlineIssue("num-margin-x")}
              </div>
              <div>
                <label
                  htmlFor="num-margin-y"
                  className="mb-1 block font-semibold"
                >
                  Top or bottom margin (pt)
                </label>
                <input
                  id="num-margin-y"
                  {...issueAttributes("num-margin-y")}
                  type="number"
                  min={0}
                  max={144}
                  value={numMarginY}
                  onChange={(e) => setNumMarginY(Number(e.target.value))}
                  className="h-9 w-full rounded border border-[var(--color-input-border)] px-2"
                />
                {inlineIssue("num-margin-y")}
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
                setImgPageSize(
                  e.target.value as ImagesToPdfSettings["pageSize"],
                )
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
                  e.target.value as ImagesToPdfSettings["orientation"],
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
                  e.target.value as ImagesToPdfSettings["marginPreset"],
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
                  <label
                    htmlFor="jpg-quality"
                    className="mb-1 block font-semibold"
                  >
                    JPG quality ({jpgQuality}%)
                  </label>
                  <input
                    id="jpg-quality"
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
              id="pdf-page-range-input"
              value={renderRangesText}
              totalPages={pageCount}
              error={settingsIssues["pdf-page-range-input"]}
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
                  id="reprotect-password"
                  {...issueAttributes("reprotect-password")}
                  type="password"
                  autoComplete="new-password"
                  value={reprotectPassword}
                  onChange={(e) => setReprotectPassword(e.target.value)}
                  placeholder="Enter an 8–64 character password"
                  className="h-9 w-full rounded border border-[var(--color-input-border)] bg-[var(--color-surface)] px-2.5 text-xs"
                />
              )}
            </div>
          )}

        {inlineIssue("reprotect-password")}
        {["page-selection-message", "per-file-compression-message"].map(
          (id) =>
            settingsIssues[id] && (
              <p
                key={id}
                id={id}
                tabIndex={-1}
                role="alert"
                className="text-sm text-[#B91C1C] [overflow-wrap:anywhere]"
              >
                {settingsIssues[id]}
              </p>
            ),
        )}
        <OutputFilenameInput
          value={outputFilename}
          error={filenameError}
          onChange={setOutputFilename}
          placeholder={`${tool.slug}-output`}
        />

        <div className="hidden lg:block">
          <Button
            variant="primary"
            className="min-h-11 w-full bg-[var(--color-action)]"
            disabled={!canRun}
            onClick={() => void handleRun()}
          >
            <span>{actionLabel}</span>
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
          className="min-h-12 max-w-xs flex-1 bg-[var(--color-action)]"
          disabled={!canRun}
          onClick={() => void handleRun()}
        >
          {actionLabel}
        </Button>
      </div>
    ) : undefined;

  return (
    <SecurityErrorBoundary>
      <WorkspaceLayout
        embedded={Boolean(preset)}
        toolName={tool.name}
        toolSlug={tool.slug}
        statusArea={statusArea}
        focusStatus={
          processingResult?.jobId ?? (isRunning ? "processing" : undefined)
        }
        leftPanel={showFilePanels ? leftPanel : null}
        rightPanel={showFilePanels && canConfigure ? rightPanel : null}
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
        onCancel={() => {
          if (pendingPasswordFileId) removeFile(pendingPasswordFileId);
        }}
      />
    </SecurityErrorBoundary>
  );
}
