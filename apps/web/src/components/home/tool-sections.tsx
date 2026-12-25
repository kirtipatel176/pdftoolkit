import * as React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Cpu, Shield, Zap } from "lucide-react";
import {
  getEnabledToolById,
  getEnabledTools,
  getPopularTools,
  getToolsByCategory,
} from "@pdftoolkit/tool-registry";
import { PRESET_PAGES } from "@pdftoolkit/seo";
import type { ToolDefinition } from "@pdftoolkit/types";
import { ImageTargetLinks } from "@/components/tools/image-target-links";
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
            <h2 className="text-2xl font-semibold tracking-normal text-[var(--color-heading)]">
              {title}
            </h2>
            <p className="mt-1 text-sm text-[var(--color-muted)]">{subtitle}</p>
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

export function AllPdfToolsSection() {
  const pdfTools = getToolsByCategory("pdf");
  return (
    <section id="pdf-tools" className="scroll-mt-20 pb-10 pt-2">
      <div className="container-pdftoolkit">
        <h2 className="sr-only">PDF Tools</h2>
        <div className="grid grid-cols-1 gap-[var(--grid-gap)] sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {pdfTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function ImageToolsHomeSection() {
  const imageTools = getToolsByCategory("image");
  if (imageTools.length === 0) return null;
  const examPresets = PRESET_PAGES.filter(
    (p) => p.group === "exam" && p.indexable,
  );
  const showExamPresets =
    examPresets.length > 0 &&
    Boolean(getEnabledToolById("exam-photo-signature-resizer"));

  return (
    <section id="image-tools" className="scroll-mt-20 py-10">
      <div className="container-pdftoolkit">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-semibold tracking-normal text-[var(--color-heading)] sm:text-[32px] sm:leading-[40px]">
            Image Tools
          </h2>
          <p className="mt-1.5 text-sm text-[var(--color-muted)]">
            Compress, resize, crop, and convert JPG, PNG, and WebP images right
            in your browser.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-[var(--grid-gap)] sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {imageTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
        <ImageTargetLinks />
        {showExamPresets && (
          <div className="mt-6 rounded-[18px] border border-black/[0.06] bg-[#F5F5F7] p-4 sm:p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-sm font-semibold tracking-[-0.01em] text-[#1D1D1F]">
                Exam Photo &amp; Signature Presets
              </h3>
              <Link
                href="/exam-photo-signature-resizer/#preset-links"
                className="text-xs font-medium text-[#0066CC] hover:underline"
              >
                All 35+ exams &amp; custom sizes →
              </Link>
            </div>
            <nav
              aria-label="Exam photo and signature presets"
              className="mt-3 flex flex-wrap gap-2"
            >
              {examPresets.map((preset) => (
                <Link
                  key={preset.slug}
                  href={preset.path}
                  className="inline-flex min-h-9 items-center rounded-full border border-black/[0.08] bg-white px-3.5 py-1.5 text-xs font-medium text-[#1D1D1F] transition-colors hover:border-[#0066CC] hover:text-[#0066CC]"
                >
                  {preset.label}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </div>
    </section>
  );
}

export function PopularToolsSection() {
  const popularTools = getPopularTools();
  return (
    <ToolSectionBlock
      id="popular"
      title="Popular Tools"
      subtitle="Most-used utilities for merging, splitting, compressing, resizing, and converting."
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
      id="more-pdf-tools"
      title="More Tools"
      subtitle="Organize pages, add page numbers, convert PNGs, and encrypt or unlock PDFs."
      tools={remaining}
    />
  );
}

export function HowItWorksSection() {
  const totalTools = getEnabledTools().length;
  const steps = [
    {
      num: "1",
      title: "Select your files",
      detail: `Choose any of the ${totalTools} PDF and image tools and pick files directly from your device inside the isolated workspace.`,
    },
    {
      num: "2",
      title: "Configure and process locally",
      detail:
        "Set page ranges, compression quality or target size, crop/resize dimensions, or format conversion — all processed in your browser.",
    },
    {
      num: "3",
      title: "Verify and download",
      detail:
        "Every generated PDF, image, or ZIP bundle is structurally validated before your Download button unlocks.",
    },
  ];

  return (
    <section id="how-it-works" className="scroll-mt-20 py-12">
      <div className="container-pdftoolkit">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-semibold tracking-normal text-[var(--color-heading)] sm:text-[32px] sm:leading-[40px]">
            How PDFToolkit works
          </h2>
          <p className="mt-1.5 text-sm text-[var(--color-muted)]">
            Three simple steps with zero registration, zero watermarks, and zero
            permanent file storage.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-[var(--grid-gap)] md:grid-cols-3">
          {steps.map((item) => (
            <div
              key={item.num}
              className="flex items-start gap-3.5 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
            >
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-primary)] text-sm font-semibold text-white">
                {item.num}
              </span>
              <div className="min-w-0">
                <h3 className="text-base font-semibold text-[var(--color-heading)]">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-5 text-[var(--color-muted)]">
                  {item.detail}
                </p>
              </div>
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
      bg: "bg-[#2563EB]",
      title: "WebAssembly & Worker Powered",
      detail:
        "Compression, image processing, and AES-256 encryption run in dedicated Web Workers so your browser stays responsive.",
    },
    {
      Icon: Shield,
      bg: "bg-[#22C55E]",
      title: "Ad-Free Secure Workspace",
      detail:
        "File selection and processing run inside isolated workspaces free from third-party ad scripts.",
    },
    {
      Icon: Zap,
      bg: "bg-[#F97316]",
      title: "Instant Browser Execution",
      detail:
        "Skip slow server upload queues for supported PDF and image workflows within device limits.",
    },
    {
      Icon: CheckCircle2,
      bg: "bg-[#7C3AED]",
      title: "Validated Outputs",
      detail:
        "Every generated PDF, image, or ZIP bundle is checked before download becomes available.",
    },
  ];

  return (
    <section
      id="benefits"
      className="scroll-mt-20 border-t border-[var(--color-border)] bg-[var(--color-surface)] py-12"
    >
      <div className="container-pdftoolkit">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-semibold tracking-normal text-[var(--color-heading)] sm:text-[32px] sm:leading-[40px]">
            Why use PDFToolkit
          </h2>
          <p className="mt-1.5 text-sm text-[var(--color-muted)]">
            Engineered for fast everyday PDF and image work without trading away
            privacy.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-[var(--grid-gap)] sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map(({ Icon, bg, title, detail }) => (
            <div
              key={title}
              className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-background)] p-5"
            >
              <span
                className={`inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-button)] text-white ${bg}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-semibold text-[var(--color-heading)]">
                {title}
              </h3>
              <p className="mt-1.5 text-xs leading-5 text-[var(--color-muted)]">
                {detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function AboutPlatformSection() {
  const totalTools = getEnabledTools().length;
  const pdfCount = getToolsByCategory("pdf").length;
  const imageCount = getToolsByCategory("image").length;

  return (
    <section
      id="about-platform"
      className="scroll-mt-20 border-t border-[var(--color-border)] bg-[var(--color-background)] py-12"
    >
      <div className="container-pdftoolkit">
        <div className="grid items-center gap-8 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary-hover)]">
              About PDFToolkit
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-normal text-[var(--color-heading)] sm:text-[32px] sm:leading-[40px]">
              The PDF &amp; image toolkit built for speed and privacy
            </h2>
            <p className="mt-2 text-sm leading-6 text-[var(--color-body)] sm:text-base">
              PDFToolkit brings {pdfCount} essential PDF tools and {imageCount}{" "}
              image processing tools together in one clean browser-first
              workspace — from merging and QPDF WebAssembly compression to image
              resizing, cropping, and format conversion — with no accounts, no
              subscriptions, and no permanent server storage.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                href="/tools/"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-[var(--radius-button)] bg-[var(--color-primary-hover)] px-4 text-sm font-semibold text-white transition hover:brightness-90"
              >
                <span>Explore All {totalTools} Tools</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/image-tools/"
                className="inline-flex h-10 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-transparent px-4 text-sm font-semibold text-[var(--color-body)] transition-colors hover:bg-[var(--color-tertiary)]/50 hover:text-[var(--color-heading)]"
              >
                Browse Image Tools
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:col-span-4">
            <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-background)] p-4">
              <p className="text-2xl font-semibold text-[var(--color-heading)]">
                {totalTools}
              </p>
              <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                Verified PDF &amp; image tools
              </p>
            </div>
            <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-background)] p-4">
              <p className="text-2xl font-semibold text-[var(--color-heading)]">
                AES-256
              </p>
              <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                PDF R6 encryption
              </p>
            </div>
            <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-background)] p-4">
              <p className="text-2xl font-semibold text-[var(--color-heading)]">
                20 MB
              </p>
              <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                Desktop file limit
              </p>
            </div>
            <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-background)] p-4">
              <p className="text-2xl font-semibold text-[var(--color-primary)]">
                0
              </p>
              <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                Accounts or logins
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
