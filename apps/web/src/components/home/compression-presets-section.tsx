"use client";

import * as React from "react";
import { Sliders, ArrowUpRight } from "lucide-react";
import {
  getCompressionPresetsByType,
  getToolById,
} from "@pdftoolkit/tool-registry";
import { useHomeStore } from "@/stores/home-store";
import { Badge } from "@/components/ui/badge";

export function CompressionPresetsSection() {
  const activeTab = useHomeStore((s) => s.activePresetTab);
  const setActiveTab = useHomeStore((s) => s.setActivePresetTab);
  const setInspectedTool = useHomeStore((s) => s.setInspectedTool);

  const presets = getCompressionPresetsByType(activeTab);

  return (
    <section
      id="compression-presets"
      className="scroll-mt-20 border-y border-[var(--color-border)] bg-[var(--color-surface)] py-12"
    >
      <div className="container-pdftoolkit">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#7C3AED]">
              <Sliders className="h-3.5 w-3.5" aria-hidden="true" />
              <span>16 Target Size Presets</span>
            </div>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-[var(--color-heading)]">
              Custom Compression Presets
            </h2>
            <p className="mt-1 text-sm text-[var(--color-body)]">
              Dedicated presets for exact portal upload limits. Best-effort
              optimization without guaranteeing every file can hit a target
              without quality loss.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Compression preset type"
            className="inline-flex rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "pdf"}
              onClick={() => setActiveTab("pdf")}
              className={`rounded-[6px] px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === "pdf"
                  ? "bg-[var(--color-surface)] text-[var(--color-heading)] shadow-xs"
                  : "text-[var(--color-muted)] hover:text-[var(--color-heading)]"
              }`}
            >
              PDF Presets (8)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "image"}
              onClick={() => setActiveTab("image")}
              className={`rounded-[6px] px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === "image"
                  ? "bg-[var(--color-surface)] text-[var(--color-heading)] shadow-xs"
                  : "text-[var(--color-muted)] hover:text-[var(--color-heading)]"
              }`}
            >
              Image Presets (8)
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-[var(--grid-gap)] sm:grid-cols-2 lg:grid-cols-4">
          {presets.map((preset) => {
            const parentTool = getToolById(preset.relatedToolId);
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  if (parentTool) setInspectedTool(parentTool);
                }}
                className="group flex flex-col justify-between rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-background)] p-4 text-left transition-colors hover:border-[#7C3AED]/50 hover:bg-[var(--color-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="compression">{preset.label}</Badge>
                    <ArrowUpRight
                      className="h-4 w-4 text-[var(--color-muted)] group-hover:text-[#7C3AED]"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-3 text-sm font-semibold text-[var(--color-heading)]">
                    {preset.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--color-body)]">
                    {preset.description}
                  </p>
                </div>
                <p className="mt-3 text-[11px] font-medium text-[var(--color-muted)]">
                  Status: Planned · {preset.targetType.toUpperCase()}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
