"use client";

import * as React from "react";
import Link from "next/link";
import type { ToolDefinition } from "@pdftoolkit/types";
import { ToolIcon } from "@/components/tools/tool-icon";

/**
 * Distinct vibrant square icon colors per PDF tool matching the utility-first
 * scannable tile grid.
 */
const TOOL_ICON_TILE_COLORS: Record<string, string> = {
  "merge-pdf": "bg-[#EF4444]",
  "split-pdf": "bg-[#F97316]",
  "compress-pdf": "bg-[#22C55E]",
  "pdf-to-jpg": "bg-[#2563EB]",
  "jpg-to-pdf": "bg-[#7C3AED]",
  "png-to-pdf": "bg-[#3B82F6]",
  "pdf-to-png": "bg-[#06B6D4]",
  "rotate-pdf": "bg-[#EAB308]",
  "remove-pdf-pages": "bg-[#EF4444]",
  "extract-pdf-pages": "bg-[#7C3AED]",
  "organize-pdf": "bg-[#EC4899]",
  "add-page-numbers": "bg-[#2563EB]",
  "unlock-pdf": "bg-[#22C55E]",
  "protect-pdf": "bg-[#2563EB]",
  "compress-image": "bg-[#E50909]",
  "resize-image": "bg-[#2563EB]",
  "crop-image": "bg-[#7C3AED]",
  "jpg-to-png": "bg-[#0369A1]",
  "png-to-jpg": "bg-[#F97316]",
  "webp-to-jpg": "bg-[#15803D]",
  "webp-to-png": "bg-[#06B6D4]",
  "jpg-to-webp": "bg-[#7C3AED]",
  "png-to-webp": "bg-[#2563EB]",
};

interface ToolCardProps {
  tool: ToolDefinition;
}

export function ToolCard({ tool }: ToolCardProps) {
  const tileBg = TOOL_ICON_TILE_COLORS[tool.id] ?? "bg-[var(--color-primary)]";

  return (
    <Link
      href={`/${tool.slug}/`}
      aria-label={`${tool.name} — ${tool.description}`}
      className="group flex h-full w-full items-start gap-3.5 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-left transition-colors hover:border-[var(--color-primary)]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
    >
      <span
        className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-[var(--radius-button)] text-white ${tileBg}`}
      >
        <ToolIcon name={tool.icon} className="h-6 w-6" />
      </span>

      <div className="min-w-0 flex-1">
        <h3 className="text-base font-semibold leading-5 tracking-normal text-[var(--color-heading)] transition-colors group-hover:text-[var(--color-primary)]">
          {tool.name}
        </h3>
        <p className="mt-1 text-xs leading-4 text-[var(--color-muted)] line-clamp-2">
          {tool.description}
        </p>
      </div>
    </Link>
  );
}
