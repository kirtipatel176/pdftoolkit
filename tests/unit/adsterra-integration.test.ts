import { describe, it, expect } from "vitest";
import {
  AD_PROVIDER_CAPABILITIES,
  ADS_FEATURE_FLAGS,
  ADSTERRA_BANNERS,
  ADSTERRA_NATIVE_BANNER,
  ADSTERRA_POPUNDER,
  ADSTERRA_SMARTLINK,
  ADSTERRA_SOCIAL_BAR,
  detectVisitorRegion,
  getIncompleteAdsterraBanners,
  resolveEffectiveAdPrivacyMode,
} from "@pdftoolkit/config";
import {
  buildIsolatedBannerSrcDoc,
  isAllowedPublicAdRoute,
  isSafeAdsterraLinkUrl,
  isSafeAdsterraScriptUrl,
  isWorkspaceRoute,
} from "../../apps/web/src/lib/ads/ad-security";
import {
  AdPageSlotCoordinator,
  selectResponsiveAdSizeForContainer,
} from "../../apps/web/src/lib/ads/ad-lifecycle-manager";
import { isLiveAdsterraActive } from "../../apps/web/src/lib/ads/adsterra-provider";

describe("Adsterra Centralized Configuration & Feature Flags", () => {
  it("keeps live ads, social bar, popunder, smartlink, video gating, and auto-download disabled by default", () => {
    expect(ADS_FEATURE_FLAGS.enabled).toBe(false);
    expect(ADS_FEATURE_FLAGS.provider).toBe("adsterra");
    expect(ADS_FEATURE_FLAGS.bannersEnabled).toBe(true);
    expect(ADS_FEATURE_FLAGS.nativeBannerEnabled).toBe(true);
    expect(ADS_FEATURE_FLAGS.socialBarEnabled).toBe(false);
    expect(ADS_FEATURE_FLAGS.popunderEnabled).toBe(false);
    expect(ADS_FEATURE_FLAGS.smartlinkEnabled).toBe(false);
    expect(ADS_FEATURE_FLAGS.videoAdsEnabled).toBe(false);
    expect(ADS_FEATURE_FLAGS.mandatoryAdGate).toBe(false);
    expect(ADS_FEATURE_FLAGS.automaticDownload).toBe(false);
    expect(ADS_FEATURE_FLAGS.workspaceAdsEnabled).toBe(false);
    expect(ADS_FEATURE_FLAGS.maxDisplayAdsPerPage).toBe(2);
    expect(ADS_FEATURE_FLAGS.emergencyKillSwitch).toBe(false);
  });

  it("configures exact provider-issued keys and keeps incomplete banners disabled without fabricated URLs", () => {
    expect(ADSTERRA_BANNERS["160x600"].key).toBe(
      "85001236569fdf488b71f0bb295d2fcd",
    );
    expect(ADSTERRA_BANNERS["160x300"].key).toBe(
      "89acd2aecb59a0ef27c8119251947584",
    );
    expect(ADSTERRA_BANNERS["320x50"].key).toBe(
      "9e84a8b5a5b94c849568bf81f841b03a",
    );
    expect(ADSTERRA_BANNERS["468x60"].key).toBe(
      "0e8473efac53dd2f025b7142d7e4986a",
    );
    expect(ADSTERRA_BANNERS["300x250"].key).toBe(
      "53fcb424dcbfad663e9ce49459f45635",
    );
    expect(ADSTERRA_BANNERS["728x90"].key).toBe(
      "6f8a2109c1800d56e96a3860a76148b7",
    );

    expect(ADSTERRA_BANNERS["728x90"].invokeScriptUrl).toBe(
      "https://bauval.org/22/6f8a2109c1800d56e96a3860a76148b7",
    );
    expect(ADSTERRA_BANNERS["728x90"].enabled).toBe(true);

    for (const banner of Object.values(ADSTERRA_BANNERS)) {
      expect(banner.format).toBe("iframe");
      expect(banner.params).toEqual({});
      if (banner.id !== "728x90") {
        expect(banner.invokeScriptUrl).toBe("");
        expect(banner.enabled).toBe(false);
      }
    }

    expect(getIncompleteAdsterraBanners()).toHaveLength(5);
    expect(ADSTERRA_NATIVE_BANNER.containerId).toBe(
      "container-4450e4289b4eae9cabcf57f2d7ede996",
    );
    expect(ADSTERRA_NATIVE_BANNER.scriptUrl).toBe(
      "https://bauval.org/21/4450e4289b4eae9cabcf57f2d7ede996",
    );
    expect(ADSTERRA_SOCIAL_BAR.scriptUrl).toBe(
      "https://bauval.org/14/5768e0c5d49d977ea8f5804c1d861db5",
    );
    expect(ADSTERRA_POPUNDER.scriptUrl).toBe(
      "https://abscloud.org/1/eaf72c967f47b1333b24cf8ea3bfa975",
    );
    expect(ADSTERRA_SMARTLINK.url).toBe("");
  });
});

