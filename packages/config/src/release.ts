declare const process: {
  readonly env: {
    readonly NEXT_PUBLIC_RELEASE_SCOPE?: string;
    readonly NEXT_PUBLIC_ENABLE_IMAGE_TOOLS?: string;
    readonly NEXT_PUBLIC_ENABLE_APPLICATION_TOOLS?: string;
    readonly NEXT_PUBLIC_ENABLE_ADVANCED_PDF_PRESETS?: string;
    readonly NEXT_PUBLIC_ADS_ENABLED?: string;
    readonly NEXT_PUBLIC_ENABLE_VIDEO_ADS?: string;
  };
};

export type ReleaseScope = "pdf-only" | "pdf-and-image" | "full";

function parseBooleanFlag(
  envValue: string | undefined,
  defaultValue: boolean
): boolean {
  if (envValue === undefined) return defaultValue;
  const normalized = envValue.trim().toLowerCase();
  if (normalized === "true" || normalized === "1") return true;
  if (normalized === "false" || normalized === "0") return false;
  return defaultValue;
}

const rawScope = process.env.NEXT_PUBLIC_RELEASE_SCOPE?.trim().toLowerCase();
const releaseScope: ReleaseScope =
  rawScope === "pdf-only"
    ? "pdf-only"
    : rawScope === "full"
      ? "full"
      : "pdf-and-image";

export const RELEASE_CONFIG = {
  RELEASE_SCOPE: releaseScope,
  ENABLE_PDF_TOOLS: true,
  ENABLE_IMAGE_TOOLS:
    releaseScope !== "pdf-only" &&
    parseBooleanFlag(process.env.NEXT_PUBLIC_ENABLE_IMAGE_TOOLS, true),
  ENABLE_APPLICATION_TOOLS:
    releaseScope === "full" &&
    parseBooleanFlag(process.env.NEXT_PUBLIC_ENABLE_APPLICATION_TOOLS, false),
  ENABLE_ADVANCED_PDF_PRESETS: parseBooleanFlag(
    process.env.NEXT_PUBLIC_ENABLE_ADVANCED_PDF_PRESETS,
    false
  ),
  ENABLE_LIVE_ADVERTISEMENTS: parseBooleanFlag(
    process.env.NEXT_PUBLIC_ADS_ENABLED,
    false
  ),
  ENABLE_VIDEO_ADVERTISEMENTS: parseBooleanFlag(
    process.env.NEXT_PUBLIC_ENABLE_VIDEO_ADS,
    false
  ),
  ENABLE_AUTOMATIC_DOWNLOAD: false,
  ENABLE_USER_ACCOUNTS: false,
  ENABLE_PAYMENTS: false,
  ENABLE_BACKEND_PROCESSING: false,
} as const;
