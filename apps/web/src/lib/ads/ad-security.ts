import {
  ADSTERRA_ALLOWED_LINK_ORIGINS,
  ADSTERRA_ALLOWED_SCRIPT_ORIGINS,
  DOWNLOAD_AD_CONFIG,
} from "@pdftoolkit/config";
import type { AdsterraBannerConfig } from "@pdftoolkit/types";

const HEX_KEY_PATTERN = /^[a-f0-9]{32}$/i;

export function isWorkspaceRoute(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  return DOWNLOAD_AD_CONFIG.blockedWorkspaceRoutes.some((prefix) =>
    pathname.startsWith(prefix)
  );
}

export function isAllowedPublicAdRoute(
  pathname: string | null | undefined
): boolean {
  if (!pathname || isWorkspaceRoute(pathname)) return false;
  const normalized = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  return DOWNLOAD_AD_CONFIG.allowedPublicRoutes.some(
    (route) => route === normalized
  );
}

export function isSafeAdsterraScriptUrl(rawUrl: string): boolean {
  if (!rawUrl) return false;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") return false;
    return ADSTERRA_ALLOWED_SCRIPT_ORIGINS.some(
      (origin) => parsed.origin === origin
    );
  } catch {
    return false;
  }
}

export function isSafeAdsterraLinkUrl(rawUrl: string): boolean {
  if (!rawUrl) return false;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:" || parsed.username || parsed.password) return false;
    return ADSTERRA_ALLOWED_LINK_ORIGINS.some(
      (origin) => parsed.origin === origin
    );
  } catch {
    return false;
  }
}

/**
 * Builds an isolated HTML document for srcDoc iframe rendering so each
 * fixed-size Adsterra banner gets its own window.atOptions scope without
 * colliding with other slots or accessing parent-page DOM/file state.
 */
export function buildIsolatedBannerSrcDoc(
  banner: AdsterraBannerConfig
): string | null {
  if (!banner.enabled || !isSafeAdsterraScriptUrl(banner.invokeScriptUrl)) {
    return null;
  }
  if (!HEX_KEY_PATTERN.test(banner.key)) {
    return null;
  }

  const configJson = JSON.stringify({
    key: banner.key,
    format: banner.format,
    height: banner.height,
    width: banner.width,
    params: {},
  });

  const escapedSrc = banner.invokeScriptUrl.replace(/"/g, "&quot;");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>html,body{margin:0;padding:0;overflow:hidden;background:transparent;display:flex;align-items:center;justify-content:center;width:100%;height:100%;}</style>
</head>
<body>
<script>
window.atOptions = ${configJson};
const reportCreative = setInterval(() => {
  const hasVisibleMedia = Array.from(document.body.querySelectorAll('iframe, img, video, canvas')).some((element) => {
    const { width, height } = element.getBoundingClientRect();
    return width > 20 && height > 20 && getComputedStyle(element).visibility === 'visible' &&
      (!(element instanceof HTMLImageElement) || element.naturalWidth > 0);
  });
  if (hasVisibleMedia || document.body.innerText.trim()) {
    clearInterval(reportCreative);
    window.parent.postMessage('pdftoolkit:banner-rendered', '*');
  }
}, 100);
</script>
<script data-cfasync="false" src="${escapedSrc}"></script>
</body>
</html>`;
}
