import type {
  AdPrivacyMode,
  AdProviderId,
  AdProviderPrivacyCapabilities,
  AdRegionCode,
} from "@pdftoolkit/types";

declare const process: {
  readonly env: {
    readonly NEXT_PUBLIC_ADS_ENABLED?: string;
    readonly NEXT_PUBLIC_ADS_PROVIDER?: string;
    readonly NEXT_PUBLIC_CONTEXTUAL_ADS_ENABLED?: string;
    readonly NEXT_PUBLIC_LIMITED_ADS_ENABLED?: string;
    readonly NEXT_PUBLIC_PERSONALIZED_ADS_ENABLED?: string;
    readonly NEXT_PUBLIC_ADSTERRA_BANNERS_ENABLED?: string;
    readonly NEXT_PUBLIC_ADSTERRA_NATIVE_ENABLED?: string;
    readonly NEXT_PUBLIC_ADSTERRA_SOCIAL_BAR_ENABLED?: string;
    readonly NEXT_PUBLIC_ADSTERRA_POPUNDER_ENABLED?: string;
    readonly NEXT_PUBLIC_ADSTERRA_SMARTLINK_ENABLED?: string;
    readonly NEXT_PUBLIC_VIDEO_ADS_ENABLED?: string;
    readonly NEXT_PUBLIC_AUTO_DOWNLOAD?: string;
    readonly NEXT_PUBLIC_ADS_EMERGENCY_KILL_SWITCH?: string;
    readonly NEXT_PUBLIC_DIRECT_SPONSOR_NAME?: string;
    readonly NEXT_PUBLIC_DIRECT_SPONSOR_URL?: string;
    readonly NEXT_PUBLIC_REQUIRE_CONSENT_FOR_DOWNLOAD?: string;
  };
};

function parseFlag(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined) return fallback;
  const norm = value.trim().toLowerCase();
  if (norm === "true" || norm === "1") return true;
  if (norm === "false" || norm === "0") return false;
  return fallback;
}

export const ADS_FEATURE_FLAGS = {
  enabled: parseFlag(process.env.NEXT_PUBLIC_ADS_ENABLED, false),
  provider: (process.env.NEXT_PUBLIC_ADS_PROVIDER?.trim() || "adsterra") as "adsterra" | "none",
  contextualAdsEnabled: parseFlag(process.env.NEXT_PUBLIC_CONTEXTUAL_ADS_ENABLED, false),
  limitedAdsEnabled: parseFlag(process.env.NEXT_PUBLIC_LIMITED_ADS_ENABLED, false),
  personalizedAdsEnabled: parseFlag(process.env.NEXT_PUBLIC_PERSONALIZED_ADS_ENABLED, true),
  bannersEnabled: parseFlag(process.env.NEXT_PUBLIC_ADSTERRA_BANNERS_ENABLED, true),
  nativeBannerEnabled: parseFlag(process.env.NEXT_PUBLIC_ADSTERRA_NATIVE_ENABLED, true),
  socialBarEnabled: parseFlag(process.env.NEXT_PUBLIC_ADSTERRA_SOCIAL_BAR_ENABLED, false),
  popunderEnabled: parseFlag(process.env.NEXT_PUBLIC_ADSTERRA_POPUNDER_ENABLED, false),
  smartlinkEnabled: parseFlag(process.env.NEXT_PUBLIC_ADSTERRA_SMARTLINK_ENABLED, false),
  videoAdsEnabled: parseFlag(process.env.NEXT_PUBLIC_VIDEO_ADS_ENABLED, false),
  mandatoryAdGate: false,
  automaticDownload: parseFlag(process.env.NEXT_PUBLIC_AUTO_DOWNLOAD, false),
  workspaceAdsEnabled: false,
  maxDisplayAdsPerPage: 2,
  lazyLoading: true,
  consentRequiredWhereApplicable: true,
  requireConsentForDownload: parseFlag(process.env.NEXT_PUBLIC_REQUIRE_CONSENT_FOR_DOWNLOAD, true),
  emergencyKillSwitch: parseFlag(process.env.NEXT_PUBLIC_ADS_EMERGENCY_KILL_SWITCH, false),
} as const;

/**
 * Returns true when advertising cookie acceptance is required before downloading.
 * Never enforces a cookie-wall restriction in EEA or UK where GDPR/UK GDPR invalidates forced consent.
 */
