"use client";

import * as React from "react";
import { ADS_FEATURE_FLAGS, detectVisitorRegion } from "@pdftoolkit/config";
import type { AdRegionCode, ConsentDecisionStatus } from "@pdftoolkit/types";

const CONSENT_STORAGE_KEY = "pdftoolkit_ad_consent_v1";
const CONSENT_CHANGE_EVENT = "pdftoolkit-ad-consent-change";

interface StoredConsentPreferences {
  status: ConsentDecisionStatus;
  advertising: boolean;
  analytics: boolean;
}

const DEFAULT_PENDING: StoredConsentPreferences = {
  status: "pending",
  advertising: false,
  analytics: false,
};

let memoryFallback: StoredConsentPreferences | null = null;

function serializePreferences(prefs: StoredConsentPreferences): string {
  return JSON.stringify(prefs);
}

function parsePreferences(raw: string | null): StoredConsentPreferences {
  if (!raw || raw === "pending") return DEFAULT_PENDING;
  if (raw === "granted") {
    return { status: "accepted_all", advertising: true, analytics: true };
  }
  if (raw === "declined") {
    return { status: "rejected_optional", advertising: false, analytics: false };
  }
  try {
    const parsed = JSON.parse(raw) as Partial<StoredConsentPreferences>;
    return {
      status:
        parsed.status === "accepted_all" ||
        parsed.status === "rejected_optional" ||
        parsed.status === "custom"
          ? parsed.status
          : "pending",
      advertising:
        (parsed.status === "accepted_all" || parsed.status === "custom") &&
        parsed.advertising === true,
      analytics:
        (parsed.status === "accepted_all" || parsed.status === "custom") &&
        parsed.analytics === true,
    };
  } catch {
    return DEFAULT_PENDING;
  }
}

export interface AdConsentHookResult {
  consentGranted: boolean;
  analyticsConsentGranted: boolean;
  consentAnswered: boolean;
  decisionStatus: ConsentDecisionStatus;
  region: AdRegionCode;
  acceptAll: () => void;
  rejectOptional: () => void;
  savePreferences: (prefs: { advertising: boolean; analytics: boolean }) => void;
  withdrawConsent: () => void;
  grantConsent: () => void;
  declineConsent: () => void;
}

function subscribeConsent(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  window.addEventListener(CONSENT_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CONSENT_CHANGE_EVENT, callback);
  };
}

function getConsentSnapshot(): string {
  if (!ADS_FEATURE_FLAGS.consentRequiredWhereApplicable) {
    return serializePreferences({
      status: "accepted_all",
      advertising: true,
      analytics: true,
    });
  }
  if (memoryFallback) return serializePreferences(memoryFallback);
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    return serializePreferences(parsePreferences(raw));
  } catch {
    return serializePreferences(DEFAULT_PENDING);
  }
}

function getConsentServerSnapshot(): string {
  if (!ADS_FEATURE_FLAGS.consentRequiredWhereApplicable) {
    return serializePreferences({
      status: "accepted_all",
      advertising: true,
      analytics: true,
    });
  }
  return serializePreferences(DEFAULT_PENDING);
}

function persistPreferences(prefs: StoredConsentPreferences): void {
  try {
    if (prefs.status === "pending") {
      window.localStorage.removeItem(CONSENT_STORAGE_KEY);
    } else {
      window.localStorage.setItem(
        CONSENT_STORAGE_KEY,
        serializePreferences(prefs)
      );
    }
    memoryFallback = null;
  } catch {
    // Private browsing or disabled storage: keep in-memory state
    memoryFallback = prefs;
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(CONSENT_CHANGE_EVENT));
  }
}

export function useAdConsent(): AdConsentHookResult {
  const rawSnapshot = React.useSyncExternalStore(
    subscribeConsent,
    getConsentSnapshot,
    getConsentServerSnapshot
  );

  const prefs = React.useMemo(
    () => parsePreferences(rawSnapshot),
    [rawSnapshot]
  );

  const region = React.useMemo<AdRegionCode>(
    () => (typeof window === "undefined" ? "GLOBAL" : detectVisitorRegion()),
    []
  );

  const acceptAll = React.useCallback(() => {
    persistPreferences({
      status: "accepted_all",
      advertising: true,
      analytics: true,
    });
  }, []);

  const rejectOptional = React.useCallback(() => {
    persistPreferences({
      status: "rejected_optional",
      advertising: false,
      analytics: false,
    });
  }, []);

  const savePreferences = React.useCallback(
    (next: { advertising: boolean; analytics: boolean }) => {
      persistPreferences({
        status:
          next.advertising && next.analytics
            ? "accepted_all"
            : !next.advertising && !next.analytics
              ? "rejected_optional"
              : "custom",
        advertising: next.advertising,
        analytics: next.analytics,
      });
    },
    []
  );

  const withdrawConsent = React.useCallback(() => {
    persistPreferences(DEFAULT_PENDING);
  }, []);

  return {
    consentGranted: prefs.advertising,
    analyticsConsentGranted: prefs.analytics,
    consentAnswered: prefs.status !== "pending",
    decisionStatus: prefs.status,
    region,
    acceptAll,
    rejectOptional,
    savePreferences,
    withdrawConsent,
    grantConsent: acceptAll,
    declineConsent: rejectOptional,
  };
}
