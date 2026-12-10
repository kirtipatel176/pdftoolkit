"use client";

import { create } from "zustand";
import {
  DEVICE_PROCESSING_LIMITS,
  GLOBAL_PROCESSING_LIMITS,
  SECURITY_LIMITS,
  VALIDATION_MESSAGES,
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
import { executePdfJobInWorker } from "@/lib/pdf-worker-client";

const resourceCleanup = new TemporaryResourceManager();
const passwordAttemptManager = new PasswordAttemptManager();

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

interface ProcessingStoreState {
  toolId: string | null;
  activeJobId: string | null;
  lifecycle: ProcessingLifecycleState;
  securityLifecycle: SecurityLifecycleState;
  securityWarnings: string[];
  files: WorkspaceFile[];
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
    if (incoming.length === 0) return;

    const current = get().files;
    if (current.length + incoming.length > limits.maxFiles) {
      const msg = VALIDATION_MESSAGES.TOO_MANY_FILES!;
      set({
        lifecycle: "FAILED",
        error: {
          code: "TOO_MANY_FILES",
          title: msg.title,
          message: `Maximum ${limits.maxFiles} files allowed per batch.`,
          recoverable: true,
        },
      });
      return;
    }

    const mapped: WorkspaceFile[] = incoming.map((file, idx) => {
      const check = validateBasicFile(
        {
          name: file.name,
          sizeBytes: file.size,
          declaredMimeType: file.type,
        },
        {
          allowedFormats: limits.allowedFormats,
          maxFileSizeBytes: limits.maxFileSizeBytes,
        }
      );

      return {
        id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        name: file.name.slice(0, GLOBAL_PROCESSING_LIMITS.maxFilenameLength),
        sizeBytes: file.size,
        declaredMimeType: file.type || "application/octet-stream",
        extension: check.extension,
        basicCheckPassed: check.valid,
        basicCheckError: check.reason,
      };
    });

    const combined = [...current, ...mapped];
    const totalBytes = combined.reduce((sum, f) => sum + f.sizeBytes, 0);

    if (totalBytes > limits.maxBatchSizeBytes) {
      const msg = VALIDATION_MESSAGES.TOO_MANY_FILES!;
      set({
        lifecycle: "FAILED",
        error: {
          code: "TOO_MANY_FILES",
          title: msg.title,
          message: msg.message,
          recoverable: true,
        },
      });
      return;
    }

    const invalidFile = mapped.find((f) => !f.basicCheckPassed);
    if (invalidFile) {
      const code: ProcessingErrorCode =
        invalidFile.sizeBytes > limits.maxFileSizeBytes
          ? "FILE_TOO_LARGE"
          : "UNSUPPORTED_FORMAT";
      const base = VALIDATION_MESSAGES[code] ?? {
        title: "Validation failed",
        message: "The file failed validation checks.",
      };
      set({
        files: combined,
        lifecycle: "FAILED",
        error: {
          code,
          title: base.title,
          message: invalidFile.basicCheckError ?? base.message,
          recoverable: true,
        },
      });
      return;
    }

    set({
      files: combined,
      lifecycle: "VALIDATING",
      securityLifecycle: "STRUCTURAL_VALIDATION",
      securityWarnings: [],
      error: null,
    });

    // Run Phase 3 binary signature + structural + active content + encryption pipeline
    const deviceLimits = detectClientDeviceLimits();
    const effectiveMaxFileBytes = Math.min(
      limits.maxFileSizeBytes,
      deviceLimits.maxPdfFileSizeBytes
    );
    const currentToolId = get().toolId;

    void Promise.all(
      mapped.map(async (item) => {
        const buffer = await item.file.arrayBuffer();
        const bytes = new Uint8Array(buffer);
        const validation = SecurityValidationPipeline.validateFileBytes({
          bytes,
          filename: item.name,
          allowedFormats: limits.allowedFormats,
          maxFileSizeBytes: effectiveMaxFileBytes,
          deviceLimits,
        });
        return { item, validation };
      })
    ).then((entries) => {
      const nextEncInfo: Record<string, PDFEncryptionInfo> = {
        ...get().encryptionInfoByFileId,
      };
      for (const { item, validation } of entries) {
        if (validation.pdfEncryption) {
          nextEncInfo[item.id] = validation.pdfEncryption;
        }
      }

      const rejected = entries.find(
        ({ validation }) =>
          !validation.accepted && validation.lifecycleState !== "PASSWORD_REQUIRED"
      );
      if (rejected) {
        set({
          encryptionInfoByFileId: nextEncInfo,
          lifecycle: "FAILED",
          securityLifecycle: "REJECTED",
          error: {
            code:
              (rejected.validation.errorCode as ProcessingErrorCode | undefined) ??
              "UNSAFE_DOCUMENT",
            title: "Security validation failed",
            message:
              rejected.validation.userMessage ??
              "File failed security validation checks.",
            recoverable: true,
          },
        });
        return;
      }

      const passwordEntry = entries.find(
        ({ validation }) => validation.lifecycleState === "PASSWORD_REQUIRED"
      );

      // Unlock PDF and Protect PDF collect passwords directly in their workspace UI
      if (
        passwordEntry &&
        currentToolId !== "unlock-pdf" &&
        currentToolId !== "protect-pdf"
      ) {
        set({
          encryptionInfoByFileId: nextEncInfo,
          pendingPasswordFileId: passwordEntry.item.id,
          lifecycle: "PASSWORD_REQUIRED",
          securityLifecycle: "PASSWORD_REQUIRED",
          passwordError: null,
        });
        return;
      }

      if (passwordEntry && currentToolId === "protect-pdf") {
        const warnings = [
          ...entries.flatMap(({ validation }) => validation.warnings),
          "This PDF is already encrypted. Enter the current password below to re-encrypt it with AES-256.",
        ];
        set({
          encryptionInfoByFileId: nextEncInfo,
          lifecycle: "READY",
          securityLifecycle: "VALIDATED",
          securityWarnings: [...new Set(warnings)],
          error: null,
        });
        return;
      }

      if (passwordEntry && currentToolId === "unlock-pdf") {
        const warnings = [
          ...entries.flatMap(({ validation }) => validation.warnings),
          `Encrypted PDF detected (${
            passwordEntry.validation.pdfEncryption?.algorithm ?? "Standard"
          }). Enter the authorized password to decrypt.`,
        ];
        set({
          encryptionInfoByFileId: nextEncInfo,
          lifecycle: "READY",
          securityLifecycle: "VALIDATED",
          securityWarnings: [...new Set(warnings)],
          error: null,
        });
        return;
      }

      const warnings = entries.flatMap(({ validation }) => validation.warnings);
      set({
        encryptionInfoByFileId: nextEncInfo,
        lifecycle: "READY",
        securityLifecycle: "VALIDATED",
        securityWarnings: [...new Set(warnings)],
        error: null,
      });
    });
  },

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
      pendingPasswordFileId:
        get().pendingPasswordFileId === fileId ? null : get().pendingPasswordFileId,
      lifecycle: next.length === 0 ? "IDLE" : "READY",
      securityLifecycle: next.length === 0 ? "IDLE" : get().securityLifecycle,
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
    for (const f of get().files) {
      passwordAttemptManager.clearAttempts(f.id);
    }
    set({
      files: [],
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

    if (!targetFile) {
      set({ passwordError: "No encrypted PDF pending unlock." });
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

      if (!res.success || !res.outputs[0]) {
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
      set({
        isVerifyingPassword: false,
        passwordError: "Unable to verify password for this PDF.",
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
