import type {
  AdLifecycleState,
  AdLoadStatus,
  AdPlacementId,
  AdProviderId,
  AdSize,
  AdSlotConfig,
  AdvertisementConsentState,
  DownloadLifecycleState,
} from "@pdftoolkit/types";
import {
  AD_PLACEMENTS,
  DOWNLOAD_AD_CONFIG,
  MAX_DISPLAY_SLOTS_PER_PUBLIC_PAGE,
} from "@pdftoolkit/config";

export interface AdvertisementProvider {
  readonly id: AdProviderId;
  loadScriptOnce(): Promise<void>;
  renderSlot(placement: AdPlacementId, size: AdSize): Promise<AdLoadStatus>;
}

export class AdvertisementConsentManager {
  private state: AdvertisementConsentState = {
    personalizedAdsAllowed: false,
    measurementAllowed: false,
    consentUpdatedAt: null,
  };

  getState(): AdvertisementConsentState {
    return { ...this.state };
  }

  updateConsent(partial: Partial<AdvertisementConsentState>): void {
    this.state = {
      ...this.state,
      ...partial,
      consentUpdatedAt: new Date().toISOString(),
    };
  }
}

export class AdvertisementManager {
  private globalEnabled: boolean;
  private previewMode: boolean;
  private overrides = new Map<AdPlacementId, boolean>();
  private activeDisplaySlots = new Set<AdPlacementId>();
  private scriptLoaded = false;

  constructor(options?: { globalEnabled?: boolean; previewMode?: boolean }) {
    this.globalEnabled = options?.globalEnabled ?? false;
    this.previewMode = options?.previewMode ?? false;
  }

  setGlobalEnabled(enabled: boolean): void {
    this.globalEnabled = enabled;
  }

  isGlobalEnabled(): boolean {
    return this.globalEnabled;
  }

  isPreviewMode(): boolean {
    return this.previewMode;
  }

  setPlacementEnabled(placement: AdPlacementId, enabled: boolean): void {
    this.overrides.set(placement, enabled);
  }

  getSlotConfig(placement: AdPlacementId): AdSlotConfig {
    const base = AD_PLACEMENTS[placement];
    const override = this.overrides.get(placement);
    return {
      ...base,
      enabled: override !== undefined ? override : base.enabled,
    };
  }

  canRenderDisplaySlot(placement: AdPlacementId): boolean {
    const config = this.getSlotConfig(placement);
    if (!config.enabled) {
      return false;
    }
    if (!this.globalEnabled && !this.previewMode) {
      return false;
    }
    if (
      !this.activeDisplaySlots.has(placement) &&
      this.activeDisplaySlots.size >= MAX_DISPLAY_SLOTS_PER_PUBLIC_PAGE
    ) {
      return false;
    }
    return true;
  }

  registerDisplaySlot(placement: AdPlacementId): boolean {
    if (!this.canRenderDisplaySlot(placement)) {
      return false;
    }
    this.activeDisplaySlots.add(placement);
    return true;
  }

  unregisterDisplaySlot(placement: AdPlacementId): void {
    this.activeDisplaySlots.delete(placement);
  }

  markScriptLoaded(): boolean {
    if (this.scriptLoaded) {
      return false;
    }
    this.scriptLoaded = true;
    return true;
  }
}

export type VideoAdOutcome =
  | "completed"
  | "dismissed"
  | "unavailable"
  | "blocked"
  | "failed";

export interface VideoAdTransitionResult {
  outcome: VideoAdOutcome;
  adState: AdLifecycleState;
  authorizedToDownload: boolean;
  fallbackMessage?: string;
}

export class VideoAdvertisementController {
  async presentTransition(options: {
    eligible: boolean;
    providerAvailable: boolean;
    timeoutMs?: number;
  }): Promise<VideoAdTransitionResult> {
    if (!options.eligible || !options.providerAvailable) {
      return {
        outcome: "unavailable",
        adState: "UNAVAILABLE",
        authorizedToDownload: true,
        fallbackMessage: "Advertisement unavailable. Your file is ready to download.",
      };
    }

    // Live video/interstitial providers require explicit provider approval.
    // Never simulate artificial ad completion events in production.
    return {
      outcome: "unavailable",
      adState: "UNAVAILABLE",
      authorizedToDownload: true,
      fallbackMessage: "Advertisement unavailable. Your file is ready to download.",
    };
  }
}

