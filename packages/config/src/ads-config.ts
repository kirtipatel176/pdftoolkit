declare const process: {
  readonly env: {
    readonly NEXT_PUBLIC_ADS_ENABLED?: string;
    readonly NEXT_PUBLIC_ADS_PROVIDER?: string;
    readonly NEXT_PUBLIC_ADSTERRA_BANNERS_ENABLED?: string;
    readonly NEXT_PUBLIC_ADSTERRA_NATIVE_ENABLED?: string;
    readonly NEXT_PUBLIC_ADSTERRA_SOCIAL_BAR_ENABLED?: string;
    readonly NEXT_PUBLIC_ADSTERRA_POPUNDER_ENABLED?: string;
    readonly NEXT_PUBLIC_ADSTERRA_SMARTLINK_ENABLED?: string;
    readonly NEXT_PUBLIC_VIDEO_ADS_ENABLED?: string;
    readonly NEXT_PUBLIC_AUTO_DOWNLOAD?: string;
    readonly NEXT_PUBLIC_ADS_EMERGENCY_KILL_SWITCH?: string;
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
  emergencyKillSwitch: parseFlag(process.env.NEXT_PUBLIC_ADS_EMERGENCY_KILL_SWITCH, false),
} as const;
