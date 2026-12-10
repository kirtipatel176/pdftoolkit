import type {
  AdsterraBannerConfig,
  AdsterraBannerUnitId,
  AdsterraNativeBannerConfig,
  AdsterraScriptUnitConfig,
  AdsterraSmartlinkConfig,
} from "@pdftoolkit/types";

declare const process: {
  readonly env: {
    readonly NEXT_PUBLIC_ADSTERRA_BANNER_160X600_KEY?: string;
    readonly NEXT_PUBLIC_ADSTERRA_BANNER_160X600_SCRIPT_URL?: string;
    readonly NEXT_PUBLIC_ADSTERRA_BANNER_160X300_KEY?: string;
    readonly NEXT_PUBLIC_ADSTERRA_BANNER_160X300_SCRIPT_URL?: string;
    readonly NEXT_PUBLIC_ADSTERRA_BANNER_320X50_KEY?: string;
    readonly NEXT_PUBLIC_ADSTERRA_BANNER_320X50_SCRIPT_URL?: string;
    readonly NEXT_PUBLIC_ADSTERRA_BANNER_468X60_KEY?: string;
    readonly NEXT_PUBLIC_ADSTERRA_BANNER_468X60_SCRIPT_URL?: string;
    readonly NEXT_PUBLIC_ADSTERRA_BANNER_300X250_KEY?: string;
    readonly NEXT_PUBLIC_ADSTERRA_BANNER_300X250_SCRIPT_URL?: string;
    readonly NEXT_PUBLIC_ADSTERRA_BANNER_728X90_KEY?: string;
    readonly NEXT_PUBLIC_ADSTERRA_BANNER_728X90_SCRIPT_URL?: string;
    readonly NEXT_PUBLIC_ADSTERRA_NATIVE_SCRIPT_URL?: string;
    readonly NEXT_PUBLIC_ADSTERRA_NATIVE_CONTAINER_ID?: string;
    readonly NEXT_PUBLIC_ADSTERRA_SOCIAL_BAR_SCRIPT_URL?: string;
    readonly NEXT_PUBLIC_ADSTERRA_POPUNDER_SCRIPT_URL?: string;
    readonly NEXT_PUBLIC_ADSTERRA_SMARTLINK_URL?: string;
  };
};

function cleanEnvUrl(value: string | undefined): string {
  const trimmed = value?.trim() ?? "";
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" ? parsed.toString() : "";
  } catch {
    return "";
  }
}

function cleanEnvKey(value: string | undefined, fallback: string): string {
  const trimmed = value?.trim() ?? "";
  return /^[a-f0-9]{32}$/i.test(trimmed) ? trimmed : fallback;
}

export const ADSTERRA_ALLOWED_SCRIPT_ORIGINS = [
  "https://bauval.org",
  "https://abscloud.org",
  "https://www.highperformanceformat.com",
  "https://www.topcreativeformat.com",
] as const;

export const ADSTERRA_ALLOWED_LINK_ORIGINS = [
  "https://araplhn.org",
] as const;

