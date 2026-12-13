import { describe, it, expect, vi } from "vitest";
import {
  DOWNLOAD_AD_CONFIG,
  mbToBytes,
  validateBasicFile,
} from "@pdftoolkit/config";
import { CATEGORY_PAGES, getEnabledCategories } from "@pdftoolkit/tool-registry";
import {
  AdvertisementLifecycleManager,
  DownloadAdvertisementController,
  DownloadManager,
  TemporaryResourceCleanupManager,
  VideoAdvertisementController,
} from "@pdftoolkit/advertisement-manager";

describe("Basic file validation", () => {
  it("accepts matching format within size limit", () => {
    const res = validateBasicFile(
      { name: "report.pdf", sizeBytes: mbToBytes(5), declaredMimeType: "application/pdf" },
      { allowedFormats: ["pdf"], maxFileSizeBytes: mbToBytes(20) }
    );
    expect(res.valid).toBe(true);
    expect(res.extension).toBe("pdf");
  });

  it("rejects oversized or unsupported files with proper error codes", () => {
    const tooBig = validateBasicFile(
      { name: "huge.pdf", sizeBytes: mbToBytes(25), declaredMimeType: "application/pdf" },
      { allowedFormats: ["pdf"], maxFileSizeBytes: mbToBytes(20) }
    );
    expect(tooBig.valid).toBe(false);
    expect(tooBig.code).toBe("FILE_TOO_LARGE");

    const badExt = validateBasicFile(
      { name: "script.exe", sizeBytes: 500, declaredMimeType: "application/octet-stream" },
      { allowedFormats: ["pdf"], maxFileSizeBytes: mbToBytes(20) }
    );
    expect(badExt.valid).toBe(false);
    expect(badExt.code).toBe("UNSUPPORTED_FORMAT");
  });
});

describe("Category pages registry", () => {
  it("enables the 6 PDF category pages and image-tools while keeping application-tools disabled", () => {
    expect(getEnabledCategories().map((c) => c.path)).toEqual([
      "/tools",
      "/pdf-tools",
      "/organize-pdf-tools",
      "/compress-pdf-tools",
      "/convert-pdf",
      "/pdf-security",
      "/image-tools",
    ]);
    expect(CATEGORY_PAGES.some((c) => c.path === "/image-tools" && c.enabled)).toBe(true);
    expect(CATEGORY_PAGES.some((c) => c.path === "/application-tools" && !c.enabled)).toBe(true);
  });
});

describe("Manual post-advertisement download manager", () => {
  it("keeps mandatory ad gating and autoDownloadAfterAd disabled by default in DOWNLOAD_AD_CONFIG", () => {
    expect(DOWNLOAD_AD_CONFIG.enabled).toBe(false);
    expect(DOWNLOAD_AD_CONFIG.videoAdsEnabled).toBe(false);
    expect(DOWNLOAD_AD_CONFIG.autoDownloadAfterAd).toBe(false);
    expect(DOWNLOAD_AD_CONFIG.requireVerifiedAdCompletion).toBe(false);
    expect(DOWNLOAD_AD_CONFIG.replayAdOnDownloadAgain).toBe(false);
  });

  it("never auto-downloads on requestDownload and requires manual Download Now click", async () => {
    const lifecycle = new AdvertisementLifecycleManager();
    const cleanup = new TemporaryResourceCleanupManager();
    const manager = new DownloadManager(
      new DownloadAdvertisementController(new VideoAdvertisementController()),
      lifecycle,
      cleanup
    );

    manager.registerOutput({
      transactionId: "tx-1",
      jobId: "job-1",
      adEligible: true,
      expiresAt: Date.now() + 60_000,
    });

    const triggerOk = vi.fn(() => true);
    const res1 = await manager.requestDownload({
      transactionId: "tx-1",
      adEligible: true,
      adsEnabled: true,
      isReplay: false,
    });
    expect(res1.state).toBe("AWAITING_USER_CLICK");
    expect(res1.autoTriggered).toBe(false);
    expect(res1.requiresManualAction).toBe(true);
    expect(triggerOk).not.toHaveBeenCalled();

    const manualRes = manager.executeManualDownload("tx-1", triggerOk);
    expect(manualRes.initiated).toBe(true);
    expect(manualRes.state).toBe("DOWNLOAD_INITIATED");
    expect(triggerOk).toHaveBeenCalledTimes(1);
  });

  it("prevents duplicate terminal ad callbacks for the same transaction", () => {
    const lifecycle = new AdvertisementLifecycleManager();
    expect(lifecycle.recordTerminalAdEvent("tx-dup", 1000)).toBe(true);
    expect(lifecycle.recordTerminalAdEvent("tx-dup", 2000)).toBe(false);
  });
});
