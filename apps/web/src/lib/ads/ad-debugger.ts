import type { AdPlacementId } from "@pdftoolkit/types";

export type AdDebugEventType =
  | "containerMounted"
  | "scriptRequested"
  | "scriptLoaded"
  | "scriptFailed"
  | "iframeCreated"
  | "cspViolation"
  | "unavailable"
  | "cleanup";

export interface AdDebugRecord {
  placementId: AdPlacementId;
  pathname?: string;
  routeEligible?: boolean;
  deviceEligible?: boolean;
  enabled: boolean;
  containerMounted: boolean;
  containerDimensions?: string;
  scriptRequested: boolean;
  scriptLoaded: boolean;
  scriptFailed: boolean;
  iframeCreated: boolean;
  cspViolation: boolean;
  unavailable: boolean;
  cleanup: boolean;
  lastEvent?: AdDebugEventType;
  detail?: string;
  updatedAt: string;
}

const debugStore = new Map<AdPlacementId, AdDebugRecord>();

export function isAdDebugEnabled(): boolean {
  if (typeof window === "undefined") return false;
  return (
    process.env.NODE_ENV === "development" ||
    process.env.NEXT_PUBLIC_ADS_DEBUG === "true"
  );
}

export function recordAdDebugEvent(
  placementId: AdPlacementId,
  event: AdDebugEventType,
  options?: { enabled?: boolean; detail?: string }
): void {
  if (!isAdDebugEnabled()) return;

  const existing: AdDebugRecord = debugStore.get(placementId) ?? {
    placementId,
    enabled: options?.enabled ?? true,
    containerMounted: false,
    scriptRequested: false,
    scriptLoaded: false,
    scriptFailed: false,
    iframeCreated: false,
    cspViolation: false,
    unavailable: false,
    cleanup: false,
    updatedAt: new Date().toISOString(),
  };

  const next: AdDebugRecord = {
    ...existing,
    enabled: options?.enabled ?? existing.enabled,
    [event]: true,
    lastEvent: event,
    detail: options?.detail ?? existing.detail,
    updatedAt: new Date().toISOString(),
  };

  debugStore.set(placementId, next);
}

export function getAdDebugSnapshot(): readonly AdDebugRecord[] {
  if (!isAdDebugEnabled()) return [];
  return Array.from(debugStore.values());
}

export function resetAdDebugSnapshot(): void {
  debugStore.clear();
}
