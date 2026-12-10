import * as React from "react";
import { CheckCircle2, Cpu, Shield, Zap } from "lucide-react";
import { getEnabledTools, getPopularTools } from "@pdftoolkit/tool-registry";
import type { ToolDefinition } from "@pdftoolkit/types";
import { ToolCard } from "@/components/tools/tool-card";

interface SectionBlockProps {
  id: string;
  title: string;
  subtitle: string;
  tools: readonly ToolDefinition[];
}

function ToolSectionBlock({ id, title, subtitle, tools }: SectionBlockProps) {
  return (
    <section id={id} className="scroll-mt-20 py-10">
      <div className="container-pdftoolkit">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[var(--color-heading)]">
              {title}
            </h2>
            <p className="mt-1 text-sm text-[var(--color-body)]">{subtitle}</p>
          </div>
          <span className="text-xs font-medium text-[var(--color-muted)]">
            {tools.length} {tools.length === 1 ? "tool" : "tools"}
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-[var(--grid-gap)] sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {tools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function PopularToolsSection() {
  const popularTools = getPopularTools();
  return (
    <ToolSectionBlock
      id="popular"
      title="Popular PDF Tools"
      subtitle="Most-used PDF utilities for merging, splitting, compressing, and converting."
      tools={popularTools}
    />
  );
}

export function RemainingPdfToolsSection() {
  const allEnabled = getEnabledTools();
  const popularIds = new Set(getPopularTools().map((t) => t.id));
  const remaining = allEnabled.filter((t) => !popularIds.has(t.id));

  return (
    <ToolSectionBlock
      id="pdf-tools"
      title="More PDF Tools"
      subtitle="Organize pages, add page numbers, convert PNGs, and encrypt or unlock PDFs."
      tools={remaining}
    />
  );
}

export function HowItWorksSection() {
  const steps = [
    {
      step: "1. Select PDF",
      detail:
        "Choose a PDF tool and open the isolated workspace to pick files from your device.",
    },
    {
      step: "2. Configure & Process",
      detail:
        "Adjust page ranges, compression presets, or AES-256 encryption settings locally in your browser.",
    },
    {
      step: "3. Verify & Download",
      detail:
        "Outputs are structurally checked before enabling your manual Download Now button.",
    },
  ];

  return (
    <section id="how-it-works" className="scroll-mt-20 py-10">
      <div className="container-pdftoolkit">
        <h2 className="text-2xl font-bold tracking-tight text-[var(--color-heading)]">
          How It Works
        </h2>
        <p className="mt-1 text-sm text-[var(--color-body)]">
          Three straightforward steps with zero account creation or permanent storage.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-[var(--grid-gap)] md:grid-cols-3">
          {steps.map((item) => (
            <div
              key={item.step}
              className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
            >
              <h3 className="text-base font-semibold text-[var(--color-heading)]">
                {item.step}
              </h3>
              <p className="mt-1.5 text-sm text-[var(--color-body)]">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PlatformBenefitsSection() {
  const benefits = [
    {
      Icon: Cpu,
      title: "WebAssembly & Worker Powered",
      detail:
        "Compression and AES-256 encryption run in dedicated Web Workers so your browser stays responsive.",
    },
    {
      Icon: Shield,
      title: "Ad-Free Secure Workspace",
      detail:
        "File selection and processing run inside isolated workspaces free from third-party ad scripts.",
    },
    {
      Icon: Zap,
      title: "Instant Browser Execution",
      detail:
        "Skip slow server upload queues for supported PDF workflows within device limits.",
    },
    {
      Icon: CheckCircle2,
      title: "Validated Outputs",
      detail:
        "Every generated PDF, image, or ZIP bundle is checked before download becomes available.",
    },
  ];

  return (
    <section id="benefits" className="scroll-mt-20 border-t border-[var(--color-border)] bg-[var(--color-surface)] py-10">
      <div className="container-pdftoolkit">
        <h2 className="text-2xl font-bold tracking-tight text-[var(--color-heading)]">
          Why Use PDFToolkit
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-[var(--grid-gap)] sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map(({ Icon, title, detail }) => (
            <div
              key={title}
              className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-background)] p-5"
            >
              <Icon className="h-5 w-5 text-[var(--color-primary)]" aria-hidden="true" />
              <h3 className="mt-3 text-base font-semibold text-[var(--color-heading)]">
                {title}
              </h3>
              <p className="mt-1.5 text-sm text-[var(--color-body)]">{detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
