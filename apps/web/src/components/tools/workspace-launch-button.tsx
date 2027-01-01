"use client";

import { trackEvent } from "@pdftoolkit/analytics";
import { useAdvertisementContext } from "@/components/ads/advertisement-provider";

import * as React from "react";
import { DEVICE_PROCESSING_LIMITS } from "@pdftoolkit/config";
import { getToolById } from "@pdftoolkit/tool-registry";
import { detectClientDeviceLimits } from "@/lib/device-limits";
import { getPdfToolInputLimits } from "./pdf-tool-limits";
import { Upload } from "lucide-react";

const noopSubscribe = () => () => {};

export function UploadLimits({ toolId }: { toolId: string }) {
  const device = React.useSyncExternalStore(
    noopSubscribe,
    detectClientDeviceLimits,
    () => DEVICE_PROCESSING_LIMITS.desktop,
  );
  const tool = getToolById(toolId);
  if (!tool) return null;
  return (
    <>
      <span className="font-semibold">Device limits</span> ·{" "}
      {getPdfToolInputLimits(tool, device).text}
    </>
  );
}

export function parseCompressTargetQuery(
  search: string,
  minBytes = 10_000,
): { target: number; unit: "kb" | "mb" } | null {
  if (!search) return null;
  const params = new URLSearchParams(search);
  const rawTarget = params.get("target");
  const rawUnit = params.get("unit")?.toLowerCase();
  if (!rawTarget || (rawUnit !== "kb" && rawUnit !== "mb")) return null;
  const targetNum = Number(rawTarget);
  if (!Number.isFinite(targetNum) || targetNum <= 0) return null;
  const bytes = rawUnit === "mb" ? targetNum * 1_000_000 : targetNum * 1_000;
  if (bytes < minBytes || bytes > 20_000_000) return null;
  return { target: targetNum, unit: rawUnit };
}

interface WorkspaceLaunchButtonProps {
  slug: string;
  label: string;
}

export function WorkspaceLaunchButton({
  slug,
  label,
}: WorkspaceLaunchButtonProps) {
  const { analyticsConsentGranted } = useAdvertisementContext();
  const search = React.useSyncExternalStore(
    noopSubscribe,
    () => window.location.search,
    () => "",
  );

  const parsedTarget =
    slug === "compress-pdf" ||
    slug === "compress-image" ||
    slug === "resize-image"
      ? parseCompressTargetQuery(search)
      : null;
  const href = parsedTarget
    ? `/workspace/${slug}/?target=${parsedTarget.target}&unit=${parsedTarget.unit}`
    : `/workspace/${slug}/`;

  return (
    // Load a new document so the workspace response's CSP takes effect.
    <a
      href={href}
      onClick={() =>
        trackEvent(
          { event: "tool_selected", toolId: slug },
          analyticsConsentGranted,
        )
      }
      className="inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-[10px] bg-[var(--color-action)] px-6 text-base font-semibold text-white hover:bg-[var(--color-primary-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-action)] sm:w-auto sm:min-w-[232px]"
    >
      <Upload className="size-[18px] shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </a>
  );
}
