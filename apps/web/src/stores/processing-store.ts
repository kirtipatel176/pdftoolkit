"use client";

import { create } from "zustand";
import {
  DEVICE_PROCESSING_LIMITS,
  GLOBAL_PROCESSING_LIMITS,
  SECURITY_LIMITS,
  VALIDATION_MESSAGES,
  formatDecimalBytes,
  resolveCapabilityLimits,
  validateBasicFile,
} from "@pdftoolkit/config";
import {
  PasswordAttemptManager,
  SecurityValidationPipeline,
} from "@pdftoolkit/security-engine";
import { TemporaryResourceManager } from "@pdftoolkit/cleanup-manager";
import type {
  DeviceProcessingLimits,
  PDFEncryptionInfo,
  ProcessingErrorCode,
  ProcessingErrorInfo,
  ProcessingLifecycleState,
  ProcessingResult,
  SecurityLifecycleState,
  SupportedFormat,
  WorkspaceFile,
} from "@pdftoolkit/types";
import { formatProcessingError } from "@/lib/processing/error-messages";
import { executePdfJobInWorker } from "@/lib/pdf-worker-client";

const resourceCleanup = new TemporaryResourceManager();
const passwordAttemptManager = new PasswordAttemptManager();
let selectionVersion = 0;

export function detectClientDeviceLimits(): DeviceProcessingLimits {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return DEVICE_PROCESSING_LIMITS.desktop;
  }
  const nav = navigator as Navigator & { deviceMemory?: number };
  const coarsePointer =
    typeof window.matchMedia === "function"
      ? window.matchMedia("(pointer: coarse)").matches
      : false;
  return resolveCapabilityLimits({
    hardwareConcurrency: nav.hardwareConcurrency ?? 4,
    deviceMemoryGb: nav.deviceMemory ?? 4,
    viewportWidth: window.innerWidth || 1280,
    coarsePointer,
  });
}

interface RejectedFile {
  id: string;
  name: string;
  issue: ProcessingErrorInfo;
}

function selectionStatus(
  files: readonly WorkspaceFile[],
  toolId: string | null,
  encryption: Record<string, PDFEncryptionInfo>,
  unlocked: Record<string, Uint8Array>,
) {
  const pending = toolId === "unlock-pdf" || toolId === "protect-pdf"
    ? undefined
    : files.find((file) => encryption[file.id]?.requiresPassword && !unlocked[file.id]);
  return {
    pendingPasswordFileId: pending?.id ?? null,
    lifecycle: pending ? "PASSWORD_REQUIRED" : files.length ? "READY" : "IDLE",
    securityLifecycle: pending ? "PASSWORD_REQUIRED" : files.length ? "VALIDATED" : "IDLE",
  } as const;
}

interface ProcessingStoreState {
  toolId: string | null;
  activeJobId: string | null;
  lifecycle: ProcessingLifecycleState;
  securityLifecycle: SecurityLifecycleState;
  securityWarnings: string[];
  files: WorkspaceFile[];
  rejectedFiles: RejectedFile[];
  unlockedBytesByFileId: Record<string, Uint8Array>;
  encryptionInfoByFileId: Record<string, PDFEncryptionInfo>;
  pendingPasswordFileId: string | null;
  passwordCooldownUntilMs: number | null;
  stageLabel: string;
  progressPercent: number | null;
  error: ProcessingErrorInfo | null;
  result: ProcessingResult | null;
  passwordAttempts: number;
  passwordError: string | null;
  isVerifyingPassword: boolean;
  abortController: AbortController | null;

  initializeTool: (toolId: string) => void;
  addFiles: (
    rawFiles: FileList | File[],
    limits: {
      allowedFormats: readonly SupportedFormat[];
      maxFileSizeBytes: number;
      maxBatchSizeBytes: number;
      maxFiles: number;
    }
  ) => void;
  removeFile: (fileId: string) => void;
  dismissRejectedFile: (fileId: string) => void;
  reorderFiles: (fromIndex: number, toIndex: number) => void;
  clearFiles: () => void;
  setError: (code: ProcessingErrorCode, customMessage?: string) => void;
  requestPassword: () => void;
  submitPasswordAttempt: (password: string) => Promise<boolean>;
  cancelProcessing: () => void;
  startDevPreviewProcessing: (outputFilename: string, outputFormat: string) => void;
  triggerProductionProcessing: () => void;
  markDownloaded: () => void;
  cleanup: () => void;
}

