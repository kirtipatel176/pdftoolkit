"use client";

import * as React from "react";
import { ADS_FEATURE_FLAGS } from "@pdftoolkit/config";

const CONSENT_STORAGE_KEY = "pdftoolkit_ad_consent_v1";
const CONSENT_CHANGE_EVENT = "pdftoolkit-ad-consent-change";

export interface AdConsentHookResult {
  consentGranted: boolean;
  consentAnswered: boolean;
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
    return "granted";
  }
  try {
    return window.localStorage.getItem(CONSENT_STORAGE_KEY) ?? "pending";
  } catch {
    return "pending";
  }
}

function getConsentServerSnapshot(): string {
  return ADS_FEATURE_FLAGS.consentRequiredWhereApplicable
    ? "pending"
    : "granted";
}

export function useAdConsent(): AdConsentHookResult {
  const snapshot = React.useSyncExternalStore(
    subscribeConsent,
    getConsentSnapshot,
    getConsentServerSnapshot
  );

  const grantConsent = React.useCallback(() => {
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, "granted");
      window.dispatchEvent(new Event(CONSENT_CHANGE_EVENT));
    } catch {
      // Ignore storage failures
    }
  }, []);

  const declineConsent = React.useCallback(() => {
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, "declined");
      window.dispatchEvent(new Event(CONSENT_CHANGE_EVENT));
    } catch {
      // Ignore storage failures
    }
  }, []);

  return {
    consentGranted: snapshot === "granted",
    consentAnswered: snapshot === "granted" || snapshot === "declined",
    grantConsent,
    declineConsent,
  };
}
