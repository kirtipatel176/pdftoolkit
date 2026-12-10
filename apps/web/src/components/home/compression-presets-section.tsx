import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, Sliders } from "lucide-react";
import { getCompressionPresetsByType } from "@pdftoolkit/tool-registry";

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
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
              <Sliders className="h-3.5 w-3.5" aria-hidden="true" />
              <span>PDF Target-Size Presets</span>
            </div>
            <h2 className="mt-1 text-2xl font-semibold tracking-normal text-[var(--color-heading)] sm:text-[32px] sm:leading-[40px]">
              Compress PDF to exact KB or MB targets
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-[var(--color-muted)]">
              Launch Compress PDF preconfigured for common upload limits. Target
              sizes are best-effort goals; if a target cannot be reached cleanly,
              you receive the closest valid output.
            </p>
          </div>
          <Link
            href="/compress-pdf/"
            className="shrink-0 text-sm font-semibold text-[var(--color-primary)] hover:underline"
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
                className="group flex flex-col justify-between rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-background)] p-4 text-left transition-colors hover:border-[var(--color-primary)]/60 hover:bg-[var(--color-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded-full bg-[#22C55E]/10 px-2.5 py-0.5 text-xs font-semibold text-[#15803D]">
                      {preset.label}
                    </span>
                    <ArrowUpRight
                      className="h-4 w-4 text-[var(--color-muted)] transition-colors group-hover:text-[var(--color-primary)]"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-3 text-base font-semibold text-[var(--color-heading)] group-hover:text-[var(--color-primary)]">
                    {preset.title}
                  </h3>
                  <p className="mt-1 text-xs leading-4 text-[var(--color-muted)]">
                    {preset.description}
                  </p>
                </div>

                <div className="mt-3 pt-2 text-xs font-semibold text-[var(--color-primary)]">
                  Use {preset.label} preset →
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
