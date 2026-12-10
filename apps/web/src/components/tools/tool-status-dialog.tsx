"use client";

import * as React from "react";
import Link from "next/link";
import { X, Info, Shield, ArrowRight } from "lucide-react";
import { formatDecimalBytes } from "@pdftoolkit/config";
import type { ToolDefinition } from "@pdftoolkit/types";
import { useHomeStore } from "@/stores/home-store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ToolIcon } from "@/components/tools/tool-icon";

const STATUS_DETAILS: Record<
  ToolDefinition["status"],
  { label: string; description: string }
> = {
  available: {
    label: "Ready",
    description:
      "This tool is live and ready to use with browser-first processing and automatic cleanup.",
  },
  beta: {
    label: "Beta",
    description:
      "This tool is in beta testing. Core functionality is available while we refine edge cases.",
  },
  development: {
    label: "In Development",
    description:
      "This tool is actively being built and will be enabled in an upcoming release.",
  },
  planned: {
    label: "Planned",
    description:
      "This tool is on the PDFToolkit roadmap. Core PDF tools are already live, and additional image, conversion, and application utilities are rolling out next.",
  },
  disabled: {
    label: "Disabled",
    description:
      "This tool is temporarily disabled for the current release scope.",
  },
};

const PREVIEW_TOOL_SLUGS = new Set([
  "compress-pdf",
  "merge-pdf",
  "compress-image",
]);

export function ToolStatusDialog() {
  const inspectedTool = useHomeStore((s) => s.inspectedTool);
  const setInspectedTool = useHomeStore((s) => s.setInspectedTool);

  React.useEffect(() => {
    if (!inspectedTool) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setInspectedTool(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [inspectedTool, setInspectedTool]);

  if (!inspectedTool) {
    return null;
  }

  const statusInfo = STATUS_DETAILS[inspectedTool.status];
  const hasWorkspaceRoute =
    inspectedTool.status === "available" ||
    PREVIEW_TOOL_SLUGS.has(inspectedTool.slug);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tool-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={() => setInspectedTool(null)}
    >
      <div
        className="w-full max-w-lg rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-primary-light)] text-[var(--color-primary)]">
              <ToolIcon name={inspectedTool.icon} className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="tool-dialog-title"
                className="text-lg font-bold text-[var(--color-heading)]"
              >
                {inspectedTool.name}
              </h2>
              <p className="text-xs text-[var(--color-muted)]">
                Route: /{inspectedTool.slug}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setInspectedTool(null)}
            aria-label="Close tool details"
            className="rounded-[var(--radius-button)] p-1.5 text-[var(--color-muted)] hover:bg-[var(--color-background)] hover:text-[var(--color-heading)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[var(--color-body)]">
          {inspectedTool.description}
        </p>

        <div className="mt-4 rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] p-3.5 text-xs text-[var(--color-body)]">
          <div className="flex items-start gap-2">
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold text-[var(--color-heading)]">
                Status: {statusInfo.label}
              </p>
              <p className="mt-1">{statusInfo.description}</p>
            </div>
          </div>
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-[var(--radius-button)] border border-[var(--color-border)] p-3">
            <dt className="text-[var(--color-muted)]">Input Formats</dt>
            <dd className="mt-1 font-semibold uppercase text-[var(--color-heading)]">
              {inspectedTool.inputFormats.join(", ")}
            </dd>
          </div>
          <div className="rounded-[var(--radius-button)] border border-[var(--color-border)] p-3">
            <dt className="text-[var(--color-muted)]">Output Formats</dt>
            <dd className="mt-1 font-semibold uppercase text-[var(--color-heading)]">
              {inspectedTool.outputFormats.join(", ")}
            </dd>
          </div>
          <div className="rounded-[var(--radius-button)] border border-[var(--color-border)] p-3">
            <dt className="text-[var(--color-muted)]">Max File Size</dt>
            <dd className="mt-1 font-semibold text-[var(--color-heading)]">
              {formatDecimalBytes(inspectedTool.limits.maxFileSizeBytes)}
            </dd>
          </div>
          <div className="rounded-[var(--radius-button)] border border-[var(--color-border)] p-3">
            <dt className="text-[var(--color-muted)]">Processing Strategy</dt>
            <dd className="mt-1 font-semibold text-[var(--color-heading)]">
              {inspectedTool.processingStrategy}
            </dd>
          </div>
        </dl>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <Badge variant={inspectedTool.accentCategory}>
            <Shield className="mr-1 h-3 w-3" aria-hidden="true" />
            No login · No permanent storage
          </Badge>
          <div className="flex items-center gap-2">
            {hasWorkspaceRoute && (
              <Link
                href={`/${inspectedTool.slug}`}
                onClick={() => setInspectedTool(null)}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[var(--radius-button)] bg-[var(--color-primary)] px-4 text-sm font-medium text-[var(--color-primary-foreground)] transition-colors hover:bg-[var(--color-primary-hover)]"
              >
                <span>Open Tool</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
            <Button variant="secondary" onClick={() => setInspectedTool(null)}>
              Close
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
