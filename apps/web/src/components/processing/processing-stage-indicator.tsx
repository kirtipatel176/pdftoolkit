"use client";

import * as React from "react";
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronUp,
  Circle,
  Loader2,
  XCircle,
} from "lucide-react";
import type { ProcessingStageItem, ProcessingStageStatus } from "@pdftoolkit/types";

function StageStatusIcon({ status }: { status: ProcessingStageStatus }) {
  switch (status) {
    case "completed":
      return (
        <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--color-success-bg)] text-[var(--color-success)]">
          <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
        </span>
      );
    case "active":
      return (
        <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-light)] text-[var(--color-primary)]">
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
        </span>
      );
    case "failed":
      return (
        <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--color-error-bg)] text-[var(--color-error)]">
          <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      );
    case "cancelled":
      return (
        <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F4F4F5] text-[var(--color-muted)]">
          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      );
    case "pending":
    default:
      return (
        <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center text-[var(--color-pending)]">
          <Circle className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      );
  }
}

export function ProcessingStageIndicator({
  stages,
}: {
  stages: readonly ProcessingStageItem[];
}) {
  const [mobileExpanded, setMobileExpanded] = React.useState(false);
  const activeStage = stages.find((s) => s.status === "active") ?? stages[stages.length - 1];

  return (
    <div className="w-full">
      {/* Desktop / Tablet Horizontal Stage Indicator */}
      <ol
        aria-label="Processing stages"
        className="hidden md:grid gap-2 rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] p-3"
        style={{
          gridTemplateColumns: `repeat(${stages.length}, minmax(0, 1fr))`,
        }}
      >
        {stages.map((stage) => (
          <li
            key={stage.id}
            className="flex flex-col items-center text-center gap-1.5 min-w-0"
          >
            <StageStatusIcon status={stage.status} />
            <span
              className={`text-[11px] leading-tight truncate max-w-full ${
                stage.status === "active"
                  ? "font-semibold text-[var(--color-heading)]"
                  : stage.status === "completed"
                  ? "font-medium text-[var(--color-success)]"
                  : stage.status === "failed"
                  ? "font-semibold text-[var(--color-error)]"
                  : "text-[var(--color-muted)]"
              }`}
              title={stage.label}
            >
              {stage.label}
            </span>
          </li>
        ))}
      </ol>

      {/* Mobile Collapsible Stage Indicator */}
      <div className="md:hidden rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)]">
        <button
          type="button"
          onClick={() => setMobileExpanded((prev) => !prev)}
          aria-expanded={mobileExpanded}
          className="flex min-h-[44px] w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs font-medium text-[var(--color-heading)] cursor-pointer"
        >
          <span className="flex items-center gap-2 min-w-0">
            {activeStage && <StageStatusIcon status={activeStage.status} />}
            <span className="truncate">
              Stage: {activeStage?.label ?? "Processing"}
            </span>
          </span>
          {mobileExpanded ? (
            <ChevronUp className="h-4 w-4 shrink-0 text-[var(--color-muted)]" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0 text-[var(--color-muted)]" aria-hidden="true" />
          )}
        </button>

        {mobileExpanded && (
          <ol
            aria-label="Detailed processing stages"
            className="border-t border-[var(--color-border)] px-3 py-2.5 space-y-2"
          >
            {stages.map((stage) => (
              <li key={stage.id} className="flex items-center gap-2.5 text-xs">
                <StageStatusIcon status={stage.status} />
                <span
                  className={
                    stage.status === "active"
                      ? "font-semibold text-[var(--color-heading)]"
                      : stage.status === "completed"
                      ? "font-medium text-[var(--color-success)]"
                      : stage.status === "failed"
                      ? "font-semibold text-[var(--color-error)]"
                      : "text-[var(--color-muted)]"
                  }
                >
                  {stage.label}
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
