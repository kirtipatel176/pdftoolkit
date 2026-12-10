import { describe, it, expect, vi } from "vitest";
import {
  AdvertisementCompletionHandler,
  AdvertisementLifecycleManager,
  DownloadAdvertisementController,
  DownloadFallbackHandler,
  DownloadManager,
  TemporaryResourceCleanupManager,
  VideoAdvertisementController,
} from "@pdftoolkit/advertisement-manager";

describe("Critical Regression: Manual post-advertisement download workflow", () => {
  it("does NOT initiate download on advertisement completion; requires second manual click", () => {
    const lifecycle = new AdvertisementLifecycleManager();
    const cleanup = new TemporaryResourceCleanupManager();
    const manager = new DownloadManager(
      new DownloadAdvertisementController(new VideoAdvertisementController()),
      lifecycle,
      cleanup
    );

    const txId = "tx-critical-1";
    manager.registerOutput({
      transactionId: txId,
      jobId: "job-critical-1",
      adEligible: true,
      expiresAt: Date.now() + 60_000,
    });

    const triggerDownload = vi.fn(() => true);

    // 1. Simulate advertisement completion event
    const completion = manager.completeAdTransition(txId, "completed");
    expect(completion.adState).toBe("COMPLETED");
    expect(completion.state).toBe("AWAITING_USER_CLICK");
    expect(completion.autoTriggered).toBe(false);
    expect(completion.requiresManualAction).toBe(true);

    // CRITICAL ASSERTION: No download has started after ad completion
    expect(triggerDownload).not.toHaveBeenCalled();

    // 2. Duplicate completion callback is ignored idempotently
    const dupCompletion = manager.completeAdTransition(txId, "completed");
    expect(dupCompletion.state).toBe("AWAITING_USER_CLICK");
    expect(triggerDownload).not.toHaveBeenCalled();

    // 3. Simulate user manually clicking Download Now
    const manual = manager.executeManualDownload(txId, triggerDownload);
    expect(manual.initiated).toBe(true);
    expect(manual.state).toBe("DOWNLOAD_INITIATED");
    expect(triggerDownload).toHaveBeenCalledTimes(1);
  });

  it("prevents re-showing an advertisement for the same authorized transaction", async () => {
    const lifecycle = new AdvertisementLifecycleManager();
    const cleanup = new TemporaryResourceCleanupManager();
    const manager = new DownloadManager(
      new DownloadAdvertisementController(new VideoAdvertisementController()),
      lifecycle,
      cleanup
    );

    const txId = "tx-no-dup-ad";
    manager.registerOutput({
      transactionId: txId,
      jobId: "job-no-dup-ad",
      adEligible: true,
      expiresAt: Date.now() + 60_000,
    });

    manager.completeAdTransition(txId, "completed");

    const secondRequest = await manager.requestDownload({
      transactionId: txId,
      adEligible: true,
      adsEnabled: true,
      isReplay: true,
      providerAvailable: true,
    });

    expect(secondRequest.adRequired).toBe(false);
    expect(secondRequest.state).toBe("AWAITING_USER_CLICK");
  });

  it("rejects expired transactions and blocks manual download", async () => {
    const lifecycle = new AdvertisementLifecycleManager();
    const cleanup = new TemporaryResourceCleanupManager();
    const manager = new DownloadManager(
      new DownloadAdvertisementController(new VideoAdvertisementController()),
      lifecycle,
      cleanup
    );

    const txId = "tx-expired";
    manager.registerOutput({
      transactionId: txId,
      jobId: "job-expired",
      adEligible: true,
      expiresAt: Date.now() - 1000,
    });

    const req = await manager.requestDownload({
      transactionId: txId,
      adEligible: true,
      adsEnabled: false,
      isReplay: false,
    });
    expect(req.state).toBe("EXPIRED");

    const triggerDownload = vi.fn(() => true);
    const manual = manager.executeManualDownload(txId, triggerDownload);
    expect(manual.initiated).toBe(false);
    expect(manual.state).toBe("EXPIRED");
    expect(triggerDownload).not.toHaveBeenCalled();
  });

  it("handles ad unavailable, blocked, and failed outcomes via policy-compliant fallback", () => {
    for (const outcome of ["unavailable", "blocked", "failed"] as const) {
      const fallback = DownloadFallbackHandler.resolveFallback(outcome);
      expect(fallback.authorized).toBe(true);
      expect(fallback.message).toBe(
        "Advertisement unavailable. Your file is ready to download."
      );

      const handled = AdvertisementCompletionHandler.handleOutcome(outcome);
      expect(handled.unlocked).toBe(true);
      expect(handled.downloadState).toBe("AWAITING_USER_CLICK");
    }
  });

  it("handles browser download failure cleanly without claiming success", () => {
    const lifecycle = new AdvertisementLifecycleManager();
    const cleanup = new TemporaryResourceCleanupManager();
    const manager = new DownloadManager(
      new DownloadAdvertisementController(new VideoAdvertisementController()),
      lifecycle,
      cleanup
    );

    const txId = "tx-dl-fail";
    manager.registerOutput({
      transactionId: txId,
      jobId: "job-dl-fail",
      adEligible: false,
      expiresAt: Date.now() + 60_000,
    });
    manager.completeAdTransition(txId, "unavailable");

    const res = manager.executeManualDownload(txId, () => false);
    expect(res.initiated).toBe(false);
    expect(res.state).toBe("DOWNLOAD_FAILED");
  });
});
