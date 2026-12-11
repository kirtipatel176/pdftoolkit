import {
  ADS_FEATURE_FLAGS,
  ADSTERRA_BANNERS,
  ADSTERRA_NATIVE_BANNER,
  ADSTERRA_POPUNDER,
  ADSTERRA_SMARTLINK,
  ADSTERRA_SOCIAL_BAR,
  isAdsterraBannerComplete,
} from "@pdftoolkit/config";
import type { AdSize, AdsterraBannerUnitId } from "@pdftoolkit/types";
import { isAdsterraBannerUnitId } from "./ad-lifecycle-manager";
import { isAllowedPublicAdRoute, isSafeAdsterraLinkUrl, isSafeAdsterraScriptUrl } from "./ad-security";

export function isLiveAdsterraActive(params: {
  pathname: string | null | undefined;
  consentGranted: boolean;
}): boolean {
  if (ADS_FEATURE_FLAGS.emergencyKillSwitch) return false;
  if (!ADS_FEATURE_FLAGS.enabled) return false;
  if (ADS_FEATURE_FLAGS.provider !== "adsterra") return false;
  if (ADS_FEATURE_FLAGS.consentRequiredWhereApplicable && !params.consentGranted) {
    return false;
  }
  return isAllowedPublicAdRoute(params.pathname);
}

export function canRenderAdsterraNativeBanner(): boolean {
  return (
    ADS_FEATURE_FLAGS.nativeBannerEnabled &&
    ADSTERRA_NATIVE_BANNER.enabled &&
    isSafeAdsterraScriptUrl(ADSTERRA_NATIVE_BANNER.scriptUrl)
  );
}

export function canRenderAdsterraBannerSize(size: AdSize): boolean {
  if (!ADS_FEATURE_FLAGS.bannersEnabled) return false;
  if (!isAdsterraBannerUnitId(size)) return false;
  return (
    isAdsterraBannerComplete(size) &&
    isSafeAdsterraScriptUrl(ADSTERRA_BANNERS[size].invokeScriptUrl)
  );
}

export function getAdsterraBanner(unitId: AdsterraBannerUnitId) {
  return ADSTERRA_BANNERS[unitId];
}

export function canActivateSocialBar(): boolean {
  return (
    ADS_FEATURE_FLAGS.socialBarEnabled &&
    ADSTERRA_SOCIAL_BAR.enabled &&
    isSafeAdsterraScriptUrl(ADSTERRA_SOCIAL_BAR.scriptUrl)
  );
}

export function canActivatePopunder(): boolean {
  return (
    ADS_FEATURE_FLAGS.popunderEnabled &&
    ADSTERRA_POPUNDER.enabled &&
    isSafeAdsterraScriptUrl(ADSTERRA_POPUNDER.scriptUrl)
  );
}

export function canRenderSmartlink(): boolean {
  return (
    ADS_FEATURE_FLAGS.enabled &&
    !ADS_FEATURE_FLAGS.emergencyKillSwitch &&
    ADS_FEATURE_FLAGS.provider === "adsterra" &&
    ADS_FEATURE_FLAGS.personalizedAdsEnabled &&
    ADS_FEATURE_FLAGS.smartlinkEnabled &&
    ADSTERRA_SMARTLINK.enabled &&
    isSafeAdsterraLinkUrl(ADSTERRA_SMARTLINK.url)
  );
}