describe("Adsterra Security, Isolation & Responsive Selection", () => {
  it("never permits ads on workspace routes and enforces HTTPS origin allowlists", () => {
    expect(isWorkspaceRoute("/workspace/merge-pdf/")).toBe(true);
    expect(isAllowedPublicAdRoute("/workspace/merge-pdf/")).toBe(false);
    expect(isAllowedPublicAdRoute("/")).toBe(true);
    expect(isAllowedPublicAdRoute("/merge-pdf/")).toBe(true);
    expect(
      isLiveAdsterraActive({
        pathname: "/workspace/merge-pdf/",
        consentGranted: true,
      }),
    ).toBe(false);

    expect(
      isSafeAdsterraScriptUrl(
        "https://bauval.org/21/4450e4289b4eae9cabcf57f2d7ede996",
      ),
    ).toBe(true);
    expect(isSafeAdsterraScriptUrl("http://bauval.org/insecure.js")).toBe(
      false,
    );
    expect(isSafeAdsterraScriptUrl("https://evil.example.com/ad.js")).toBe(
      false,
    );
    expect(
      isSafeAdsterraLinkUrl(
        "https://araplhn.org/4/38b96d9a2df1273a4e9455c70fdc8c92",
      ),
    ).toBe(true);
  });

  it("refuses to build srcDoc for incomplete banners and isolates complete banners", () => {
    expect(buildIsolatedBannerSrcDoc(ADSTERRA_BANNERS["300x250"])).toBeNull();

    const srcDoc = buildIsolatedBannerSrcDoc(ADSTERRA_BANNERS["728x90"]);
    expect(srcDoc).toContain("window.atOptions");
    expect(srcDoc).toContain("6f8a2109c1800d56e96a3860a76148b7");
    expect(srcDoc).toContain(
      "https://bauval.org/22/6f8a2109c1800d56e96a3860a76148b7",
    );
  });

  it("selects ad sizes based on container width and enforces max 2 slots + unique container IDs", () => {
    expect(selectResponsiveAdSizeForContainer("HOME_TOP", 1200)).toBe("728x90");
    expect(selectResponsiveAdSizeForContainer("HOME_TOP", 800)).toBe("468x60");
    expect(selectResponsiveAdSizeForContainer("HOME_TOP", 360)).toBe("320x50");
    expect(selectResponsiveAdSizeForContainer("HOME_TOP", 280)).toBeNull();

    const coordinator = new AdPageSlotCoordinator();
    expect(coordinator.claimSlot("HOME_TOP")).toBe(true);
    expect(coordinator.claimSlot("HOME_CONTENT")).toBe(true);
    expect(coordinator.claimSlot("HOME_BOTTOM")).toBe(false);

    expect(
      coordinator.claimContainerId(
        "container-4450e4289b4eae9cabcf57f2d7ede996",
      ),
    ).toBe(true);
    expect(
      coordinator.claimContainerId(
        "container-4450e4289b4eae9cabcf57f2d7ede996",
      ),
    ).toBe(false);
  });

  it("falls back to a configured banner only when it fits the placement", () => {
    const onlyLeaderboard = (size: string) => size === "728x90";
    const onlyNative = (size: string) => size === "native-4x1";

    expect(
      selectResponsiveAdSizeForContainer("TOOL_TOP", 752, onlyLeaderboard),
    ).toBe("728x90");
    expect(
      selectResponsiveAdSizeForContainer("TOOL_TOP", 700, onlyLeaderboard),
    ).toBeNull();
    expect(
      selectResponsiveAdSizeForContainer("TOOL_CONTENT", 320, onlyNative),
    ).toBe("native-4x1");
  });

  it("enforces privacy-protective ad modes and regional detection without assuming Adsterra is cookieless", () => {
    expect(AD_PROVIDER_CAPABILITIES.adsterra.supportsCookielessContextual).toBe(
      false,
    );
    expect(AD_PROVIDER_CAPABILITIES.adsterra.supportsLimitedNoConsent).toBe(
      false,
    );
    expect(
      AD_PROVIDER_CAPABILITIES.adsterra.requiresConsentForTrackingScripts,
    ).toBe(true);

    expect(detectVisitorRegion("Asia/Kolkata")).toBe("IN");
    expect(detectVisitorRegion("Europe/London")).toBe("UK");
    expect(detectVisitorRegion("Europe/Berlin")).toBe("EEA");
    expect(detectVisitorRegion("America/New_York")).toBe("US");
    expect(detectVisitorRegion("Asia/Tokyo")).toBe("GLOBAL");

    expect(
      resolveEffectiveAdPrivacyMode({
        isWorkspace: true,
        isPublicRouteAllowed: false,
        advertisingConsentGranted: true,
        region: "US",
      }),
    ).toBe("DISABLED");

    expect(
      resolveEffectiveAdPrivacyMode({
        isWorkspace: false,
        isPublicRouteAllowed: true,
        advertisingConsentGranted: false,
        region: "EEA",
      }),
    ).toBe("DISABLED");

    expect(ADS_FEATURE_FLAGS.mandatoryAdGate).toBe(false);
    expect(ADS_FEATURE_FLAGS.workspaceAdsEnabled).toBe(false);
  });
});
