"use client";

import * as React from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { DOMAIN_CONFIG } from "@pdftoolkit/config";
import { useAdConsent } from "@/hooks/use-ad-consent";

const GTM_ID_PATTERN = /^GTM-[A-Z0-9]+$/i;
const GA_MEASUREMENT_ID_PATTERN = /^G-[A-Z0-9]+$/i;
const PRODUCTION_GA_MEASUREMENT_ID = "G-QFM1C4NWRK";

function subscribeToOrigin() {
  return () => {};
}

function isProductionOrigin() {
  return window.location.origin === DOMAIN_CONFIG.canonicalOrigin;
}

function getServerOriginSnapshot() {
  return false;
}

function getValidatedGtmId(): string | null {
  const raw = process.env.NEXT_PUBLIC_GTM_ID?.trim();
  return raw && GTM_ID_PATTERN.test(raw) ? raw : null;
}

function getValidatedGaMeasurementId(): string | null {
  const raw = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
  return raw && GA_MEASUREMENT_ID_PATTERN.test(raw) ? raw : null;
}

/**
 * Loads Google Tag Manager and Google Analytics 4 (gtag.js) on public pages
 * when configured via NEXT_PUBLIC_GTM_ID and/or NEXT_PUBLIC_GA_MEASUREMENT_ID.
 * Excluded on /workspace/* routes to preserve isolated CSP and privacy boundaries.
 */
export function GoogleAnalytics() {
  const pathname = usePathname();
  const { analyticsConsentGranted } = useAdConsent();
  const gtmId = getValidatedGtmId();
  const productionOrigin = React.useSyncExternalStore(
    subscribeToOrigin,
    isProductionOrigin,
    getServerOriginSnapshot,
  );
  const gaMeasurementId =
    getValidatedGaMeasurementId() ??
    (productionOrigin && !gtmId ? PRODUCTION_GA_MEASUREMENT_ID : null);
  const analyticsAllowed =
    analyticsConsentGranted && !pathname?.startsWith("/workspace");

  React.useLayoutEffect(() => {
    if (!gaMeasurementId) return;
    Reflect.set(window, `ga-disable-${gaMeasurementId}`, !analyticsAllowed);
  }, [analyticsAllowed, gaMeasurementId]);

  if (!analyticsAllowed || (!gtmId && !gaMeasurementId)) {
    return null;
  }

  const gtagInitLines = [
    "window.dataLayer = window.dataLayer || [];",
    "function gtag(){window.dataLayer.push(arguments);}",
    "gtag('js', new Date());",
    ...(gaMeasurementId
      ? [
          `gtag('config', '${gaMeasurementId}', { allow_google_signals: false, allow_ad_personalization_signals: false });`,
        ]
      : []),
  ].join("\n");

  return (
    <>
      {gtmId ? (
        <Script
          id="google-tag-manager"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`,
          }}
        />
      ) : null}

      {gaMeasurementId ? (
        <Script
          id="google-analytics-gtag"
          src={`https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`}
          strategy="afterInteractive"
        />
      ) : null}

      <Script
        id="google-analytics-init"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{ __html: gtagInitLines }}
      />
    </>
  );
}

/**
 * Noscript fallback iframe for Google Tag Manager on public pages.
 * Uses dangerouslySetInnerHTML + suppressHydrationWarning to prevent React 19
 * SSR/CSR <noscript> vs <div hidden=""> hydration mismatches.
 */
export function GoogleTagManagerNoScript() {
  const pathname = usePathname();
  const gtmId = getValidatedGtmId();

  if (pathname?.startsWith("/workspace") || !gtmId) {
    return null;
  }

  return (
    <noscript
      suppressHydrationWarning
      dangerouslySetInnerHTML={{
        __html: `<iframe src="https://www.googletagmanager.com/ns.html?id=${gtmId}" height="0" width="0" style="display:none;visibility:hidden" title="Google Tag Manager"></iframe>`,
      }}
    />
  );
}
