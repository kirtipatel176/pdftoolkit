export { DownloadManager } from "@pdftoolkit/advertisement-manager";
export type { DownloadLifecycleState } from "@pdftoolkit/types";
import { sanitizeOutputFilename } from "@pdftoolkit/utils";

/**
 * Triggers a client-side browser file download for a processed Blob or Uint8Array
 * and immediately schedules object URL revocation to prevent memory leaks.
 */
export function triggerBrowserDownload(
  data: Blob | Uint8Array,
  filename: string,
  mimeType = "application/pdf"
): void {
  if (typeof document === "undefined") return;
  const blob =
    data instanceof Blob
      ? data
      : new Blob([data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer], {
          type: mimeType,
        });
  const ext = filename.includes(".") ? filename.split(".").pop() ?? "pdf" : "pdf";
  const safeName = sanitizeOutputFilename(filename, ext);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = safeName;
  anchor.rel = "noopener noreferrer";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
