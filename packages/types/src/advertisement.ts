export type AdPlacementId =
  | "HOME_TOP"
  | "HOME_CONTENT"
  | "HOME_BOTTOM"
  | "TOOL_TOP"
  | "TOOL_SIDEBAR"
  | "TOOL_CONTENT"
  | "TOOL_BOTTOM"
  | "DOWNLOAD_TRANSITION";

export type AdSize =
  | "970x90"
  | "728x90"
  | "336x280"
  | "300x250"
  | "300x600"
  | "320x50"
  | "320x100";

export interface AdDimensions {
  width: number;
  height: number;
}

export type AdProviderId = "adsense" | "gam" | "video-interstitial" | "none";

export type AdLifecycleState =
  | "IDLE"
  | "ELIGIBILITY_CHECK"
  | "CONSENT_CHECK"
  | "INITIALIZING"
  | "LOADING"
  | "READY"
  | "DISPLAYING"
  | "COMPLETED"
  | "DISMISSED"
  | "UNAVAILABLE"
  | "BLOCKED"
  | "FAILED"
  | "CLEANED_UP";

export interface AdSlotConfig {
  placement: AdPlacementId;
  enabled: boolean;
  provider: AdProviderId;
  desktopSize: AdSize;
  tabletSize?: AdSize;
  mobileSize: AdSize;
  lazyLoad: boolean;
  label: string;
}

export interface AdvertisementConsentState {
  personalizedAdsAllowed: boolean;
  measurementAllowed: boolean;
  consentUpdatedAt: string | null;
}

export type AdLoadStatus =
  | "idle"
  | "loading"
  | "loaded"
  | "unavailable"
  | "blocked"
  | "failed"
  | "disabled";

export type DownloadWorkflowStep =
  | "file-selection"
  | "file-validation"
  | "security-inspection"
  | "user-settings"
  | "processing"
  | "output-validation"
  | "result-display"
  | "download-requested"
  | "ad-eligibility-check"
  | "ad-transition"
  | "authorized-download"
  | "cleanup";
