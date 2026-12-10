"use client";

import * as React from "react";

export type LinearProgressStatus =
  | "active"
  | "completed"
  | "failed"
  | "cancelled";

interface LinearProgressIndicatorProps {
  /** 0-100 when determinate; null when indeterminate */
  percent: number | null;
  variant?: "overall" | "file";
  status?: LinearProgressStatus;
  label?: string;
}

export function LinearProgressIndicator({
  percent,
  variant = "overall",
  status = "active",
  label = "Progress",
}: LinearProgressIndicatorProps) {
  const isIndeterminate = percent === null && status === "active";
  const clamped =
    status === "completed"
      ? 100
      : percent === null
      ? 0
      : Math.min(100, Math.max(0, Math.round(percent)));

  const heightClass = variant === "overall" ? "h-2" : "h-1";

  const trackBg =
    status === "completed"
      ? "bg-[var(--color-success-bg)]"
      : status === "failed"
      ? "bg-[var(--color-error-bg)]"
      : status === "cancelled"
      ? "bg-[#F4F4F5]"
      : "bg-[var(--color-progress-track)]";

  const fillBg =
    status === "completed"
      ? "bg-[var(--color-success)]"
      : status === "failed"
      ? "bg-[var(--color-error)]"
      : status === "cancelled"
      ? "bg-[var(--color-pending)]"
      : "bg-[var(--color-primary)]";

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={isIndeterminate ? undefined : 0}
      aria-valuemax={isIndeterminate ? undefined : 100}
      aria-valuenow={isIndeterminate ? undefined : clamped}
      className={`w-full overflow-hidden rounded-full ${heightClass} ${trackBg}`}
    >
      {isIndeterminate ? (
        <div
          className={`h-full w-2/5 rounded-full ${fillBg} animate-pulse`}
        />
      ) : (
        <div
          className={`h-full rounded-full ${fillBg} transition-[width] duration-250 ease-out`}
          style={{ width: `${clamped}%` }}
        />
      )}
    </div>
  );
}