export function requiresAdvertisingConsentForDownload(region: AdRegionCode): boolean {
  if (!ADS_FEATURE_FLAGS.enabled || ADS_FEATURE_FLAGS.emergencyKillSwitch) {
    return false;
  }
  if (!ADS_FEATURE_FLAGS.requireConsentForDownload) {
    return false;
  }
  if (region === "EEA" || region === "UK") {
    return false;
  }
  return true;
}

export const DIRECT_SPONSOR = {
  name: process.env.NEXT_PUBLIC_DIRECT_SPONSOR_NAME?.trim() ?? "",
  url: process.env.NEXT_PUBLIC_DIRECT_SPONSOR_URL?.trim() ?? "",
} as const;

export const AD_PROVIDER_CAPABILITIES: Record<
  AdProviderId,
  AdProviderPrivacyCapabilities
> = {
  adsterra: {
    provider: "adsterra",
    // Adsterra scripts are not verified cookieless/tracking-free, so they must not load without consent.
    supportsCookielessContextual: false,
    supportsLimitedNoConsent: false,
    requiresConsentForTrackingScripts: true,
  },
  adsense: {
    provider: "adsense",
    supportsCookielessContextual: false,
    supportsLimitedNoConsent: false,
    requiresConsentForTrackingScripts: true,
  },
  gam: {
    provider: "gam",
    supportsCookielessContextual: false,
    supportsLimitedNoConsent: false,
    requiresConsentForTrackingScripts: true,
  },
  "video-interstitial": {
    provider: "video-interstitial",
    supportsCookielessContextual: false,
    supportsLimitedNoConsent: false,
    requiresConsentForTrackingScripts: true,
  },
  none: {
    provider: "none",
    supportsCookielessContextual: false,
    supportsLimitedNoConsent: false,
    requiresConsentForTrackingScripts: true,
  },
};

const EEA_TIMEZONE_PREFIXES = [
  "Europe/Amsterdam",
  "Europe/Athens",
  "Europe/Berlin",
  "Europe/Brussels",
  "Europe/Bucharest",
  "Europe/Budapest",
  "Europe/Copenhagen",
  "Europe/Dublin",
  "Europe/Helsinki",
  "Europe/Lisbon",
  "Europe/Madrid",
  "Europe/Oslo",
  "Europe/Paris",
  "Europe/Prague",
  "Europe/Rome",
  "Europe/Stockholm",
  "Europe/Vienna",
  "Europe/Warsaw",
];

export function detectVisitorRegion(timeZone?: string): AdRegionCode {
  const tz =
    timeZone ??
    (typeof Intl !== "undefined"
      ? Intl.DateTimeFormat().resolvedOptions().timeZone
      : "");
  if (!tz) return "GLOBAL";
  if (tz === "Asia/Kolkata" || tz === "Asia/Calcutta") return "IN";
  if (tz === "Europe/London") return "UK";
  if (EEA_TIMEZONE_PREFIXES.some((prefix) => tz.startsWith(prefix))) {
    return "EEA";
  }
  if (tz.startsWith("America/")) return "US";
  return "GLOBAL";
}

export function resolveEffectiveAdPrivacyMode(params: {
  isWorkspace: boolean;
  isPublicRouteAllowed: boolean;
  advertisingConsentGranted: boolean;
  region: AdRegionCode;
  provider?: AdProviderId;
}): AdPrivacyMode {
  const provider = params.provider ?? ADS_FEATURE_FLAGS.provider;
  if (
    params.isWorkspace ||
    !params.isPublicRouteAllowed ||
    ADS_FEATURE_FLAGS.emergencyKillSwitch ||
    !ADS_FEATURE_FLAGS.enabled ||
    provider === "none"
  ) {
    return "DISABLED";
  }

  const capabilities = AD_PROVIDER_CAPABILITIES[provider];

  if (params.advertisingConsentGranted && ADS_FEATURE_FLAGS.personalizedAdsEnabled) {
    return "STANDARD";
  }

  // Without optional advertising consent, only allow verified cookieless contextual/limited modes.
  // In EEA/UK or when provider requires consent for tracking scripts, stay DISABLED.
  if (
    capabilities.supportsCookielessContextual &&
    ADS_FEATURE_FLAGS.contextualAdsEnabled &&
    params.region !== "EEA" &&
    params.region !== "UK"
  ) {
    return "CONTEXTUAL";
  }

  if (
    capabilities.supportsLimitedNoConsent &&
    ADS_FEATURE_FLAGS.limitedAdsEnabled &&
    params.region !== "EEA" &&
    params.region !== "UK"
  ) {
    return "LIMITED";
  }

  return "DISABLED";
}