export const useProcessingStore = create<ProcessingStoreState>((set, get) => ({
  toolId: null,
  activeJobId: null,
  lifecycle: "IDLE",
  securityLifecycle: "IDLE",
  securityWarnings: [],
  files: [],
  rejectedFiles: [],
  unlockedBytesByFileId: {},
  encryptionInfoByFileId: {},
  pendingPasswordFileId: null,
  passwordCooldownUntilMs: null,
  stageLabel: "",
  progressPercent: null,
  error: null,
  result: null,
  passwordAttempts: 0,
  passwordError: null,
  isVerifyingPassword: false,
  abortController: null,

  initializeTool: (toolId) => {
    selectionVersion++;
    const prev = get().result?.objectUrl;
    if (prev && typeof URL !== "undefined") {
      URL.revokeObjectURL(prev);
    }
    set({
      toolId,
      activeJobId: null,
      lifecycle: "IDLE",
      securityLifecycle: "IDLE",
      securityWarnings: [],
      files: [],
      rejectedFiles: [],
      unlockedBytesByFileId: {},
      encryptionInfoByFileId: {},
      pendingPasswordFileId: null,
      passwordCooldownUntilMs: null,
      stageLabel: "",
      progressPercent: null,
      error: null,
      result: null,
      passwordAttempts: 0,
      passwordError: null,
      isVerifyingPassword: false,
      abortController: null,
    });
  },

  addFiles: (rawFiles, limits) => {
    const incoming = Array.from(rawFiles);
    if (incoming.length === 0 || get().lifecycle === "VALIDATING" || get().pendingPasswordFileId) return;

    const version = ++selectionVersion;
    const deviceLimits = detectClientDeviceLimits();
    set({ lifecycle: "VALIDATING", securityLifecycle: "STRUCTURAL_VALIDATION", error: null });
    const batchId = Math.random().toString(36).slice(2);
    const filesToCheck = incoming.map((file, index) => ({
      file,
      id: `${batchId}-${index}`,
      name: file.name.slice(0, GLOBAL_PROCESSING_LIMITS.maxFilenameLength),
    }));

    void Promise.allSettled(filesToCheck.map(async ({ file, id, name }) => {
      const basic = validateBasicFile(
        { name: file.name, sizeBytes: file.size, declaredMimeType: file.type },
        limits,
      );
      const item: WorkspaceFile = {
        id, file, name, sizeBytes: file.size, declaredMimeType: file.type,
        extension: basic.extension, basicCheckPassed: basic.valid,
      };
      const sizeDetails = [
        { label: "File size", value: file.size < 1000 ? `${file.size} B` : formatDecimalBytes(file.size) },
        { label: "Maximum allowed", value: formatDecimalBytes(limits.maxFileSizeBytes) },
      ];
      if (file.size === 0) return { item, issue: formatProcessingError("EMPTY_FILE", [sizeDetails[0]!]) };
      if (!basic.valid) {
        return { item, issue: formatProcessingError(basic.code, basic.code === "FILE_TOO_LARGE"
          ? sizeDetails
          : [{ label: "Supported formats", value: limits.allowedFormats.map((format) => format.toUpperCase()).join(", ") }]) };
      }

      const bytes = new Uint8Array(await file.arrayBuffer());
      const validation = SecurityValidationPipeline.validateFileBytes({
        bytes, filename: name, allowedFormats: limits.allowedFormats,
        maxFileSizeBytes: limits.maxFileSizeBytes, deviceLimits,
      });
      if (!validation.accepted && validation.lifecycleState !== "PASSWORD_REQUIRED") {
        const pages = validation.pdfStructure?.pageCount;
        const details = validation.errorCode === "PAGE_LIMIT_EXCEEDED" && pages
          ? [
              { label: "Pages in this PDF", value: String(pages) },
              { label: "Maximum pages per file", value: String(deviceLimits.maxPdfPagesPerFile) },
            ]
          : undefined;
        return { item, issue: formatProcessingError(validation.errorCode, details) };
      }

      if (validation.pdfStructure && validation.lifecycleState !== "PASSWORD_REQUIRED") {
        try {
          const { PDFDocumentLoader } = await import("@pdftoolkit/pdf-engine");
          const loaded = await PDFDocumentLoader.loadValidatedPdf({ id, filename: name, bytes }, deviceLimits);
          item.pageCount = loaded.pageCount;
        } catch (failure) {
          const code = failure instanceof Error && "code" in failure && typeof failure.code === "string"
            ? failure.code : "PDF_LOAD_FAILED";
          const details = code === "PAGE_LIMIT_EXCEEDED"
            ? [{ label: "Maximum pages per file", value: String(deviceLimits.maxPdfPagesPerFile) }]
            : undefined;
          return { item, issue: formatProcessingError(code, details) };
        }
      } else if (validation.pdfStructure) {
        item.pageCount = validation.pdfStructure.pageCount;
      }

      if (
        validation.imageInfo &&
        validation.imageInfo.width > 0 &&
        validation.imageInfo.height > 0
      ) {
        item.dimensions = {
          width: validation.imageInfo.width,
          height: validation.imageInfo.height,
        };
      }

      return { item, validation };
    })).then((entries) => {
      if (version !== selectionVersion) return;
      const state = get();
      const files = [...state.files];
      const rejectedFiles: RejectedFile[] = [];
      const encryptionInfoByFileId = { ...state.encryptionInfoByFileId };
      const warnings = [...state.securityWarnings];
      let totalBytes = files.reduce((sum, file) => sum + file.sizeBytes, 0);

      for (const [index, entry] of entries.entries()) {
        if (entry.status === "rejected") {
          const { id, name } = filesToCheck[index]!;
          rejectedFiles.push({ id, name, issue: formatProcessingError("FILE_READ_FAILED") });
          continue;
        }
        const { item, issue, validation } = entry.value;
        if (issue) {
          rejectedFiles.push({ id: item.id, name: item.name, issue });
          continue;
        }
        if (files.length >= limits.maxFiles) {
          rejectedFiles.push({
            id: item.id,
            name: item.name,
            issue: formatProcessingError("FILE_COUNT_EXCEEDED", [
              { label: "Maximum files", value: String(limits.maxFiles) },
            ]),
          });
          continue;
        }
        const attemptedTotal = totalBytes + item.sizeBytes;
        if (attemptedTotal > limits.maxBatchSizeBytes) {
          rejectedFiles.push({ id: item.id, name: item.name, issue: formatProcessingError("BATCH_LIMIT_EXCEEDED", [
            { label: "Total with this file", value: formatDecimalBytes(attemptedTotal) },
            { label: "Maximum allowed", value: formatDecimalBytes(limits.maxBatchSizeBytes) },
          ]) });
          continue;
        }
        files.push(item);
        totalBytes = attemptedTotal;
        if (validation?.pdfEncryption) encryptionInfoByFileId[item.id] = validation.pdfEncryption;
        if (validation) warnings.push(...validation.warnings);
      }

      set({
        ...selectionStatus(files, state.toolId, encryptionInfoByFileId, state.unlockedBytesByFileId),
        files,
        rejectedFiles: [...state.rejectedFiles, ...rejectedFiles],
        encryptionInfoByFileId,
        securityWarnings: [...new Set(warnings)],
        passwordAttempts: 0,
        passwordError: null,
        error: null,
      });
    });
  },

  dismissRejectedFile: (id) => set((state) => ({
    rejectedFiles: state.rejectedFiles.filter((file) => file.id !== id),
  })),

  removeFile: (fileId) => {
    const next = get().files.filter((f) => f.id !== fileId);
    const nextUnlocked = { ...get().unlockedBytesByFileId };
    delete nextUnlocked[fileId];
    const nextEnc = { ...get().encryptionInfoByFileId };
    delete nextEnc[fileId];
    passwordAttemptManager.clearAttempts(fileId);

    set({
      files: next,
      unlockedBytesByFileId: nextUnlocked,
      encryptionInfoByFileId: nextEnc,
      ...(get().lifecycle === "VALIDATING"
        ? {}
        : selectionStatus(next, get().toolId, nextEnc, nextUnlocked)),
      ...(get().pendingPasswordFileId === fileId
        ? { passwordAttempts: 0, passwordError: null, isVerifyingPassword: false }
        : {}),
      error: null,
    });
  },

  reorderFiles: (fromIndex, toIndex) => {
    const next = [...get().files];
    if (
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= next.length ||
      toIndex >= next.length
    ) {
      return;
    }
    const [moved] = next.splice(fromIndex, 1);
    if (!moved) return;
    next.splice(toIndex, 0, moved);
    set({ files: next });
  },

  clearFiles: () => {
    selectionVersion++;
    for (const f of get().files) {
      passwordAttemptManager.clearAttempts(f.id);
    }
    set({
      files: [],
      rejectedFiles: [],
      unlockedBytesByFileId: {},
      encryptionInfoByFileId: {},
      pendingPasswordFileId: null,
      passwordCooldownUntilMs: null,
      passwordAttempts: 0,
      passwordError: null,
      lifecycle: "IDLE",
      securityLifecycle: "IDLE",
      securityWarnings: [],
      error: null,
      result: null,
      stageLabel: "",
      progressPercent: null,
    });
  },

  setError: (code, customMessage) => {
    const base = VALIDATION_MESSAGES[code] ?? {
      title: "Processing error",
      message: "Unable to process file.",
    };
    set({
      lifecycle: "FAILED",
      error: {
        code,
        title: base.title,
        message: customMessage ?? base.message,
        recoverable: true,
      },
    });
  },

  requestPassword: () => {
    set({
      lifecycle: "PASSWORD_REQUIRED",
      passwordError: null,
    });
  },

  submitPasswordAttempt: async (password) => {
    // Passwords are never stored, logged, or persisted.
    const { files, pendingPasswordFileId, unlockedBytesByFileId, encryptionInfoByFileId } =
      get();
    const targetFile =
      files.find((f) => f.id === pendingPasswordFileId) ??
      files.find(
        (f) => encryptionInfoByFileId[f.id]?.isEncrypted && !unlockedBytesByFileId[f.id]
      );

    if (!targetFile || get().isVerifyingPassword) {
      return false;
    }

    if (passwordAttemptManager.isLocked(targetFile.id)) {
      set({
        passwordAttempts: SECURITY_LIMITS.maxPasswordAttemptsPerDocument,
        passwordError: `Maximum ${SECURITY_LIMITS.maxPasswordAttemptsPerDocument} failed attempts reached. Please wait ${SECURITY_LIMITS.passwordRetryCooldownSeconds} seconds.`,
      });
      return false;
    }

    if (!password) {
      set({ passwordError: "Please enter the document password." });
      return false;
    }

    const version = selectionVersion;
    set({ isVerifyingPassword: true, passwordError: null });
    try {
      const rawBytes = new Uint8Array(await targetFile.file.arrayBuffer());
      const deviceLimits = detectClientDeviceLimits();
      const res = await executePdfJobInWorker(
        {
          jobId: `unlock-check-${Date.now()}`,
          toolId: "unlock-pdf",
          files: [{ id: targetFile.id, filename: targetFile.name, bytes: rawBytes }],
          deviceLimits,
        },
        { password, confirmAuthorized: true }
      );

      if (version !== selectionVersion || get().pendingPasswordFileId !== targetFile.id) return false;
      if (!res.success || !res.outputs[0]) {
        if (res.errorCode !== "INVALID_PDF_PASSWORD" && res.errorCode !== "INCORRECT_PASSWORD") {
          const issue = formatProcessingError(res.errorCode);
          set({ isVerifyingPassword: false, passwordError: `${issue.message} ${issue.hint}` });
          return false;
        }
        const state = passwordAttemptManager.recordFailedAttempt(targetFile.id);
        const usedAttempts =
          SECURITY_LIMITS.maxPasswordAttemptsPerDocument - state.remainingAttempts;
        set({
          isVerifyingPassword: false,
          passwordAttempts: usedAttempts,
          passwordCooldownUntilMs: state.lockedUntilMs,
          passwordError:
            state.lockedUntilMs !== null
              ? `Maximum ${SECURITY_LIMITS.maxPasswordAttemptsPerDocument} failed attempts reached. Please wait ${SECURITY_LIMITS.passwordRetryCooldownSeconds} seconds.`
              : `Incorrect password. ${state.remainingAttempts} attempt(s) remaining.`,
        });
        return false;
      }

      passwordAttemptManager.clearAttempts(targetFile.id);
      const nextUnlocked = {
        ...get().unlockedBytesByFileId,
        [targetFile.id]: res.outputs[0].bytes,
      };
      const nextRemaining = get().files.find(
        (f) => get().encryptionInfoByFileId[f.id]?.isEncrypted && !nextUnlocked[f.id]
      );
      const nextWarnings = [
        ...new Set([
          ...get().securityWarnings,
          ...res.warnings,
          "Encrypted PDF was unlocked for processing; generated output will be unencrypted unless re-protected.",
        ]),
      ];

      if (nextRemaining) {
        set({
          unlockedBytesByFileId: nextUnlocked,
          pendingPasswordFileId: nextRemaining.id,
          isVerifyingPassword: false,
          passwordAttempts: 0,
          passwordError: null,
          securityWarnings: nextWarnings,
        });
        return true;
      }

      set({
        unlockedBytesByFileId: nextUnlocked,
        pendingPasswordFileId: null,
        passwordCooldownUntilMs: null,
        isVerifyingPassword: false,
        passwordAttempts: 0,
        passwordError: null,
        lifecycle: "READY",
        securityLifecycle: "VALIDATED",
        securityWarnings: nextWarnings,
      });
      return true;
    } catch {
      if (version !== selectionVersion || get().pendingPasswordFileId !== targetFile.id) return false;
      set({
        isVerifyingPassword: false,
        passwordError: "We couldn’t check the password. Try again or choose another PDF.",
      });
      return false;
    }
  },

  cancelProcessing: () => {
    get().abortController?.abort();
    set({
      activeJobId: null,
      lifecycle: "CANCELLED",
      abortController: null,
      stageLabel: "Cancelled",
      progressPercent: null,
    });
  },

  startDevPreviewProcessing: (outputFilename, outputFormat) => {
    if (process.env.NODE_ENV !== "development") {
      get().triggerProductionProcessing();
      return;
    }
    const { files, toolId } = get();
    if (files.length === 0 || !toolId) return;

    const controller = new AbortController();
    const originalTotalBytes = files.reduce((s, f) => s + f.sizeBytes, 0);

    set({
      lifecycle: "PROCESSING",
      stageLabel: "Development Preview: Preparing mock output...",
      progressPercent: null,
      error: null,
      abortController: controller,
    });

    const timer = setTimeout(() => {
      if (controller.signal.aborted) return;
      const generatedTotalBytes = Math.max(
        1_000,
        Math.round(originalTotalBytes * 0.58)
      );
      const reductionPercent =
        originalTotalBytes > 0
          ? Math.round(
              ((originalTotalBytes - generatedTotalBytes) / originalTotalBytes) *
                100
            )
          : 0;

      const previewBlob = new Blob(
        [
          `PDFToolkit Preview\nTool: ${toolId}\nNote: Demonstration preview for tools not yet enabled.\n`,
        ],
        { type: "text/plain" }
      );
      const objectUrl =
        typeof URL !== "undefined" ? URL.createObjectURL(previewBlob) : undefined;

      set({
        lifecycle: "COMPLETED",
        stageLabel: "Development Preview Complete",
        progressPercent: 100,
        abortController: null,
        result: {
          jobId: `dev-preview-${Date.now()}`,
          toolId,
          originalTotalBytes,
          generatedTotalBytes,
          reductionPercent,
          outputFilename,
          outputFormat,
          isZipBundle: false,
          isMockPreview: true,
          createdAt: Date.now(),
          expiresAt: Date.now() + 15 * 60 * 1000,
          objectUrl,
        },
      });
    }, 600);

    controller.signal.addEventListener("abort", () => clearTimeout(timer));
  },

  triggerProductionProcessing: () => {
    const msg = VALIDATION_MESSAGES.SERVICE_UNAVAILABLE!;
    set({
      lifecycle: "FAILED",
      stageLabel: "",
      progressPercent: null,
      error: {
        code: "SERVICE_UNAVAILABLE",
        title: msg.title,
        message: msg.message,
        recoverable: true,
      },
    });
  },

  markDownloaded: () => {
    set({ lifecycle: "DOWNLOADED" });
  },

  cleanup: () => {
    selectionVersion++;
    const prev = get().result?.objectUrl;
    if (prev) {
      resourceCleanup.revokeObjectUrl(prev);
    }
    for (const f of get().files) {
      passwordAttemptManager.clearAttempts(f.id);
    }
    resourceCleanup.cleanupAll();
    set({
      lifecycle: "CLEANED_UP",
      securityLifecycle: "CLEANED_UP",
      securityWarnings: [],
      files: [],
      rejectedFiles: [],
      unlockedBytesByFileId: {},
      encryptionInfoByFileId: {},
      pendingPasswordFileId: null,
      passwordCooldownUntilMs: null,
      passwordAttempts: 0,
      passwordError: null,
      isVerifyingPassword: false,
      result: null,
      error: null,
      stageLabel: "",
      progressPercent: null,
      abortController: null,
    });
  },
}));