export const ADSTERRA_BANNERS: Record<AdsterraBannerUnitId, AdsterraBannerConfig> = {
  "160x600": {
    id: "160x600",
    key: cleanEnvKey(
      process.env.NEXT_PUBLIC_ADSTERRA_BANNER_160X600_KEY,
      "85001236569fdf488b71f0bb295d2fcd"
    ),
    format: "iframe",
    width: 160,
    height: 600,
    params: {},
    invokeScriptUrl: cleanEnvUrl(
      process.env.NEXT_PUBLIC_ADSTERRA_BANNER_160X600_SCRIPT_URL
    ),
    enabled: Boolean(
      cleanEnvUrl(process.env.NEXT_PUBLIC_ADSTERRA_BANNER_160X600_SCRIPT_URL)
    ),
  },
  "160x300": {
    id: "160x300",
    key: cleanEnvKey(
      process.env.NEXT_PUBLIC_ADSTERRA_BANNER_160X300_KEY,
      "89acd2aecb59a0ef27c8119251947584"
    ),
    format: "iframe",
    width: 160,
    height: 300,
    params: {},
    invokeScriptUrl: cleanEnvUrl(
      process.env.NEXT_PUBLIC_ADSTERRA_BANNER_160X300_SCRIPT_URL
    ),
    enabled: Boolean(
      cleanEnvUrl(process.env.NEXT_PUBLIC_ADSTERRA_BANNER_160X300_SCRIPT_URL)
    ),
  },
  "320x50": {
    id: "320x50",
    key: cleanEnvKey(
      process.env.NEXT_PUBLIC_ADSTERRA_BANNER_320X50_KEY,
      "9e84a8b5a5b94c849568bf81f841b03a"
    ),
    format: "iframe",
    width: 320,
    height: 50,
    params: {},
    invokeScriptUrl: cleanEnvUrl(
      process.env.NEXT_PUBLIC_ADSTERRA_BANNER_320X50_SCRIPT_URL
    ),
    enabled: Boolean(
      cleanEnvUrl(process.env.NEXT_PUBLIC_ADSTERRA_BANNER_320X50_SCRIPT_URL)
    ),
  },
  "468x60": {
    id: "468x60",
    key: cleanEnvKey(
      process.env.NEXT_PUBLIC_ADSTERRA_BANNER_468X60_KEY,
      "0e8473efac53dd2f025b7142d7e4986a"
    ),
    format: "iframe",
    width: 468,
    height: 60,
    params: {},
    invokeScriptUrl: cleanEnvUrl(
      process.env.NEXT_PUBLIC_ADSTERRA_BANNER_468X60_SCRIPT_URL
    ),
    enabled: Boolean(
      cleanEnvUrl(process.env.NEXT_PUBLIC_ADSTERRA_BANNER_468X60_SCRIPT_URL)
    ),
  },
  "300x250": {
    id: "300x250",
    key: cleanEnvKey(
      process.env.NEXT_PUBLIC_ADSTERRA_BANNER_300X250_KEY,
      "53fcb424dcbfad663e9ce49459f45635"
    ),
    format: "iframe",
    width: 300,
    height: 250,
    params: {},
    invokeScriptUrl: cleanEnvUrl(
      process.env.NEXT_PUBLIC_ADSTERRA_BANNER_300X250_SCRIPT_URL
    ),
    enabled: Boolean(
      cleanEnvUrl(process.env.NEXT_PUBLIC_ADSTERRA_BANNER_300X250_SCRIPT_URL)
    ),
  },
  "728x90": {
    id: "728x90",
    key: cleanEnvKey(
      process.env.NEXT_PUBLIC_ADSTERRA_BANNER_728X90_KEY,
      "6f8a2109c1800d56e96a3860a76148b7"
    ),
    format: "iframe",
    width: 728,
    height: 90,
    params: {},
    invokeScriptUrl: cleanEnvUrl(
      process.env.NEXT_PUBLIC_ADSTERRA_BANNER_728X90_SCRIPT_URL
    ),
    enabled: Boolean(
      cleanEnvUrl(process.env.NEXT_PUBLIC_ADSTERRA_BANNER_728X90_SCRIPT_URL)
    ),
  },
};

export const ADSTERRA_NATIVE_BANNER: AdsterraNativeBannerConfig = {
  scriptUrl:
    cleanEnvUrl(process.env.NEXT_PUBLIC_ADSTERRA_NATIVE_SCRIPT_URL) ||
    "https://bauval.org/21/4450e4289b4eae9cabcf57f2d7ede996",
  containerId:
    process.env.NEXT_PUBLIC_ADSTERRA_NATIVE_CONTAINER_ID?.trim() ||
    "container-4450e4289b4eae9cabcf57f2d7ede996",
  async: true,
  fetchPriority: "high",
  dataCfAsync: "false",
  layout: "4:1",
  enabled: true,
};

export const ADSTERRA_SOCIAL_BAR: AdsterraScriptUnitConfig = {
  scriptUrl:
    cleanEnvUrl(process.env.NEXT_PUBLIC_ADSTERRA_SOCIAL_BAR_SCRIPT_URL) ||
    "https://bauval.org/14/5768e0c5d49d977ea8f5804c1d861db5",
  dataCfAsync: "false",
  enabled: false,
};

export const ADSTERRA_POPUNDER: AdsterraScriptUnitConfig = {
  scriptUrl:
    cleanEnvUrl(process.env.NEXT_PUBLIC_ADSTERRA_POPUNDER_SCRIPT_URL) ||
    "https://abscloud.org/1/eaf72c967f47b1333b24cf8ea3bfa975",
  dataCfAsync: "false",
  enabled: false,
};

export const ADSTERRA_SMARTLINK: AdsterraSmartlinkConfig = {
  url:
    cleanEnvUrl(process.env.NEXT_PUBLIC_ADSTERRA_SMARTLINK_URL) ||
    "https://araplhn.org/4/38b96d9a2df1273a4e9455c70fdc8c92",
  label: "Sponsored Link",
  rel: "noopener noreferrer nofollow sponsored",
  enabled: false,
};

export function isAdsterraBannerComplete(unitId: AdsterraBannerUnitId): boolean {
  const banner = ADSTERRA_BANNERS[unitId];
  return Boolean(banner.enabled && banner.invokeScriptUrl);
}

export function getIncompleteAdsterraBanners(): readonly AdsterraBannerUnitId[] {
  return (Object.keys(ADSTERRA_BANNERS) as AdsterraBannerUnitId[]).filter(
    (id) => !ADSTERRA_BANNERS[id].invokeScriptUrl
  );
}
