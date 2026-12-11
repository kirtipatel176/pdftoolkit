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
  | "468x60"
  | "336x280"
  | "300x250"
  | "300x600"
  | "160x600"
  | "160x300"
  | "320x50"
  | "320x100"
  | "native-4x1";

export interface AdDimensions {
  width: number;
  height: number;
}

export type AdProviderId =
  | "adsterra"
  | "adsense"
  | "gam"
  | "video-interstitial"
  | "none";

export type AdsterraFormat =
  | "banner"
  | "native-banner"
  | "social-bar"
  | "popunder"
  | "smartlink";

export type AdsterraBannerUnitId =
  | "160x600"
  | "160x300"
  | "320x50"
  | "468x60"
  | "300x250"
  | "728x90";

export interface AdsterraBannerConfig {
  readonly id: AdsterraBannerUnitId;
  readonly key: string;
  readonly format: "iframe";
  readonly width: number;
  readonly height: number;
  readonly params: Readonly<Record<string, never>>;
  /** Complete provider-issued invoke script URL (empty until supplied). */
  readonly invokeScriptUrl: string;
  readonly enabled: boolean;
}

export interface AdsterraNativeBannerConfig {
  readonly scriptUrl: string;
  readonly containerId: string;
  readonly async: true;
  readonly fetchPriority: "high";
  readonly dataCfAsync: "false";
  readonly layout: "4:1";
  readonly enabled: boolean;
}

export interface AdsterraScriptUnitConfig {
  readonly scriptUrl: string;
  readonly dataCfAsync: "false";
  readonly enabled: boolean;
}

export interface AdsterraSmartlinkConfig {
  readonly url: string;
  readonly label: string;
  readonly rel: string;
  readonly enabled: boolean;
}

export type AdLifecycleState =
  | "IDLE"
  | "CONSENT_REQUIRED"
  | "ELIGIBILITY_CHECK"
  | "CONSENT_CHECK"
  | "INITIALIZING"
  | "LOADING"
  | "READY"
  | "DISPLAYING"
  | "DISPLAYED"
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
  preferNativeOnDesktop?: boolean;
}

export interface AdvertisementConsentState {
  personalizedAdsAllowed: boolean;
  measurementAllowed: boolean;
  consentUpdatedAt: string | null;
}

export type AdPrivacyMode = "DISABLED" | "CONTEXTUAL" | "LIMITED" | "STANDARD";

export type AdRegionCode = "IN" | "EEA" | "UK" | "US" | "GLOBAL";

export type ConsentDecisionStatus =
  | "pending"
  | "accepted_all"
  | "rejected_optional"
  | "custom";

export interface AdProviderPrivacyCapabilities {
  readonly provider: AdProviderId;
  readonly supportsCookielessContextual: boolean;
  readonly supportsLimitedNoConsent: boolean;
  readonly requiresConsentForTrackingScripts: boolean;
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
