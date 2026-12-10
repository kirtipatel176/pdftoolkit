import * as React from "react";
import {
  getPopularTools,
  getToolsByCategory,
} from "@pdftoolkit/tool-registry";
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

        <div className="mt-6 grid grid-cols-1 gap-[var(--grid-gap)] sm:grid-cols-2 lg:grid-cols-4">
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
      title="Popular Tools"
      subtitle="Most-used document and image utilities for everyday workflows."
      tools={popularTools}
    />
  );
}

export function PdfToolsSection() {
  const pdfTools = getToolsByCategory("pdf");
  return (
    <ToolSectionBlock
      id="pdf-tools"
      title="PDF Tools"
      subtitle="Merge, split, compress, convert, organize, and protect PDF files."
      tools={pdfTools}
    />
  );
}

export function ImageToolsSection() {
  const imageTools = getToolsByCategory("image");
  return (
    <ToolSectionBlock
      id="image-tools"
      title="Image Tools"
      subtitle="Compress, resize, crop, rotate, flip, and convert JPG, PNG, WebP, and HEIC."
      tools={imageTools}
    />
  );
}

export function ApplicationToolsSection() {
  const applicationTools = getToolsByCategory("application");
  return (
    <ToolSectionBlock
      id="application-tools"
      title="Application & Form Tools"
      subtitle="Purpose-built utilities for government portals, exam forms, and official IDs."
      tools={applicationTools}
    />
  );
}
