"use client";

import { create } from "zustand";
import {
  AdvertisementLifecycleManager,
  DownloadAdvertisementController,
  DownloadManager,
  TemporaryResourceCleanupManager,
  VideoAdvertisementController,
  type VideoAdOutcome,
} from "@pdftoolkit/advertisement-manager";
import { trackEvent } from "@pdftoolkit/analytics";
import type { AdLifecycleState, DownloadLifecycleState } from "@pdftoolkit/types";

const cleanupManager = new TemporaryResourceCleanupManager();
const lifecycleManager = new AdvertisementLifecycleManager();
const adController = new DownloadAdvertisementController(
  new VideoAdvertisementController()
);
const downloadManager = new DownloadManager(
  adController,
  lifecycleManager,
  cleanupManager
);

interface DownloadStoreState {
  state: DownloadLifecycleState;
  adState: AdLifecycleState;
  transactionId: string | null;
  hasDownloadedOnce: boolean;
  fallbackMessage: string | null;
  errorMessage: string | null;

  markFileReady: (params: {
    transactionId: string;
    jobId: string;
    adEligible: boolean;
    expiresAt: number;
    objectUrl?: string;
  }) => void;
  requestDownload: (params: {
    transactionId: string;
    adEligible: boolean;
    adsEnabled: boolean;
    isReplay: boolean;
    providerAvailable?: boolean;
  }) => Promise<void>;
  completeAdTransition: (
    transactionId: string,
    outcome: VideoAdOutcome
  ) => void;
  executeManualDownload: (
    transactionId: string,
    triggerBrowserDownload: () => boolean,
    direct?: boolean
  ) => boolean;
  resetDownload: (objectUrl?: string) => void;
  detachOutput: (transactionId: string, objectUrl?: string) => void;
}

export const useDownloadStore = create<DownloadStoreState>((set, get) => ({
  state: "IDLE",
  adState: "IDLE",
  transactionId: null,
  hasDownloadedOnce: false,
  fallbackMessage: null,
  errorMessage: null,

  markFileReady: ({ transactionId, jobId, adEligible, expiresAt, objectUrl }) => {
    downloadManager.registerOutput({
      transactionId,
      jobId,
      adEligible,
      expiresAt,
      objectUrl,
    });
    set({
      state: "OUTPUT_READY",
      adState: "IDLE",
      transactionId,
      hasDownloadedOnce: false,
      fallbackMessage: null,
      errorMessage: null,
    });
  },

  requestDownload: async (params) => {
    if (downloadManager.isTransactionPending(params.transactionId)) {
      return;
    }

    trackEvent({ event: "download_requested" }, false);

    set({
      state: "DOWNLOAD_REQUESTED",
      adState: "ELIGIBILITY_CHECK",
      errorMessage: null,
    });

    trackEvent({ event: "ad_eligibility_checked" }, false);

    const outcome = await downloadManager.requestDownload(params);

    if (outcome.adRequired) {
      trackEvent({ event: "video_ad_started" }, false);
    } else if (outcome.requiresManualAction) {
      if (outcome.adState === "UNAVAILABLE") {
        trackEvent({ event: "ad_unavailable" }, false);
      }
      trackEvent({ event: "download_unlocked" }, false);
    }

    set({
      state: outcome.state,
      adState: outcome.adState,
      fallbackMessage: outcome.fallbackMessage ?? null,
      errorMessage:
        outcome.state === "EXPIRED"
          ? "This temporary output has expired. Please process your file again."
          : null,
    });
  },

  completeAdTransition: (transactionId, outcome) => {
    const res = downloadManager.completeAdTransition(transactionId, outcome);

    if (outcome === "completed") {
      trackEvent({ event: "video_ad_completed" }, false);
    } else if (outcome === "dismissed") {
      trackEvent({ event: "video_ad_dismissed" }, false);
    } else if (outcome === "failed" || outcome === "blocked") {
      trackEvent({ event: "video_ad_failed" }, false);
    } else {
      trackEvent({ event: "ad_unavailable" }, false);
    }

    if (res.requiresManualAction) {
      trackEvent({ event: "download_unlocked" }, false);
    }

    set({
      state: res.state,
      adState: res.adState,
      fallbackMessage: res.fallbackMessage ?? null,
    });
  },

  executeManualDownload: (transactionId, triggerBrowserDownload, direct) => {
    trackEvent({ event: "manual_download_clicked" }, false);
    const res = downloadManager.executeManualDownload(
      transactionId,
      triggerBrowserDownload,
      direct
    );

    if (res.initiated) {
      trackEvent({ event: "download_initiated" }, false);
      set({
        state: res.state,
        hasDownloadedOnce: true,
        errorMessage: null,
      });
      return true;
    }

    trackEvent({ event: "download_failed" }, false);
    set({
      state: res.state,
      errorMessage:
        res.state === "EXPIRED"
          ? "This temporary output has expired. Please process your file again."
          : "The download could not start. Click the download button to try again.",
    });
    return false;
  },

  resetDownload: (objectUrl) => {
    const tx = get().transactionId;
    if (tx) {
      downloadManager.cleanup(tx, objectUrl);
    }
    set({
      state: "CLEANED_UP",
      adState: "CLEANED_UP",
      transactionId: null,
      hasDownloadedOnce: false,
      fallbackMessage: null,
      errorMessage: null,
    });
  },

  detachOutput: (transactionId, objectUrl) => {
    downloadManager.cleanup(transactionId, objectUrl, false);
  },
}));