export class DownloadAdvertisementController {
  constructor(private readonly videoController: VideoAdvertisementController) {}

  /**
   * Executes the compliant download-transition check without ever accessing
   * file contents, passwords, filenames, or private download tokens.
   */
  async authorizeDownloadTransition(params: {
    adEligible: boolean;
    adsEnabled: boolean;
    providerAvailable?: boolean;
  }): Promise<VideoAdTransitionResult> {
    if (
      DOWNLOAD_AD_CONFIG.emergencyDisable ||
      !DOWNLOAD_AD_CONFIG.enabled ||
      !DOWNLOAD_AD_CONFIG.videoAdsEnabled ||
      !params.adEligible ||
      !params.adsEnabled
    ) {
      return {
        outcome: "unavailable",
        adState: "UNAVAILABLE",
        authorizedToDownload: true,
        fallbackMessage: "Advertisement unavailable. Your file is ready to download.",
      };
    }

    return this.videoController.presentTransition({
      eligible: params.adEligible,
      providerAvailable: params.providerAvailable ?? false,
      timeoutMs: DOWNLOAD_AD_CONFIG.adAvailabilityTimeoutMs,
    });
  }
}

export class AdvertisementLifecycleManager {
  private completedTransactions = new Set<string>();
  private activeTransactions = new Set<string>();
  private lastAdTimestamp = 0;

  canStartAdForTransaction(transactionId: string, now = Date.now()): boolean {
    if (
      DOWNLOAD_AD_CONFIG.emergencyDisable ||
      !DOWNLOAD_AD_CONFIG.enabled ||
      !DOWNLOAD_AD_CONFIG.videoAdsEnabled
    ) {
      return false;
    }
    if (
      this.completedTransactions.has(transactionId) ||
      this.activeTransactions.has(transactionId)
    ) {
      return false;
    }
    if (now - this.lastAdTimestamp < DOWNLOAD_AD_CONFIG.adFrequencyCooldownMs) {
      return false;
    }
    return true;
  }

  markAdStarted(transactionId: string): boolean {
    if (
      this.completedTransactions.has(transactionId) ||
      this.activeTransactions.has(transactionId)
    ) {
      return false;
    }
    this.activeTransactions.add(transactionId);
    return true;
  }

  /**
   * Records completion/dismissal idempotently so duplicate callbacks never
   * trigger repeated unlocks or downloads.
   */
  recordTerminalAdEvent(transactionId: string, now = Date.now()): boolean {
    this.activeTransactions.delete(transactionId);
    if (this.completedTransactions.has(transactionId)) {
      return false;
    }
    this.completedTransactions.add(transactionId);
    this.lastAdTimestamp = now;
    return true;
  }

  hasCompletedAd(transactionId: string): boolean {
    return this.completedTransactions.has(transactionId);
  }

  clearTransaction(transactionId: string): void {
    this.activeTransactions.delete(transactionId);
    this.completedTransactions.delete(transactionId);
  }
}

export class DownloadFallbackHandler {
  static resolveFallback(outcome: VideoAdOutcome): {
    authorized: boolean;
    adState: AdLifecycleState;
    message: string;
  } {
    switch (outcome) {
      case "blocked":
        return {
          authorized: DOWNLOAD_AD_CONFIG.manualDownloadFallback,
          adState: "BLOCKED",
          message: "Advertisement unavailable. Your file is ready to download.",
        };
      case "failed":
        return {
          authorized: DOWNLOAD_AD_CONFIG.fallbackOnAdError,
          adState: "FAILED",
          message: "Advertisement unavailable. Your file is ready to download.",
        };
      case "dismissed":
        return {
          authorized: !DOWNLOAD_AD_CONFIG.requireVerifiedAdCompletion,
          adState: "DISMISSED",
          message: DOWNLOAD_AD_CONFIG.requireVerifiedAdCompletion
            ? "Watch the short video advertisement to unlock your download."
            : "Your file is ready to download.",
        };
      case "unavailable":
      default:
        return {
          authorized: DOWNLOAD_AD_CONFIG.fallbackOnAdUnavailable,
          adState: "UNAVAILABLE",
          message: "Advertisement unavailable. Your file is ready to download.",
        };
    }
  }
}

