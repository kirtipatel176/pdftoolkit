import { describe, it, expect } from "vitest";
import {
  DECIMAL_KB,
  DECIMAL_MB,
  formatDecimalBytes,
  kbToBytes,
  mbToBytes,
  resolveCapabilityLimits,
} from "@pdftoolkit/config";
import {
  AdvertisementManager,
  DownloadAdvertisementController,
  VideoAdvertisementController,
} from "@pdftoolkit/advertisement-manager";

describe("Decimal limits and capability resolution", () => {
  it("uses decimal units consistently (1 KB = 1000 B, 1 MB = 1,000,000 B)", () => {
    expect(DECIMAL_KB).toBe(1000);
    expect(DECIMAL_MB).toBe(1_000_000);
    expect(kbToBytes(100)).toBe(100_000);
    expect(mbToBytes(20)).toBe(20_000_000);
    expect(formatDecimalBytes(500_000)).toBe("500 KB");
    expect(formatDecimalBytes(2_000_000)).toBe("2 MB");
  });

  it("resolves conservative capability-based device limits", () => {
    expect(
      resolveCapabilityLimits({ deviceMemoryGb: 2, hardwareConcurrency: 4 })
        .deviceClass
    ).toBe("mobile");
    expect(
      resolveCapabilityLimits({ deviceMemoryGb: 4, hardwareConcurrency: 4 })
        .deviceClass
    ).toBe("tablet");
    expect(
      resolveCapabilityLimits({ deviceMemoryGb: 8, hardwareConcurrency: 8 })
        .deviceClass
    ).toBe("desktop");
  });
});

describe("AdvertisementManager & DownloadAdvertisementController", () => {
  it("enforces a maximum of 2 display slots per public page", () => {
    const manager = new AdvertisementManager({ globalEnabled: true });
    manager.setPlacementEnabled("HOME_TOP", true);
    manager.setPlacementEnabled("HOME_CONTENT", true);
    manager.setPlacementEnabled("HOME_BOTTOM", true);

    expect(manager.registerDisplaySlot("HOME_CONTENT")).toBe(true);
    expect(manager.registerDisplaySlot("HOME_BOTTOM")).toBe(true);
    expect(manager.registerDisplaySlot("HOME_TOP")).toBe(false);
  });

  it("falls back cleanly to allow download when video ad is unavailable", async () => {
    const controller = new DownloadAdvertisementController(
      new VideoAdvertisementController()
    );
    const result = await controller.authorizeDownloadTransition({
      adEligible: true,
      adsEnabled: true,
    });
    expect(result.outcome).toBe("unavailable");
    expect(result.authorizedToDownload).toBe(true);
  });
});
