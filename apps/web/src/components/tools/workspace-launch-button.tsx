"use client";

import * as React from "react";
import { ArrowRight } from "lucide-react";

const noopSubscribe = () => () => {};

export function parseCompressTargetQuery(
  search: string
): { target: number; unit: "kb" | "mb" } | null {
  if (!search) return null;
  const params = new URLSearchParams(search);
  const rawTarget = params.get("target");
  const rawUnit = params.get("unit")?.toLowerCase();
  if (!rawTarget || (rawUnit !== "kb" && rawUnit !== "mb")) return null;
  const targetNum = Number(rawTarget);
  if (!Number.isFinite(targetNum) || targetNum <= 0) return null;
  const bytes = rawUnit === "mb" ? targetNum * 1_000_000 : targetNum * 1_000;
  if (bytes < 10_000 || bytes > 20_000_000) return null;
  return { target: targetNum, unit: rawUnit };
}

interface WorkspaceLaunchButtonProps {
  slug: string;
}

export function WorkspaceLaunchButton({ slug }: WorkspaceLaunchButtonProps) {
  const search = React.useSyncExternalStore(
    noopSubscribe,
    () => window.location.search,
    () => ""
  );

  const parsedTarget =
    slug === "compress-pdf" ? parseCompressTargetQuery(search) : null;
  const href = parsedTarget
    ? `/workspace/compress-pdf/?target=${parsedTarget.target}&unit=${parsedTarget.unit}`
    : `/workspace/${slug}/`;

  return (
    // Load a new document so the workspace response's CSP takes effect.
    <a
      href={href}
      className="inline-flex h-12 items-center justify-center gap-2 rounded-[var(--radius-button)] bg-[var(--color-primary)] px-6 text-sm font-semibold text-white hover:bg-[var(--color-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
    >
      <span>Select Files in Workspace</span>
      <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </a>
  );
}
