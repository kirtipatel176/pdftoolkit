export { DownloadManager } from "@pdftoolkit/advertisement-manager";
export type { DownloadLifecycleState } from "@pdftoolkit/types";
import { sanitizeOutputFilename } from "@pdftoolkit/utils";

function isIosNonSafariBrowser(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  const isIos =
    /iPad|iPhone|iPod/i.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (!isIos) return false;
  // iOS Chrome, Firefox, Edge, and in-app WebViews ignore <a download> on blob: URLs
  return /CriOS|FxiOS|EdgiOS|FBAN|FBAV|Instagram|Line/i.test(ua);
}

/**
 * Triggers a browser download from an existing object URL, keeping the anchor
 * mounted briefly so iOS Safari's native "Do you want to download?" popup
 * does not get cancelled by synchronous DOM removal.
 */
export function triggerObjectUrlDownload(
  objectUrl: string,
  filename: string,
): boolean {
  if (typeof document === "undefined" || !objectUrl) return false;
  let anchor: HTMLAnchorElement | undefined;
  try {
    const ext = filename.includes(".")
      ? (filename.split(".").pop() ?? "pdf")
      : "pdf";
    const safeName = sanitizeOutputFilename(filename, ext);
    const link = document.createElement("a");
    anchor = link;
    link.href = objectUrl;
    link.download = safeName;
    link.rel = "noopener noreferrer";
    link.style.display = "none";
    if (isIosNonSafariBrowser()) {
      link.target = "_blank";
    }
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
      link.remove();
    }, 2000);
    return true;
  } catch {
    anchor?.remove();
    return false;
  }
}

/**
 * Triggers a client-side browser file download for a processed Blob or Uint8Array
 * and schedules object URL revocation after a safe delay for mobile browsers.
 */
export function triggerBrowserDownload(
  data: Blob | Uint8Array,
  filename: string,
  mimeType = "application/pdf",
): boolean {
  if (
    typeof document === "undefined" ||
    !data ||
    !(data instanceof Blob ? data.size : data.byteLength)
  )
    return false;
  try {
    const blob =
      data instanceof Blob
        ? data
        : new Blob([data.slice()], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const requested = triggerObjectUrlDownload(url, filename);
    if (requested) setTimeout(() => URL.revokeObjectURL(url), 60_000);
    else URL.revokeObjectURL(url);
    return requested;
  } catch {
    return false;
  }
}
