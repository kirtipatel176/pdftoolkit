import {
  DEVICE_PROCESSING_LIMITS,
  resolveCapabilityLimits,
} from "@pdftoolkit/config";
import type { DeviceProcessingLimits } from "@pdftoolkit/types";

export function detectClientDeviceLimits(): DeviceProcessingLimits {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return DEVICE_PROCESSING_LIMITS.desktop;
  }
  const nav = navigator as Navigator & { deviceMemory?: number };
  const coarsePointer =
    typeof window.matchMedia === "function"
      ? window.matchMedia("(pointer: coarse)").matches
      : false;
  return resolveCapabilityLimits({
    hardwareConcurrency: nav.hardwareConcurrency ?? 4,
    deviceMemoryGb: nav.deviceMemory ?? 8,
    viewportWidth: Math.min(
      window.screen.width || window.innerWidth,
      window.screen.height || window.innerHeight,
    ),
    coarsePointer,
  });
}
