import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, Sliders } from "lucide-react";
import { getCompressionPresetsByType } from "@pdftoolkit/tool-registry";
import { Badge } from "@/components/ui/badge";

function toTargetQuery(bytes: number): { target: number; unit: "kb" | "mb" } {
  if (bytes >= 1_000_000) {
    return { target: Math.round(bytes / 1_000_000), unit: "mb" };
  }
  return { target: Math.round(bytes / 1_000), unit: "kb" };
}

export function CompressionPresetsSection() {
  const presets = getCompressionPresetsByType("pdf");

  return (
    <section
      id="compression-presets"
      className="scroll-mt-20 border-y border-[var(--color-border)] bg-[var(--color-surface)] py-12"
    >
      <div className="container-pdftoolkit">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#7C3AED]">
              <Sliders className="h-3.5 w-3.5" aria-hidden="true" />
              <span>PDF Target-Size Presets</span>
            </div>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-[var(--color-heading)]">
              Compress PDF to Exact KB or MB Targets
            </h2>
            <p className="mt-1 text-sm text-[var(--color-body)]">
              Launch Compress PDF preconfigured for common upload limits. Target
              sizes are best-effort goals; if a target cannot be reached cleanly,
              you receive the closest valid output.
            </p>
          </div>
          <Link
            href="/compress-pdf/"
            className="text-xs font-semibold text-[var(--color-primary)] hover:underline"
          >
            Open Compress PDF →
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-[var(--grid-gap)] sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {presets.map((preset) => {
            const { target, unit } = toTargetQuery(preset.targetSizeBytes);
            return (
              <Link
                key={preset.id}
                href={`/compress-pdf/?target=${target}&unit=${unit}`}
                className="group flex flex-col justify-between rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-background)] p-4 text-left transition-colors hover:border-[#7C3AED]/50 hover:bg-[var(--color-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="compression">{preset.label}</Badge>
                    <ArrowUpRight
                      className="h-4 w-4 text-[var(--color-muted)] group-hover:text-[#7C3AED]"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-3 text-base font-semibold text-[var(--color-heading)]">
                    {preset.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--color-body)]">
                    {preset.description}
                  </p>
                </div>

                <div className="mt-3 pt-2 text-[11px] font-medium text-[var(--color-primary)]">
                  Pre-select {preset.label} target →
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
