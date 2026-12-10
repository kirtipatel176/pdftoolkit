declare const process:
  | { readonly env?: Record<string, string | undefined> }
  | undefined;

const env = typeof process !== "undefined" ? process.env : undefined;

function parseFlag(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined) return fallback;
  const norm = value.trim().toLowerCase();
  if (norm === "true" || norm === "1") return true;
  if (norm === "false" || norm === "0") return false;
  return fallback;
}

export const ADS_FEATURE_FLAGS = {
  enabled: parseFlag(env?.NEXT_PUBLIC_ADS_ENABLED, false),
  provider: (env?.NEXT_PUBLIC_ADS_PROVIDER?.trim() || "adsterra") as "adsterra" | "none",
  bannersEnabled: parseFlag(env?.NEXT_PUBLIC_ADSTERRA_BANNERS_ENABLED, true),
  nativeBannerEnabled: parseFlag(env?.NEXT_PUBLIC_ADSTERRA_NATIVE_ENABLED, true),
  socialBarEnabled: parseFlag(env?.NEXT_PUBLIC_ADSTERRA_SOCIAL_BAR_ENABLED, false),
  popunderEnabled: parseFlag(env?.NEXT_PUBLIC_ADSTERRA_POPUNDER_ENABLED, false),
  smartlinkEnabled: parseFlag(env?.NEXT_PUBLIC_ADSTERRA_SMARTLINK_ENABLED, false),
  videoAdsEnabled: parseFlag(env?.NEXT_PUBLIC_VIDEO_ADS_ENABLED, false),
  mandatoryAdGate: false,
  automaticDownload: parseFlag(env?.NEXT_PUBLIC_AUTO_DOWNLOAD, false),
  workspaceAdsEnabled: false,
  maxDisplayAdsPerPage: 2,
  lazyLoading: true,
  consentRequiredWhereApplicable: true,
  emergencyKillSwitch: parseFlag(env?.NEXT_PUBLIC_ADS_EMERGENCY_KILL_SWITCH, false),
} as const;