export class AdvertisementCompletionHandler {
  /**
   * Maps a legitimate provider-supported ad outcome to the next download state.
   * NEVER initiates a browser download automatically.
   */
  static handleOutcome(outcome: VideoAdOutcome): {
    adState: AdLifecycleState;
    downloadState: DownloadLifecycleState;
    unlocked: boolean;
    fallbackMessage?: string;
  } {
    if (outcome === "completed") {
      return {
        adState: "COMPLETED",
        downloadState: "AWAITING_USER_CLICK",
        unlocked: true,
      };
    }

    const fallback = DownloadFallbackHandler.resolveFallback(outcome);
    if (fallback.authorized) {
      return {
        adState: fallback.adState,
        downloadState: "AWAITING_USER_CLICK",
        unlocked: true,
        fallbackMessage: fallback.message,
      };
    }

    return {
      adState: fallback.adState,
      downloadState: "OUTPUT_READY",
      unlocked: false,
      fallbackMessage: fallback.message,
    };
  }
}

export class TemporaryResourceCleanupManager {
  private objectUrls = new Set<string>();

  registerObjectUrl(url: string): void {
    if (url.startsWith("blob:")) {
      this.objectUrls.add(url);
    }
  }

  revokeObjectUrl(url: string): void {
    if (this.objectUrls.has(url)) {
      if (typeof URL !== "undefined" && typeof URL.revokeObjectURL === "function") {
        URL.revokeObjectURL(url);
      }
      this.objectUrls.delete(url);
    }
  }

  forgetObjectUrl(url: string): void {
    this.objectUrls.delete(url);
  }

  revokeAll(): void {
    for (const url of this.objectUrls) {
      if (typeof URL !== "undefined" && typeof URL.revokeObjectURL === "function") {
        URL.revokeObjectURL(url);
      }
    }
    this.objectUrls.clear();
  }
}

export interface DownloadTransaction {
  transactionId: string;
  jobId: string;
  state: DownloadLifecycleState;
  adState: AdLifecycleState;
  adEligible: boolean;
  downloadReady: boolean;
  downloadedOnce: boolean;
  expiresAt: number;
  fallbackMessage?: string;
}

export class DownloadTransactionManager {
  private transactions = new Map<string, DownloadTransaction>();

  createOrGet(params: {
    transactionId: string;
    jobId: string;
    adEligible: boolean;
    expiresAt: number;
  }): DownloadTransaction {
    const existing = this.transactions.get(params.transactionId);
    if (existing) return existing;

    const tx: DownloadTransaction = {
      transactionId: params.transactionId,
      jobId: params.jobId,
      state: "OUTPUT_READY",
      adState: "IDLE",
      adEligible: params.adEligible,
      downloadReady: false,
      downloadedOnce: false,
      expiresAt: params.expiresAt,
    };
    this.transactions.set(params.transactionId, tx);
    return tx;
  }

  get(transactionId: string): DownloadTransaction | undefined {
    return this.transactions.get(transactionId);
  }

  update(
    transactionId: string,
    patch: Partial<DownloadTransaction>
  ): DownloadTransaction | undefined {
    const current = this.transactions.get(transactionId);
    if (!current) return undefined;
    const next = { ...current, ...patch };
    this.transactions.set(transactionId, next);
    return next;
  }

  isExpired(transactionId: string, now = Date.now()): boolean {
    const tx = this.transactions.get(transactionId);
    if (!tx) return true;
    return now > tx.expiresAt;
  }

  delete(transactionId: string): void {
    this.transactions.delete(transactionId);
  }
}

export interface DownloadRequestResult {
  transactionId: string;
  state: DownloadLifecycleState;
  adState: AdLifecycleState;
  autoTriggered: false;
  requiresManualAction: boolean;
  adRequired: boolean;
  fallbackMessage?: string;
}

export class DownloadManager {
  private pendingRequests = new Set<string>();
  private initiatingDownloads = new Set<string>();
  public readonly transactionManager = new DownloadTransactionManager();

  constructor(
    private readonly adController: DownloadAdvertisementController,
    private readonly lifecycleManager: AdvertisementLifecycleManager,
    private readonly cleanupManager: TemporaryResourceCleanupManager
  ) {}

  isTransactionPending(transactionId: string): boolean {
    return this.pendingRequests.has(transactionId);
  }

