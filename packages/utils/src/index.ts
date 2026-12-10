import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merges conditional class names and resolves Tailwind utility conflicts.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Formats a byte count using decimal units (KB, MB, GB) consistent with PDFToolkit limits.
 */
export function formatDecimalBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"] as const;
  const exponent = Math.min(Math.floor(Math.log10(bytes) / 3), units.length - 1);
  const value = bytes / 1000 ** exponent;
  const formatted = exponent === 0 ? String(Math.round(value)) : value.toFixed(value >= 10 ? 1 : 2);
  return `${formatted} ${units[exponent]}`;
}

/**
 * Sanitizes a user-provided output filename and ensures the expected extension.
 */
export function sanitizeOutputFilename(rawName: string, extension: string): string {
  const cleanExt = extension.replace(/^\.+/, "").toLowerCase();
  const base = rawName
    .trim()
    .replace(/[<>:"/\\|?*\u0000-\u001f]+/g, "-")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  const fallback = base.length > 0 ? base : "document";
  const suffix = `.${cleanExt}`;
  return fallback.toLowerCase().endsWith(suffix) ? fallback : `${fallback}${suffix}`;
}
