import {
  AD_PLACEMENTS,
  AD_SIZE_DIMENSIONS,
  ADS_FEATURE_FLAGS,
} from "@pdftoolkit/config";
import type {
  AdPlacementId,
  AdSize,
  AdsterraBannerUnitId,
} from "@pdftoolkit/types";

export function selectResponsiveAdSizeForContainer(
  placement: AdPlacementId,
  containerWidth: number,
  isSizeAvailable?: (size: AdSize) => boolean
): AdSize | null {
  const config = AD_PLACEMENTS[placement];
  if (!config.enabled || containerWidth <= 0) return null;

  const candidates: AdSize[] = [];
  if (containerWidth >= 1024) {
    candidates.push(config.desktopSize);
    if (config.tabletSize) candidates.push(config.tabletSize);
    candidates.push(config.mobileSize);
  } else if (containerWidth >= 768) {
    if (config.tabletSize) candidates.push(config.tabletSize);
    candidates.push(config.mobileSize);
  } else {
    candidates.push(config.mobileSize);
  }

  // A wider unit may still fit between the responsive breakpoints when the
  // preferred smaller unit has not been configured.
  if (config.desktopSize !== "native-4x1" || config.preferNativeOnDesktop) {
    candidates.push(config.desktopSize);
  }
  if (config.tabletSize) candidates.push(config.tabletSize);
  for (const size of new Set(candidates)) {
    if (isSizeAvailable && !isSizeAvailable(size)) {
      continue;
    }
    if (size === "native-4x1") {
      if (containerWidth >= 300) return size;
      continue;
    }
    const dims = AD_SIZE_DIMENSIONS[size];
    if (dims && dims.width <= containerWidth) {
      return size;
    }
  }

  return null;
}

export function isAdsterraBannerUnitId(
  size: AdSize
): size is AdsterraBannerUnitId {
  return (
    size === "160x600" ||
    size === "160x300" ||
    size === "320x50" ||
    size === "468x60" ||
    size === "300x250" ||
    size === "728x90"
  );
}

export class AdPageSlotCoordinator {
  private activeSlots = new Set<AdPlacementId>();
  private activeContainers = new Set<string>();

  canClaimSlot(placement: AdPlacementId): boolean {
    if (this.activeSlots.has(placement)) return true;
    return this.activeSlots.size < ADS_FEATURE_FLAGS.maxDisplayAdsPerPage;
  }

  claimSlot(placement: AdPlacementId): boolean {
    if (!this.canClaimSlot(placement)) return false;
    this.activeSlots.add(placement);
    return true;
  }

  releaseSlot(placement: AdPlacementId): void {
    this.activeSlots.delete(placement);
  }

  claimContainerId(containerId: string): boolean {
    if (this.activeContainers.has(containerId)) return false;
    this.activeContainers.add(containerId);
    return true;
  }

  releaseContainerId(containerId: string): void {
    this.activeContainers.delete(containerId);
  }

  reset(): void {
    this.activeSlots.clear();
    this.activeContainers.clear();
  }
}