  hasDownloadedOnce(transactionId: string): boolean {
    return this.transactionManager.get(transactionId)?.downloadedOnce ?? false;
  }

  registerOutput(params: {
    transactionId: string;
    jobId: string;
    adEligible: boolean;
    expiresAt: number;
    objectUrl?: string;
  }): DownloadTransaction {
    if (params.objectUrl) {
      this.cleanupManager.registerObjectUrl(params.objectUrl);
    }
    return this.transactionManager.createOrGet(params);
  }

  /**
   * First Download click handler.
   * Transitions:
   * OUTPUT_READY -> DOWNLOAD_REQUESTED -> AD_ELIGIBILITY_CHECK
   * -> AD_REQUIRED -> AD_IN_PROGRESS (if eligible & provider available)
   * OR -> DOWNLOAD_READY -> AWAITING_USER_CLICK (if fallback/no ad needed)
   *
   * NEVER triggers an automatic browser download.
   */
  async requestDownload(params: {
    transactionId: string;
    adEligible: boolean;
    adsEnabled: boolean;
    isReplay: boolean;
    providerAvailable?: boolean;
  }): Promise<DownloadRequestResult> {
    const { transactionId } = params;
    const tx = this.transactionManager.get(transactionId);

    if (tx && this.transactionManager.isExpired(transactionId)) {
      this.transactionManager.update(transactionId, {
        state: "EXPIRED",
        downloadReady: false,
      });
      return {
        transactionId,
        state: "EXPIRED",
        adState: tx.adState,
        autoTriggered: false,
        requiresManualAction: false,
        adRequired: false,
      };
    }

    if (
      DOWNLOAD_AD_CONFIG.preventDuplicateDownloads &&
      this.pendingRequests.has(transactionId)
    ) {
      return {
        transactionId,
        state: tx?.state ?? "DOWNLOAD_REQUESTED",
        adState: tx?.adState ?? "ELIGIBILITY_CHECK",
        autoTriggered: false,
        requiresManualAction: tx?.state === "AWAITING_USER_CLICK",
        adRequired: tx?.state === "AD_IN_PROGRESS",
      };
    }

    // If already authorized for this transaction, never re-show an ad
    if (
      tx &&
      (tx.state === "AWAITING_USER_CLICK" ||
        tx.state === "DOWNLOAD_READY" ||
        (tx.state === "DOWNLOAD_INITIATED" && !DOWNLOAD_AD_CONFIG.replayAdOnDownloadAgain))
    ) {
      this.transactionManager.update(transactionId, {
        state: "AWAITING_USER_CLICK",
        downloadReady: true,
      });
      return {
        transactionId,
        state: "AWAITING_USER_CLICK",
        adState: tx.adState,
        autoTriggered: false,
        requiresManualAction: true,
        adRequired: false,
      };
    }

    this.pendingRequests.add(transactionId);

    try {
      this.transactionManager.update(transactionId, {
        state: "AD_ELIGIBILITY_CHECK",
        adState: "ELIGIBILITY_CHECK",
      });

      const shouldCheckAd =
        !params.isReplay || DOWNLOAD_AD_CONFIG.replayAdOnDownloadAgain;

      if (
        shouldCheckAd &&
        params.adEligible &&
        params.adsEnabled &&
        params.providerAvailable &&
        this.lifecycleManager.canStartAdForTransaction(transactionId)
      ) {
        this.lifecycleManager.markAdStarted(transactionId);
        this.transactionManager.update(transactionId, {
          state: "AD_IN_PROGRESS",
          adState: "DISPLAYING",
        });

        return {
          transactionId,
          state: "AD_IN_PROGRESS",
          adState: "DISPLAYING",
          autoTriggered: false,
          requiresManualAction: false,
          adRequired: true,
        };
      }

      // Check controller (handles disabled/unavailable fallback cleanly)
      const transition = await this.adController.authorizeDownloadTransition({
        adEligible: params.adEligible,
        adsEnabled: params.adsEnabled,
        providerAvailable: params.providerAvailable,
      });

      const completion = AdvertisementCompletionHandler.handleOutcome(
        transition.outcome
      );

      this.transactionManager.update(transactionId, {
        state: completion.downloadState,
        adState: completion.adState,
        downloadReady: completion.unlocked,
        fallbackMessage: completion.fallbackMessage,
      });

      return {
        transactionId,
        state: completion.downloadState,
        adState: completion.adState,
        autoTriggered: false,
        requiresManualAction: completion.unlocked,
        adRequired: false,
        fallbackMessage: completion.fallbackMessage,
      };
    } finally {
      this.pendingRequests.delete(transactionId);
    }
  }

