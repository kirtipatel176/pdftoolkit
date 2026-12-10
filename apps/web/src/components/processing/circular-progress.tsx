"use client";

import * as React from "react";
import { AlertCircle, Check, X } from "lucide-react";

export type CircularProgressState =
  | "determinate"
  | "indeterminate"
  | "completed"
  | "failed"
  | "cancelled";

interface CircularProgressIndicatorProps {
  /** 0-100 when determinate; null when indeterminate */
  percent: number | null;
  state?: CircularProgressState;
  label?: string;
}

export function CircularProgressIndicator({
  percent,
  state,
  label = "Processing progress",
}: CircularProgressIndicatorProps) {
  const resolvedState: CircularProgressState =
    state ?? (percent === null ? "indeterminate" : "determinate");

  const clamped =
    percent === null ? 0 : Math.min(100, Math.max(0, Math.round(percent)));

  const size = 112;
  const strokeWidth = 7;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset =
    resolvedState === "completed"
      ? 0
      : circumference - (clamped / 100) * circumference;

  const strokeColor =
    resolvedState === "completed"
      ? "var(--color-success)"
      : resolvedState === "failed"
      ? "var(--color-error)"
      : resolvedState === "cancelled"
      ? "var(--color-pending)"
      : "var(--color-primary)";

  const trackColor =
    resolvedState === "completed"
      ? "var(--color-success-bg)"
      : resolvedState === "failed"
      ? "var(--color-error-bg)"
      : resolvedState === "cancelled"
      ? "#F4F4F5"
      : "var(--color-progress-track)";

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={resolvedState === "determinate" ? 0 : undefined}
      aria-valuemax={resolvedState === "determinate" ? 100 : undefined}
      aria-valuenow={resolvedState === "determinate" ? clamped : undefined}
      aria-valuetext={
        resolvedState === "completed"
          ? "Completed"
          : resolvedState === "failed"
          ? "Failed"
          : resolvedState === "cancelled"
          ? "Cancelled"
          : resolvedState === "indeterminate"
          ? "Processing"
          : `${clamped}% completed`
      }
      className="relative inline-flex h-[92px] w-[92px] sm:h-[100px] sm:w-[100px] lg:h-[112px] lg:w-[112px] items-center justify-center"
    >
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className={`h-full w-full ${
          resolvedState === "indeterminate" ? "animate-spin" : "-rotate-90"
        }`}
        style={
          resolvedState === "indeterminate"
            ? { animationDuration: "1.4s" }
            : undefined
        }
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={
            resolvedState === "indeterminate"
              ? circumference * 0.72
              : dashOffset
          }
          className="transition-[stroke-dashoffset] duration-250 ease-out"
        />
      </svg>

      <div className="absolute inset-0 flex items-center justify-center">
        {resolvedState === "completed" ? (
          <Check
            className="h-8 w-8 sm:h-9 sm:w-9 text-[var(--color-success)]"
            strokeWidth={2.5}
            aria-hidden="true"
          />
        ) : resolvedState === "failed" ? (
          <AlertCircle
            className="h-8 w-8 sm:h-9 sm:w-9 text-[var(--color-error)]"
            strokeWidth={2.2}
            aria-hidden="true"
          />
        ) : resolvedState === "cancelled" ? (
          <X
            className="h-8 w-8 sm:h-9 sm:w-9 text-[var(--color-muted)]"
            strokeWidth={2.2}
            aria-hidden="true"
          />
        ) : resolvedState === "determinate" ? (
          <span className="text-[24px] sm:text-[28px] lg:text-[30px] font-bold tracking-tight text-[var(--color-heading)] tabular-nums">
            {clamped}%
          </span>
        ) : (
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
            Working
          </span>
        )}
      </div>
    </div>
  );
}
