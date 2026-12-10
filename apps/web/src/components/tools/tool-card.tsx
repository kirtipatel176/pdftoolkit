"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Monitor, Server, Zap } from "lucide-react";
import { formatDecimalBytes } from "@pdftoolkit/config";
import type {
  ProcessingStrategy,
  ToolBadgeCategory,
  ToolDefinition,
} from "@pdftoolkit/types";
import { Badge } from "@/components/ui/badge";
import { ToolIcon } from "@/components/tools/tool-icon";
import { useHomeStore } from "@/stores/home-store";

const ACCENT_STYLES: Record<
  ToolBadgeCategory,
  { iconBg: string; iconText: string; label: string }
> = {
  pdf: {
    iconBg: "bg-[#FEF3F2]",
    iconText: "text-[#D92D20]",
    label: "PDF",
  },
  image: {
    iconBg: "bg-[#EFF6FF]",
    iconText: "text-[#2563EB]",
    label: "Image",
  },
  compression: {
    iconBg: "bg-[#F5F3FF]",
    iconText: "text-[#7C3AED]",
    label: "Compression",
  },
  conversion: {
    iconBg: "bg-[#F0F9FF]",
    iconText: "text-[#0369A1]",
    label: "Conversion",
  },
  security: {
    iconBg: "bg-[#F4F4F5]",
    iconText: "text-[#3F3F46]",
    label: "Security",
  },
  application: {
    iconBg: "bg-[#FFF7ED]",
    iconText: "text-[#C2410C]",
    label: "Application",
  },
};

const STRATEGY_BADGE: Record<
  ProcessingStrategy,
  { label: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  "browser-only": { label: "Browser", Icon: Monitor },
  "browser-preferred": { label: "Browser", Icon: Monitor },
  hybrid: { label: "Hybrid", Icon: Zap },
  "server-required": { label: "Server", Icon: Server },
};

const STATUS_LABEL: Record<ToolDefinition["status"], string> = {
  planned: "Planned",
  development: "In Dev",
  beta: "Beta",
  available: "Ready",
};

interface ToolCardProps {
  tool: ToolDefinition;
}

const REFERENCE_TOOL_SLUGS = new Set(["compress-image"]);

export function ToolCard({ tool }: ToolCardProps) {
  const setInspectedTool = useHomeStore((s) => s.setInspectedTool);
  const accent = ACCENT_STYLES[tool.accentCategory];
  const strategy = STRATEGY_BADGE[tool.processingStrategy];
  const StrategyIcon = strategy.Icon;
  const maxSizeLabel = formatDecimalBytes(tool.limits.maxFileSizeBytes);
  const isLiveOrReference =
    tool.status === "available" || REFERENCE_TOOL_SLUGS.has(tool.slug);

  const cardBody = (
    <>
      {/* Top: Real Icon + Category & Status */}
      <div>
        <div className="flex items-start justify-between gap-2">
          <span
            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-button)] ${accent.iconBg} ${accent.iconText}`}
          >
            <ToolIcon name={tool.icon} className="h-5 w-5" />
          </span>

          <div className="flex flex-wrap items-center justify-end gap-1.5">
            <Badge variant={tool.accentCategory}>{accent.label}</Badge>
            <Badge variant={tool.status === "available" ? "success" : "neutral"}>
              {tool.status === "available"
                ? "Ready"
                : isLiveOrReference
                ? "Preview UI"
                : STATUS_LABEL[tool.status]}
            </Badge>
          </div>
        </div>

        {/* Middle: Clear Title + One-Look Summary */}
        <h3 className="mt-3.5 text-base font-semibold tracking-tight text-[var(--color-heading)] group-hover:text-[var(--color-primary)] transition-colors">
          {tool.name}
        </h3>

        <p className="mt-1 text-sm leading-snug text-[var(--color-body)] line-clamp-2">
          {tool.description}
        </p>
      </div>

      {/* Bottom: Structured One-Look Specs (Format Flow · Runtime · Size Cap) */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 border-t border-[var(--color-border)]/70 pt-3 text-[11px] font-medium text-[var(--color-muted)]">
        <span className="inline-flex min-w-0 items-center gap-1 uppercase tracking-wide text-[var(--color-heading)]">
          <span className="truncate">{tool.inputFormats.slice(0, 2).join("/")}</span>
          <ArrowRight className="h-3 w-3 shrink-0 text-[var(--color-muted)]" aria-hidden="true" />
          <span className="truncate">{tool.outputFormats.join("/")}</span>
        </span>

        <span className="inline-flex shrink-0 items-center gap-2">
          <span className="inline-flex items-center gap-1" title={`Runs on: ${strategy.label}`}>
            <StrategyIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{strategy.label}</span>
          </span>
          <span aria-hidden="true" className="text-[var(--color-border)]">
            •
          </span>
          <span>Max {maxSizeLabel}</span>
        </span>
      </div>
    </>
  );

  const cardClass =
    "group flex h-full w-full flex-col justify-between rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-left transition-colors hover:border-[var(--color-primary)]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] cursor-pointer";

  if (isLiveOrReference) {
    return (
      <Link
        href={`/${tool.slug}`}
        className={cardClass}
        aria-label={`${tool.name} — ${tool.description}`}
      >
        {cardBody}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setInspectedTool(tool)}
      className={cardClass}
      aria-label={`${tool.name} — ${tool.description} (${STATUS_LABEL[tool.status]})`}
    >
      {cardBody}
    </button>
  );
}