  /**
   * Handles a legitimate provider ad completion/dismissal/failure event.
   * Transitions to DOWNLOAD_READY -> AWAITING_USER_CLICK without ever
   * triggering a download automatically.
   */
  completeAdTransition(
    transactionId: string,
    outcome: VideoAdOutcome
  ): DownloadRequestResult {
    const tx = this.transactionManager.get(transactionId);
    if (!tx) {
      return {
        transactionId,
        state: "EXPIRED",
        adState: "FAILED",
        autoTriggered: false,
        requiresManualAction: false,
        adRequired: false,
      };
    }

    // Idempotent check: ignore duplicate terminal ad events
    const recorded = this.lifecycleManager.recordTerminalAdEvent(transactionId);
    if (!recorded && tx.downloadReady) {
      return {
        transactionId,
        state: "AWAITING_USER_CLICK",
        adState: tx.adState,
        autoTriggered: false,
        requiresManualAction: true,
        adRequired: false,
        fallbackMessage: tx.fallbackMessage,
      };
    }

    const handled = AdvertisementCompletionHandler.handleOutcome(outcome);
    this.transactionManager.update(transactionId, {
      state: handled.downloadState,
      adState: handled.adState,
      downloadReady: handled.unlocked,
      fallbackMessage: handled.fallbackMessage,
    });

    return {
      transactionId,
      state: handled.downloadState,
      adState: handled.adState,
      autoTriggered: false,
      requiresManualAction: handled.unlocked,
      adRequired: false,
      fallbackMessage: handled.fallbackMessage,
    };
  }

  /**
   * Executes a manual download for an authorized transaction or an explicit
   * direct download of a prepared file.
   */
  executeManualDownload(
    transactionId: string,
    triggerBrowserDownload: () => boolean,
    direct = false
  ): {
    state: DownloadLifecycleState;
    initiated: boolean;
  } {
    const tx = this.transactionManager.get(transactionId);
    if (!tx || this.transactionManager.isExpired(transactionId)) {
      if (tx) {
        this.transactionManager.update(transactionId, {
          state: "EXPIRED",
          downloadReady: false,
        });
      }
      return { state: "EXPIRED", initiated: false };
    }

    const directDownloadReady =
      direct && (tx.state === "OUTPUT_READY" || tx.state === "DOWNLOAD_FAILED");
    if (
      !directDownloadReady &&
      tx.state !== "AWAITING_USER_CLICK" &&
      tx.state !== "DOWNLOAD_READY" &&
      tx.state !== "DOWNLOAD_INITIATED"
    ) {
      return { state: tx.state, initiated: false };
    }

    if (
      DOWNLOAD_AD_CONFIG.preventDuplicateDownloads &&
      this.initiatingDownloads.has(transactionId)
    ) {
      return { state: tx.state, initiated: false };
    }

    this.initiatingDownloads.add(transactionId);
    try {
      const initiated = triggerBrowserDownload();
      if (initiated) {
        this.transactionManager.update(transactionId, {
          state: "DOWNLOAD_INITIATED",
          downloadedOnce: true,
        });
        return { state: "DOWNLOAD_INITIATED", initiated: true };
      }
      this.transactionManager.update(transactionId, {
        state: "DOWNLOAD_FAILED",
      });
      return { state: "DOWNLOAD_FAILED", initiated: false };
    } finally {
      this.initiatingDownloads.delete(transactionId);
    }
  }

  cleanup(transactionId: string, objectUrl?: string, revokeObjectUrl = true): void {
    this.pendingRequests.delete(transactionId);
    this.initiatingDownloads.delete(transactionId);
    this.transactionManager.delete(transactionId);
    this.lifecycleManager.clearTransaction(transactionId);
    if (objectUrl) {
      if (revokeObjectUrl) this.cleanupManager.revokeObjectUrl(objectUrl);
      else this.cleanupManager.forgetObjectUrl(objectUrl);
    }
  }
}
